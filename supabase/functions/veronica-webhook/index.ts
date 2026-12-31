import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import {
  calcularCoberturaPlan,
  calcularCotizacionPlan,
  calcularFacturacionEmpresasCiclo,
  calcularIndiceConsumoYTarifa,
  calcularTodasLasCotizaciones,
  calcularVentanaCiclo20a20,
  construirMensajeWhatsappFacturacion,
  explicarDesgloseTransparente,
  formatCOP,
  formatDateOnly,
  normalizarPlanKey,
  normalizarTelefonoColombia,
  obtenerFechaColombia,
  PLANES_SUSCRIPCION,
  round2,
  sanitizePdfText,
} from "../_shared/billing_engine.js";
import {
  base64ToUint8Array,
  buildFacturaSoftCreatePdf,
  uint8ArrayToBase64,
} from "../_shared/factura_pdf.ts";
import {
  buildFacturaEmailHtml,
  buildFacturaPagadaEmailHtml,
} from "../_shared/factura_email.js";
import {
  createGreenApiClient,
  resolveGreenApiConfig,
} from "../_shared/greenapi.js";
import { createVeronicaAiRouter } from "../_shared/ai_providers.js";
import {
  classifyAndInspectInboundImage,
  evaluatePaymentReceipt,
  extractPaymentReceiptWithVision,
} from "../_shared/payment_validator.js";
import {
  generateAiWhatsAppStatus,
  normalizeProductName,
  sanitizeStatusPayload,
} from "../_shared/status_generator.js";
import {
  MAX_ESTADOS_POR_MES,
  selectNextWhatsAppStatus,
} from "../_shared/status_scheduler.js";
import {
  construirMensajeActualizacionDueno,
  construirReporteRealEnvioActualizacion,
  construirReporteRealEnvioPersonalizado,
  construirVistaPreviaExactaActualizacion,
  construirVistaPreviaMensajePersonalizado,
  filtrarCambiosPorSistemas,
  hasContextualCustomBroadcastConfirmation,
  hasContextualUpdateNotifyConfirmation,
  hasContextualUpdatePreviewConfirmation,
  hasExplicitCustomPreviewOrder,
  hasExplicitUpdateNotifyOrder,
  hasExplicitUpdatePreviewOrder,
  inferirAudienciaDesdeTexto,
  normalizeSistemaCambio,
  renderizarMensajePersonalizado,
  resolverDestinatariosActualizacion,
  resolverDestinatariosMensajePersonalizado,
  runVeronicaTurn,
  sanitizarSalidaWhatsApp,
} from "../_shared/veronica_agent.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function sleepMs(ms: number) {
  if (!ms || ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeApprovalCode(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

function normalizeSearchText(str: string): string {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSoftCreateLogoPublicUrl(supabase: any): string {
  try {
    const { data } = supabase.storage
      .from("imagenes")
      .getPublicUrl("branding/softcreate-logo.png");
    return data?.publicUrl || "";
  } catch {
    return "";
  }
}

function isSelfAdminPdfRequest(rawMessage: string): boolean {
  const clean = normalizeSearchText(rawMessage);
  return /\b(dame|mandame|pasame|enviame|muestrame|a\s+mi|a\s+este\s+numero|a\s+este\s+chat|para\s+mi|a\s+mi\s+whatsapp|a\s+mi\s+chat|al\s+chat\s+mio|todos\s+a\s+este)\b/.test(
    clean,
  );
}

function hasExplicitClientSendOrder(rawMessage: string): boolean {
  const clean = normalizeSearchText(rawMessage);
  if (
    /\b(enviale|enviales|mandale|mandales|reenviale|reenviales|cobrale|cobrales|al\s+cliente|a\s+los\s+clientes|a\s+la\s+empresa|a\s+todas\s+las\s+empresas|a\s+las\s+empresas\s+que\s+deben|a\s+su\s+whatsapp|a\s+su\s+correo|a\s+ellos)\b/.test(
      clean,
    )
  ) {
    return true;
  }
  if (isSelfAdminPdfRequest(rawMessage)) {
    return false;
  }
  if (
    /\b(envia|enviar|manda|mandar|reenvia|reenviar)\b.{0,45}\b(a|al)\s+(?!mi\b|este\b|johan\b|3116025328\b|revisar\b|ver\b|chat\b|whatsapp\b|numero\b|celular\b|telefono\b|aqui\b|aca\b)[a-z0-9]{3,}/.test(
      clean,
    )
  ) {
    return true;
  }
  return false;
}

function normalizePaymentMethodForDb(raw: string): {
  metodoDb: "nequi" | "corresponsal" | "transferencia" | "efectivo" | "otro";
  metodoDisplay: string;
} {
  const clean = normalizeSearchText(raw);
  if (/efectivo|cash|mano|persona/.test(clean)) {
    return { metodoDb: "efectivo", metodoDisplay: "EFECTIVO" };
  }
  if (/corresponsal/.test(clean)) {
    return { metodoDb: "corresponsal", metodoDisplay: "CORRESPONSAL" };
  }
  if (/transfer|bancolombia|pse|banco/.test(clean)) {
    return { metodoDb: "transferencia", metodoDisplay: "TRANSFERENCIA" };
  }
  if (/nequi/.test(clean)) {
    return { metodoDb: "nequi", metodoDisplay: "NEQUI" };
  }
  return {
    metodoDb: "nequi",
    metodoDisplay:
      raw && String(raw).trim()
        ? String(raw).trim().toUpperCase().slice(0, 32)
        : "NEQUI / CONFIRMADO POR JOHAN",
  };
}

function normalizeStatusMediaMime(
  mimeRaw: string,
  fileNameRaw: string,
  isVideo: boolean,
): {
  mime: string;
  ext: string;
  categoria: "imagen" | "video";
} {
  const m = String(mimeRaw || "").toLowerCase();
  const f = String(fileNameRaw || "").toLowerCase();
  if (isVideo || m.includes("video") || f.endsWith(".mp4")) {
    return { mime: "video/mp4", ext: "mp4", categoria: "video" };
  }
  if (m.includes("png") || f.endsWith(".png")) {
    return { mime: "image/png", ext: "png", categoria: "imagen" };
  }
  if (m.includes("webp") || f.endsWith(".webp")) {
    return { mime: "image/webp", ext: "webp", categoria: "imagen" };
  }
  return { mime: "image/jpeg", ext: "jpg", categoria: "imagen" };
}

const IGNORED_GREENAPI_MESSAGE_TYPES = new Set([
  "reactionMessage",
  "deletedMessage",
  "editedMessage",
  "pollUpdateMessage",
]);

function extractInboundGreenApi(payload: any) {
  const chatId = String(payload?.senderData?.chatId || "");
  const isDirect = chatId.endsWith("@c.us");
  const fromDigits = normalizarTelefonoColombia(chatId.split("@")[0]);
  const contactName = String(
    payload?.senderData?.senderName ||
      payload?.senderData?.senderContactName ||
      payload?.senderData?.chatName ||
      "",
  ).trim();
  const msgData = payload?.messageData || {};
  const typeMessage = String(msgData?.typeMessage || "");
  const isIgnoredType = IGNORED_GREENAPI_MESSAGE_TYPES.has(typeMessage);
  const isSticker = typeMessage === "stickerMessage";
  const isAudio =
    typeMessage === "audioMessage" || typeMessage === "pttMessage";
  let textBody = String(
    msgData?.textMessageData?.textMessage ||
      msgData?.extendedTextMessageData?.text ||
      msgData?.fileMessageData?.caption ||
      "",
  ).trim();
  if (!textBody) {
    if (isSticker) textBody = "[Sticker]";
    else if (isAudio) textBody = "[Nota de voz/Audio]";
    else if (typeMessage === "locationMessage")
      textBody = "[Ubicación compartida]";
    else if (
      typeMessage === "contactMessage" ||
      typeMessage === "contactsArrayMessage"
    ) {
      textBody = "[Contacto compartido]";
    }
  }
  const downloadUrl = String(
    msgData?.fileMessageData?.downloadUrl || "",
  ).trim();
  const mimeType = String(msgData?.fileMessageData?.mimeType || "").trim();
  const fileName = String(msgData?.fileMessageData?.fileName || "").trim();
  const isVideo =
    typeMessage === "videoMessage" ||
    (typeMessage === "documentMessage" &&
      /video\/mp4|\.mp4$/i.test(mimeType || fileName));
  const isImageOrPdf =
    typeMessage === "imageMessage" ||
    (typeMessage === "documentMessage" &&
      /(image\/|application\/pdf)/i.test(mimeType || fileName));

  return {
    isDirect,
    isIgnoredType,
    isSticker,
    isAudio,
    chatId,
    fromDigits,
    contactName,
    idMessage: String(payload?.idMessage || "").trim(),
    typeMessage,
    textBody,
    downloadUrl,
    mimeType:
      mimeType ||
      (isVideo
        ? "video/mp4"
        : isSticker
          ? "image/webp"
          : typeMessage === "imageMessage"
            ? "image/jpeg"
            : "application/octet-stream"),
    fileName,
    isImageOrPdf,
    isVideo,
  };
}

async function resolveEmpresaPhone(
  supabase: any,
  empresaObj: any,
): Promise<string> {
  if (!empresaObj) return "";
  const direct = normalizarTelefonoColombia(empresaObj.telefono_celular);
  if (direct) return direct;

  if (empresaObj.id) {
    const { data: sucs } = await supabase
      .from("sucursales")
      .select("asignacion_sucursal(usuarios(telefono))")
      .eq("id_empresa", empresaObj.id);
    for (const s of sucs || []) {
      for (const a of Array.isArray(s?.asignacion_sucursal)
        ? s.asignacion_sucursal
        : []) {
        const tel = normalizarTelefonoColombia(a?.usuarios?.telefono);
        if (tel) return tel;
      }
    }

    const { data: conv } = await supabase
      .from("veronica_conversaciones")
      .select("telefono_e164")
      .eq("id_empresa", empresaObj.id)
      .order("ultimo_mensaje_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (conv?.telefono_e164) {
      const tel = normalizarTelefonoColombia(conv.telefono_e164);
      if (tel) return tel;
    }
  }
  return "";
}

async function findEmpresaAndFacturaByQuery(supabase: any, queryRaw: string) {
  const raw = String(queryRaw || "").trim();
  if (!raw) return { empresaObj: null, facturaObj: null };

  const factNumMatch = raw.toUpperCase().match(/\bSC-[A-Z0-9-]+\b/);
  if (factNumMatch) {
    const { data: factByNum } = await supabase
      .from("suscripcion_facturas")
      .select("*")
      .ilike("numero_factura", factNumMatch[0])
      .neq("estado", "anulada")
      .limit(1)
      .maybeSingle();
    if (factByNum) {
      const { data: empByFact } = await supabase
        .from("empresa")
        .select("id, nombre, correo, id_fiscal, telefono_celular")
        .eq("id", factByNum.id_empresa)
        .maybeSingle();
      return { empresaObj: empByFact || null, facturaObj: factByNum };
    }
  }

  const { data: emps } = await supabase
    .from("empresa")
    .select("id, nombre, correo, id_fiscal, telefono_celular")
    .order("id");
  const list = emps || [];

  let matchedEmp: any = null;
  if (/^\d+$/.test(raw)) {
    matchedEmp = list.find((e: any) => Number(e.id) === Number(raw)) || null;
  }

  if (!matchedEmp) {
    const normQ = normalizeSearchText(raw);
    matchedEmp =
      list.find((e: any) => normalizeSearchText(e.nombre) === normQ) ||
      list.find((e: any) => normalizeSearchText(e.nombre).includes(normQ)) ||
      list.find(
        (e: any) =>
          normQ.includes(normalizeSearchText(e.nombre)) &&
          normalizeSearchText(e.nombre).length >= 4,
      ) ||
      null;

    if (!matchedEmp && normQ) {
      const genericTokens = new Set([
        "tienda",
        "salon",
        "empresa",
        "negocio",
        "comercial",
        "distribuidora",
        "bodega",
        "supermercado",
        "del",
        "las",
        "los",
        "para",
        "con",
      ]);
      const qTokens = normQ
        .split(" ")
        .filter((t) => t.length >= 3 && !genericTokens.has(t));
      if (qTokens.length > 0) {
        const minRequiredHits = Math.max(1, Math.ceil(qTokens.length / 2));
        let bestScore = 0;
        for (const e of list) {
          const normN = normalizeSearchText(e.nombre);
          const hits = qTokens.filter((t) => normN.includes(t)).length;
          if (hits >= minRequiredHits && hits > bestScore) {
            bestScore = hits;
            matchedEmp = e;
          }
        }
        if (bestScore < minRequiredHits) matchedEmp = null;
      }
    }
  }

  if (!matchedEmp) return { empresaObj: null, facturaObj: null };

  const { data: latestFact } = await supabase
    .from("suscripcion_facturas")
    .select("*")
    .eq("id_empresa", matchedEmp.id)
    .neq("estado", "anulada")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return { empresaObj: matchedEmp, facturaObj: latestFact || null };
}

async function sendEmailCopyWithPdf({
  resendKey,
  toEmail,
  subject,
  html,
  fileName,
  pdfBytes,
  skipRealSend = false,
}: {
  resendKey: string;
  toEmail: string;
  subject: string;
  html: string;
  fileName: string;
  pdfBytes: Uint8Array;
  skipRealSend?: boolean;
}) {
  if (!toEmail || !String(toEmail).includes("@")) {
    return { sent: false, skipped: true, reason: "NO_EMAIL" };
  }
  if (skipRealSend) {
    return { sent: false, simulated: true, reason: "SIMULATED_MODE" };
  }
  if (!resendKey) {
    return { sent: false, skipped: true, reason: "NO_RESEND_KEY" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Facturación SoftCreate <facturacion@softcreatepos.com>",
        to: toEmail,
        subject,
        html,
        attachments: [
          {
            filename: fileName,
            content: uint8ArrayToBase64(pdfBytes),
          },
        ],
      }),
    });
    return { sent: res.ok, status: res.status };
  } catch (err: any) {
    return { sent: false, error: err?.message || String(err) };
  }
}

async function findEmpresaByPhoneOrName(
  supabase: any,
  phoneDigits: string,
  nombreOpcional = "",
  overrideEmpresaId: number | null = null,
) {
  if (overrideEmpresaId) {
    const { data } = await supabase
      .from("empresa")
      .select("id, nombre, correo, id_fiscal, telefono_celular")
      .eq("id", overrideEmpresaId)
      .maybeSingle();
    if (data) return data;
  }

  const last10 = String(phoneDigits || "")
    .replace(/\D/g, "")
    .slice(-10);
  if (last10.length === 10) {
    const { data: emps } = await supabase
      .from("empresa")
      .select("id, nombre, correo, id_fiscal, telefono_celular, id_usuario");
    const exactEmp = (emps || []).find(
      (e: any) =>
        String(e.telefono_celular || "")
          .replace(/\D/g, "")
          .slice(-10) === last10,
    );
    if (exactEmp) return exactEmp;

    const { data: users } = await supabase
      .from("usuarios")
      .select(
        "id, nombres, telefono, asignacion_sucursal(sucursales(id_empresa))",
      );
    const matchedUser = (users || []).find(
      (u: any) =>
        String(u.telefono || "")
          .replace(/\D/g, "")
          .slice(-10) === last10,
    );
    const idEmpFromUser =
      matchedUser?.asignacion_sucursal?.[0]?.sucursales?.id_empresa || null;
    if (idEmpFromUser) {
      const found = (emps || []).find(
        (e: any) => Number(e.id) === Number(idEmpFromUser),
      );
      if (found) return found;
    }
    if (matchedUser?.id) {
      const ownerEmp = (emps || []).find(
        (e: any) => Number(e.id_usuario) === Number(matchedUser.id),
      );
      if (ownerEmp) return ownerEmp;
    }
  }

  if (nombreOpcional) {
    const { empresaObj } = await findEmpresaAndFacturaByQuery(
      supabase,
      nombreOpcional,
    );
    if (empresaObj) return empresaObj;
  }

  return null;
}

async function computeLiveCompanyBilling(
  supabase: any,
  empresa: any,
  usarCicloEnCurso = false,
) {
  const ventana = calcularVentanaCiclo20a20(new Date());
  const ciclo = usarCicloEnCurso ? ventana.cicloEnCurso : ventana;
  const inicioTs = `${ciclo.periodoInicio} 00:00:00`;
  const finTs = `${ciclo.periodoFin} 23:59:59`;

  const [resSucursales, resSusc, resVentasCount, resMetricasBd] =
    await Promise.all([
      supabase
        .from("sucursales")
        .select(
          "id, id_empresa, caja(id, fecha_creacion), almacenes(id), asignacion_sucursal(id_usuario, usuarios(id, telefono))",
        )
        .eq("id_empresa", empresa.id),
      supabase
        .from("empresa_suscripciones")
        .select("*")
        .eq("id_empresa", empresa.id)
        .maybeSingle(),
      supabase
        .from("ventas")
        .select("id", { count: "exact", head: true })
        .eq("id_empresa", empresa.id)
        .neq("estado", "pendiente")
        .gte("fecha", inicioTs)
        .lte("fecha", finTs),
      supabase.rpc("obtener_metricas_consumo_bd_ciclo", {
        _fecha_inicio: ciclo.periodoInicio,
        _fecha_fin: ciclo.periodoFin,
      }),
    ]);

  const metricasBd = !resMetricasBd.error ? resMetricasBd.data : null;
  const empBd = Array.isArray(metricasBd?.empresas)
    ? metricasBd.empresas.find(
        (x: any) => Number(x.id_empresa) === Number(empresa.id),
      ) || null
    : null;

  const sucs = resSucursales.data || [];
  const cajas = sucs.flatMap((s: any) => (Array.isArray(s.caja) ? s.caja : []));
  const almacenes = sucs.flatMap((s: any) =>
    Array.isArray(s.almacenes) ? s.almacenes : [],
  );
  const userIds = new Set<number>();
  for (const s of sucs) {
    for (const a of Array.isArray(s.asignacion_sucursal)
      ? s.asignacion_sucursal
      : []) {
      if (a?.id_usuario) userIds.add(Number(a.id_usuario));
    }
  }
  const cajaIds = cajas.map((c: any) => Number(c.id));
  const { count: cierresCount } =
    cajaIds.length > 0
      ? await supabase
          .from("cierrecaja")
          .select("id", { count: "exact", head: true })
          .in("id_caja", cajaIds)
          .gte("fechainicio", inicioTs)
          .lte("fechainicio", finTs)
      : { count: 0 };

  const ventasSint = Array.from(
    { length: Number(resVentasCount.count || 0) },
    (_, i) => ({
      id: i + 1,
      id_empresa: empresa.id,
      fecha: `${ciclo.periodoInicio} 12:00:00`,
      estado: "confirmada",
      monto_total: 0,
    }),
  );
  const sucsWithCierres = sucs.map((s: any, sIdx: number) => ({
    ...s,
    caja: (Array.isArray(s.caja) ? s.caja : []).map((c: any, cIdx: number) => ({
      ...c,
      cierrecaja:
        sIdx === 0 && cIdx === 0
          ? Array.from({ length: Number(cierresCount || 0) }, (_, i) => ({
              id: i + 1,
              fechainicio: `${ciclo.periodoInicio} 12:00:00`,
            }))
          : [],
    })),
  }));

  const map = new Map<number, any>();
  if (resSusc.data) map.set(Number(empresa.id), resSusc.data);

  const [computed] = calcularFacturacionEmpresasCiclo({
    empresasRaw: [empresa],
    ventasAll: ventasSint,
    sucursalesAll: sucsWithCierres,
    suscripcionesMap: map,
    metricasBd,
    fechaReferencia: new Date(),
  });

  if (usarCicloEnCurso) {
    const calcEnCurso = calcularIndiceConsumoYTarifa({
      ventasMes: Number(resVentasCount.count || 0),
      cierresMes: Number(cierresCount || 0),
      sucursalesTotal: Math.max(1, sucs.length),
      cajasTotal: Math.max(1, cajas.length),
      almacenesTotal: Math.max(1, almacenes.length),
      usuariosTotal: Math.max(1, userIds.size),
      metricasBdEmpresa: empBd,
      veronicaCompartida: metricasBd?.veronica_compartida || null,
      costosOperacion: metricasBd?.costos_operacion || null,
      empresasActivasCount: Number(metricasBd?.empresas_activas_count || 4),
      bdTotalMb: Number(metricasBd?.bd_total_mb || 0),
    });
    return {
      computed: {
        ...computed,
        mesFacturado: ciclo.mesFacturadoNombre,
        periodoInicio: ciclo.periodoInicio,
        periodoFin: ciclo.periodoFin,
        ventasCount: Number(resVentasCount.count || 0),
        cierresCount: Number(cierresCount || 0),
        indiceConsumoPct: calcEnCurso.indicePct,
        tarifaMensualCalculada: calcEnCurso.tarifaMensualCop,
        desglose: {
          ...calcEnCurso,
          mesFacturadoNombre: ciclo.mesFacturadoNombre,
        },
      },
      suscripcion: resSusc.data || null,
    };
  }

  return { computed, suscripcion: resSusc.data || null };
}

serve(async (req) => {
  if (req.method === "OPTIONS")
    return new Response("ok", { headers: corsHeaders });
  if (req.method === "GET") {
    return json({
      ok: true,
      service: "veronica-webhook",
      status: "ready",
      debounce_seconds: 8,
    });
  }
  if (req.method !== "POST") return json({ error: "Method Not Allowed" }, 405);

  let claimUuid: string | null = null;
  let supabaseRef: any = null;

  try {
    const url = new URL(req.url);
    const payload = await req.json();

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, serviceRoleKey);
    supabaseRef = supabase;

    const greenCfg = await resolveGreenApiConfig({
      supabase,
      getEnv: (k: string) => Deno.env.get(k) ?? "",
    });
    const dbCfg = greenCfg.dbConfig || {};

    const isSimulatedRequest = Boolean(payload?.simulate);

    if (!isSimulatedRequest && greenCfg.webhookToken) {
      const authHeader = String(req.headers.get("authorization") || "").trim();
      const rawAuth = authHeader.replace(/^Bearer\s+/i, "").trim();
      const queryToken = String(url.searchParams.get("token") || "").trim();
      if (
        rawAuth !== greenCfg.webhookToken &&
        queryToken !== greenCfg.webhookToken
      ) {
        return json({ error: "Invalid Green API webhook token" }, 401);
      }
    }

    if (isSimulatedRequest) {
      const authHeader = String(req.headers.get("authorization") || "").trim();
      const bearer = authHeader.replace(/^Bearer\s+/i, "").trim();
      if (
        serviceRoleKey &&
        bearer !== serviceRoleKey &&
        !payload?.allow_mock_only
      ) {
        return json({ error: "Unauthorized simulation call" }, 401);
      }
    }

    let inbound: any;
    if (isSimulatedRequest) {
      const simIsSticker = Boolean(
        payload.is_sticker || payload.type_message === "stickerMessage",
      );
      const simIsAudio = Boolean(
        payload.is_audio ||
        payload.type_message === "audioMessage" ||
        payload.type_message === "pttMessage",
      );
      const simIsVideo = Boolean(
        !simIsSticker &&
        !simIsAudio &&
        (payload.is_video ||
          /video\/mp4|\.mp4$/i.test(
            String(payload.image_mime || payload.file_name || ""),
          )),
      );
      const simText =
        String(payload.message || "").trim() ||
        (simIsSticker ? "[Sticker]" : simIsAudio ? "[Nota de voz/Audio]" : "");
      inbound = {
        isDirect: true,
        isIgnoredType: IGNORED_GREENAPI_MESSAGE_TYPES.has(
          String(payload.type_message || ""),
        ),
        isSticker: simIsSticker,
        isAudio: simIsAudio,
        chatId: `${normalizarTelefonoColombia(payload.from_phone)}@c.us`,
        fromDigits: normalizarTelefonoColombia(payload.from_phone),
        contactName: String(payload.contact_name || "Contacto Prueba"),
        idMessage: String(
          payload.id_message ||
            `SIM_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        ),
        typeMessage: simIsSticker
          ? "stickerMessage"
          : simIsAudio
            ? "pttMessage"
            : simIsVideo
              ? "videoMessage"
              : payload.image_base64 || payload.download_url
                ? "imageMessage"
                : String(payload.type_message || "textMessage"),
        textBody: simText,
        downloadUrl: String(payload.download_url || "").trim(),
        mimeType: String(
          payload.image_mime ||
            (simIsVideo
              ? "video/mp4"
              : simIsSticker
                ? "image/webp"
                : "image/jpeg"),
        ),
        fileName: String(
          payload.file_name ||
            (simIsVideo
              ? "estado.mp4"
              : simIsSticker
                ? "sticker.webp"
                : "comprobante.jpg"),
        ),
        isImageOrPdf:
          !simIsVideo &&
          !simIsSticker &&
          !simIsAudio &&
          Boolean(payload.image_base64 || payload.download_url),
        isVideo: simIsVideo,
        inlineImageBase64: payload.image_base64 || "",
      };
    } else {
      const typeWebhook = String(payload?.typeWebhook || "");
      if (typeWebhook !== "incomingMessageReceived") {
        return json({ ok: true, ignored: typeWebhook || "unknown" }, 200);
      }
      inbound = extractInboundGreenApi(payload);
      if (!inbound.isDirect || !inbound.fromDigits) {
        return json({ ok: true, ignored: "non_direct_or_missing_sender" }, 200);
      }
    }

    if (inbound.isIgnoredType) {
      return json(
        { ok: true, ignored: inbound.typeMessage || "ignored_type" },
        200,
      );
    }

    if (
      greenCfg.agentPhone &&
      inbound.fromDigits.slice(-10) === greenCfg.agentPhone.slice(-10)
    ) {
      return json({ ok: true, ignored: "self_message" }, 200);
    }

    const mockLog: any[] = [];
    const greenClient = createGreenApiClient({
      apiUrl: greenCfg.apiUrl,
      mediaUrl: greenCfg.mediaUrl,
      idInstance: greenCfg.idInstance,
      apiTokenInstance: greenCfg.apiTokenInstance,
      mockMode: isSimulatedRequest && !payload?.send_real_whatsapp,
      mockLog,
    });

    const isEngineer =
      inbound.fromDigits.slice(-10) === greenCfg.engineerPhone.slice(-10);

    const dryRunNoDb = Boolean(payload?.dry_run_no_db);
    if (!dryRunNoDb && inbound.idMessage) {
      const { data: existingMsg } = await supabase
        .from("veronica_mensajes")
        .select("id")
        .eq("greenapi_message_id", inbound.idMessage)
        .maybeSingle();
      if (existingMsg) {
        return json({ ok: true, duplicate: true }, 200);
      }
    }

    const empresa = isEngineer
      ? null
      : await findEmpresaByPhoneOrName(
          supabase,
          inbound.fromDigits,
          "",
          payload?.mock_empresa_id ? Number(payload.mock_empresa_id) : null,
        );

    let conversacion: any = {
      id: null,
      telefono_e164: `+${inbound.fromDigits}`,
      id_empresa: empresa?.id || null,
      nombre_contacto: isEngineer ? greenCfg.engineerName : inbound.contactName,
      es_ingeniero: isEngineer,
      modo: "auto",
    };

    let insertedInboundId: number | null = null;
    let batchedCount = 1;
    let batchedMessageIds: number[] = [];

    if (!dryRunNoDb) {
      const { data: upsertedConv } = await supabase
        .from("veronica_conversaciones")
        .upsert(
          {
            telefono_e164: `+${inbound.fromDigits}`,
            id_empresa: isEngineer ? null : empresa?.id || null,
            nombre_contacto: isEngineer
              ? greenCfg.engineerName
              : inbound.contactName,
            es_ingeniero: isEngineer,
            ultimo_mensaje_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "telefono_e164" },
        )
        .select("*")
        .single();
      if (upsertedConv) conversacion = upsertedConv;

      if (conversacion?.id) {
        const hasMedia = Boolean(inbound.isImageOrPdf || inbound.isVideo);
        const tipoMensajeDb = hasMedia
          ? "image"
          : inbound.isSticker
            ? "sticker"
            : inbound.isAudio
              ? "audio"
              : "text";
        const { data: insMsg, error: insErr } = await supabase
          .from("veronica_mensajes")
          .insert({
            id_conversacion: conversacion.id,
            greenapi_message_id: inbound.idMessage || null,
            direccion: "inbound",
            tipo_mensaje: tipoMensajeDb,
            contenido:
              inbound.textBody ||
              (inbound.isVideo
                ? "[Video adjunto]"
                : inbound.isImageOrPdf
                  ? "[Comprobante/Imagen adjunta]"
                  : inbound.isSticker
                    ? "[Sticker]"
                    : inbound.isAudio
                      ? "[Nota de voz/Audio]"
                      : "[Mensaje]"),
            media_url: inbound.downloadUrl || null,
            reply_state: "pending",
            metadata: {
              typeMessage: inbound.typeMessage,
              mimeType: inbound.mimeType,
              fileName: inbound.fileName,
              simulated: isSimulatedRequest,
            },
          })
          .select("id")
          .single();
        if (insErr) {
          if (insErr.code === "23505") {
            return json({ ok: true, duplicate: true }, 200);
          }
          throw new Error(
            `Error guardando mensaje entrante: ${insErr.message}`,
          );
        }
        insertedInboundId = insMsg?.id || null;
      }
    }

    const shouldDebounce =
      !dryRunNoDb &&
      Boolean(conversacion?.id) &&
      Boolean(insertedInboundId) &&
      (!isSimulatedRequest ||
        Boolean(payload?.use_debounce) ||
        Boolean(payload?.async_background));

    const cfgSeconds = Number(dbCfg.debounce_segundos);
    const defaultWaitMs =
      Number.isFinite(cfgSeconds) && cfgSeconds >= 0
        ? Math.min(30, cfgSeconds) * 1000
        : 8000;
    const waitMs =
      payload?.debounce_ms_override !== undefined
        ? Math.max(
            0,
            Math.min(30000, Number(payload.debounce_ms_override) || 0),
          )
        : defaultWaitMs;

    async function executeDebouncedTurn(): Promise<Response> {
      if (shouldDebounce) {
        if (waitMs > 0) {
          await sleepMs(waitMs);
        }

        let lease: any = null;
        for (let attempt = 0; attempt < 12; attempt++) {
          const { data: claimData, error: claimErr } = await supabase.rpc(
            "veronica_claim_reply_batch",
            {
              p_conversacion_id: conversacion.id,
              p_mensaje_id: insertedInboundId,
            },
          );
          if (claimErr)
            throw new Error(`Error claim batch: ${claimErr.message}`);
          lease = claimData;
          if (lease?.state === "busy") {
            await sleepMs(2500);
            continue;
          }
          break;
        }

        if (!lease || lease.state === "yielded" || lease.state === "skip") {
          return json(
            {
              ok: true,
              yielded: lease?.state === "yielded",
              state: lease?.state || "skip",
              reason: lease?.reason || "NOT_CLAIMED",
              debounceMs: waitMs,
            },
            200,
          );
        }

        if (lease.state === "busy") {
          return json({ ok: false, state: "busy", reason: lease.reason }, 503);
        }

        claimUuid = lease.claim || null;
        batchedCount = Number(lease.count || 1);
        batchedMessageIds = Array.isArray(lease.message_ids)
          ? lease.message_ids.map(Number)
          : [Number(insertedInboundId)];
        inbound.textBody = String(
          lease.combined_body || inbound.textBody || "",
        ).trim();

        if (lease.has_image && !inbound.isImageOrPdf && !inbound.isVideo) {
          const metaType = String(lease.image_metadata?.typeMessage || "");
          if (metaType === "videoMessage") {
            inbound.isVideo = true;
          } else {
            inbound.isImageOrPdf = true;
          }
          inbound.downloadUrl = String(lease.image_media_url || "").trim();
          inbound.idMessage = String(
            lease.image_greenapi_id || inbound.idMessage || "",
          ).trim();
          inbound.mimeType = String(
            lease.image_metadata?.mimeType ||
              (inbound.isVideo ? "video/mp4" : "image/jpeg"),
          );
          inbound.fileName = String(
            lease.image_metadata?.fileName ||
              (inbound.isVideo ? "estado.mp4" : "comprobante.jpg"),
          );
        }
      }

      let recentMessages: any[] = [];
      if (
        isSimulatedRequest &&
        dryRunNoDb &&
        Array.isArray(payload?.mock_recent_messages)
      ) {
        recentMessages = payload.mock_recent_messages
          .slice(-10)
          .map((m: any) => ({
            direccion:
              m?.direccion ||
              (m?.role === "assistant" ? "outbound" : "inbound"),
            contenido: String(m?.contenido ?? m?.content ?? "").trim(),
          }))
          .filter((m: any) => m.contenido);
      } else if (!dryRunNoDb && conversacion?.id) {
        const { data: histRows } = await supabase
          .from("veronica_mensajes")
          .select("id, direccion, contenido, created_at")
          .eq("id_conversacion", conversacion.id)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(25);
        const excludeSet = new Set(
          batchedMessageIds.length > 0
            ? batchedMessageIds
            : insertedInboundId
              ? [insertedInboundId]
              : [],
        );
        recentMessages = (histRows || [])
          .filter((r: any) => !excludeSet.has(Number(r.id)))
          .slice(0, 10)
          .reverse();
      }

      const finishBatch = async (finalState = "sent") => {
        if (claimUuid && !dryRunNoDb) {
          try {
            await supabase.rpc("veronica_finish_reply_batch", {
              p_claim: claimUuid,
              p_final_state: finalState,
            });
          } catch {}
          claimUuid = null;
        }
      };

      let suscripcion: any = null;
      let ultimaFactura: any = null;
      let estadoSuscripcion: any = null;
      let engineerPendingCount = 0;

      if (isEngineer) {
        const { count } = await supabase
          .from("softcreate_admin_approvals")
          .select("*", { count: "exact", head: true })
          .eq("estado", "pendiente");
        engineerPendingCount = count || 0;
      } else if (empresa?.id) {
        const [{ data: suscRow }, { data: factRow }, { data: estadoSuscData }] =
          await Promise.all([
            supabase
              .from("empresa_suscripciones")
              .select("*")
              .eq("id_empresa", empresa.id)
              .maybeSingle(),
            supabase
              .from("suscripcion_facturas")
              .select("*")
              .eq("id_empresa", empresa.id)
              .neq("estado", "anulada")
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase.rpc("obtener_estado_suscripcion_empresa", {
              _id_empresa: empresa.id,
            }),
          ]);
        suscripcion = suscRow || null;
        ultimaFactura = factRow || null;
        estadoSuscripcion = estadoSuscData || null;
      }

      const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";
      const skipRealExternalSideEffects =
        dryRunNoDb || (isSimulatedRequest && !payload?.send_real_whatsapp);
      let ultimaActualizacionEstudiadaEnTurno: any = null;
      let articulosEstudiadosEnTurno: any[] = [];

      function extractJsonFromAiText(rawText: string) {
        const cleaned = String(rawText || "")
          .replace(/^```(?:json)?/i, "")
          .replace(/```$/i, "")
          .trim();
        const start = cleaned.indexOf("{");
        const end = cleaned.lastIndexOf("}");
        if (start === -1 || end === -1 || end <= start) return null;
        try {
          return JSON.parse(cleaned.slice(start, end + 1));
        } catch {
          return null;
        }
      }

      function slugifyKb(text: string): string {
        return String(text || "")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 64);
      }

      function hasSubstantiveChangeDetailInMessage(rawText: string): boolean {
        const clean = normalizeSearchText(rawText);
        if (!clean) return false;
        const stopTokens = new Set([
          "hola",
          "vero",
          "veronica",
          "ya",
          "termine",
          "acabe",
          "listo",
          "hice",
          "subi",
          "aplique",
          "aplicados",
          "quedaron",
          "hay",
          "con",
          "las",
          "los",
          "la",
          "el",
          "un",
          "una",
          "unos",
          "unas",
          "de",
          "del",
          "al",
          "a",
          "en",
          "por",
          "para",
          "que",
          "y",
          "o",
          "se",
          "me",
          "mi",
          "actualizacion",
          "actualizaciones",
          "actualizar",
          "actualizate",
          "estudia",
          "estudiar",
          "cambios",
          "cambio",
          "mejoras",
          "mejora",
          "ajustes",
          "ajuste",
          "novedades",
          "nuevos",
          "nueva",
          "nuevas",
          "nuevo",
          "avisales",
          "avisale",
          "avisarles",
          "avisar",
          "avisa",
          "diles",
          "dile",
          "notifica",
          "notificales",
          "notificar",
          "cuentales",
          "informales",
          "mandales",
          "enviales",
          "clientes",
          "cliente",
          "duenos",
          "dueno",
          "empresa",
          "empresas",
          "todos",
          "todas",
          "favor",
          "porfa",
          "sistema",
          "sistemas",
          "general",
          "generales",
          "softcreate",
          "softbook",
          "pos",
        ]);
        const meaningful = clean
          .split(" ")
          .filter((tok) => tok.length >= 3 && !stopTokens.has(tok));
        return meaningful.length >= 2;
      }

      function isSubstantiveChangeReport(
        rawToolText: string,
        rawInboundText = "",
      ): boolean {
        if (!hasSubstantiveChangeDetailInMessage(rawToolText)) return false;
        if (
          rawInboundText &&
          !hasSubstantiveChangeDetailInMessage(rawInboundText)
        ) {
          return false;
        }
        return true;
      }

      async function obtenerConteoConocimientoActivo() {
        const { data: rows } = await supabase
          .from("veronica_conocimiento_sistema")
          .select("slug, sistema")
          .eq("activo", true);
        const slugMap = new Map<string, string>();
        for (const r of rows || []) {
          slugMap.set(String(r.slug), String(r.sistema));
        }
        for (const a of articulosEstudiadosEnTurno) {
          if (a?.slug && a?.sistema) {
            slugMap.set(String(a.slug), String(a.sistema));
          }
        }
        let softbook = 0;
        let pos = 0;
        let general = 0;
        for (const sys of slugMap.values()) {
          if (sys === "SoftBook") softbook++;
          else if (sys === "SoftCreate POS") pos++;
          else general++;
        }
        return {
          total: slugMap.size,
          softbook,
          pos,
          general,
        };
      }

      async function estructurarCambiosReportadosPorJohan(
        cambiosTexto: string,
        tituloOpcional = "",
      ) {
        const promptSistema = [
          "Eres el estructurador de actualizaciones de Verónica (SoftCreate).",
          "A partir ÚNICAMENTE de lo que Johan describió (NO inventes funcionalidades extra), devuelve un JSON válido sin markdown con:",
          "{",
          '  "titulo": "Título breve de la actualización",',
          '  "cambios": [',
          '    { "orden": 1, "sistema": "SoftBook" | "SoftCreate POS" | "General", "titulo": "Título claro para clientes/dueños", "detalle": "Explicación clara del cambio reportado" }',
          "  ],",
          '  "articulos_conocimiento": [',
          "    {",
          '      "slug": "slug-kebab-case",',
          '      "sistema": "SoftCreate POS" | "SoftBook" | "SoftCreate General",',
          '      "modulo": "Módulo afectado",',
          '      "ruta_app": "/ruta-si-aplica",',
          '      "titulo": "Cómo usar ...",',
          '      "resumen": "Resumen claro",',
          '      "keywords": ["palabra1", "palabra2"],',
          '      "prerrequisitos": "Prerrequisitos si aplica",',
          '      "preguntas_diagnosticas": "Preguntas útiles",',
          '      "pasos_detallados": "Pasos detallados y claros para explicar al cliente",',
          '      "campos_formulario": [],',
          '      "trampas_y_errores": "Advertencias o cuidados",',
          '      "preguntas_frecuentes": "Preguntas frecuentes",',
          '      "prioridad": 9',
          "    }",
          "  ]",
          "}",
        ].join("\n");

        let parsed: any = null;
        try {
          const resp = await aiRouter.complete({
            systemPrompt: promptSistema,
            messages: [
              {
                role: "user",
                content: `Título sugerido: ${tituloOpcional || "(generar uno breve)"}\nCambios reportados por Johan:\n${cambiosTexto}`,
              },
            ],
            responseMimeType: "application/json",
          });
          parsed = extractJsonFromAiText(resp.text);
        } catch {}

        const normText = normalizeSearchText(cambiosTexto);
        const sistemaInferido = normText.includes("softbook")
          ? normText.includes("pos")
            ? "General"
            : "SoftBook"
          : normText.includes("pos") ||
              /cierre|caja|venta|producto|credito|anticipo|inventario|excel/.test(
                normText,
              )
            ? "SoftCreate POS"
            : "General";

        const cambiosRaw =
          Array.isArray(parsed?.cambios) && parsed.cambios.length > 0
            ? parsed.cambios
            : [
                {
                  orden: 1,
                  sistema: sistemaInferido,
                  titulo: tituloOpcional || "Nueva mejora disponible",
                  detalle: cambiosTexto.trim(),
                },
              ];

        const cambios = cambiosRaw.map((c: any, idx: number) => ({
          orden: idx + 1,
          sistema: normalizeSistemaCambio(c.sistema || sistemaInferido),
          titulo: String(c.titulo || `Mejora ${idx + 1}`).trim(),
          detalle: String(c.detalle || cambiosTexto).trim(),
        }));

        const sistemasAfectados = Array.from(
          new Set(cambios.map((c: any) => c.sistema)),
        );

        const articulosRaw = Array.isArray(parsed?.articulos_conocimiento)
          ? parsed.articulos_conocimiento
          : [];

        let articulos = articulosRaw
          .filter((a: any) => a && a.titulo && a.pasos_detallados)
          .map((a: any) => {
            const sysNorm = normalizeSistemaCambio(
              a.sistema || cambios[0]?.sistema,
            );
            const kbSys =
              sysNorm === "General" ? "SoftCreate General" : sysNorm;
            const prefix = kbSys === "SoftBook" ? "softbook-" : "pos-";
            const rawSlug = slugifyKb(a.slug || a.titulo || "novedad");
            const slug = rawSlug.startsWith(prefix)
              ? rawSlug
              : `${prefix}${rawSlug}`;
            return {
              slug,
              sistema: kbSys,
              modulo: String(a.modulo || a.titulo).trim(),
              ruta_app: String(a.ruta_app || "").trim(),
              titulo: String(a.titulo).trim(),
              resumen: String(a.resumen || a.titulo).trim(),
              keywords: Array.isArray(a.keywords)
                ? a.keywords.map((k: any) => String(k).trim()).filter(Boolean)
                : normalizeSearchText(a.titulo)
                    .split(" ")
                    .filter((w) => w.length >= 3),
              prerrequisitos: String(a.prerrequisitos || "").trim(),
              preguntas_diagnosticas: String(
                a.preguntas_diagnosticas || "",
              ).trim(),
              pasos_detallados: String(a.pasos_detallados).trim(),
              campos_formulario: Array.isArray(a.campos_formulario)
                ? a.campos_formulario
                : [],
              trampas_y_errores: String(a.trampas_y_errores || "").trim(),
              preguntas_frecuentes: String(a.preguntas_frecuentes || "").trim(),
              prioridad: Math.max(1, Math.min(10, Number(a.prioridad || 9))),
            };
          });

        if (articulos.length === 0) {
          articulos = cambios.map((c: any) => {
            const kbSys =
              c.sistema === "General" ? "SoftCreate General" : c.sistema;
            const prefix = kbSys === "SoftBook" ? "softbook-" : "pos-";
            return {
              slug: `${prefix}${slugifyKb(c.titulo)}`,
              sistema: kbSys,
              modulo: c.titulo,
              ruta_app: "",
              titulo: c.titulo,
              resumen: c.detalle,
              keywords: normalizeSearchText(`${c.titulo} ${c.detalle}`)
                .split(" ")
                .filter((w) => w.length >= 3)
                .slice(0, 12),
              prerrequisitos: "",
              preguntas_diagnosticas: "",
              pasos_detallados: c.detalle,
              campos_formulario: [],
              trampas_y_errores: "",
              preguntas_frecuentes: "",
              prioridad: 9,
            };
          });
        }

        const tituloFinal =
          String(tituloOpcional || parsed?.titulo || "").trim() ||
          cambios[0]?.titulo ||
          "Actualización registrada por Johan";

        return {
          titulo: tituloFinal,
          sistemasAfectados,
          cambios,
          articulos,
        };
      }

      async function sendPdfToWhatsAppWithFallback({
        toPhone,
        pdfBytes,
        fileName,
        storagePath,
        caption,
      }: {
        toPhone: string;
        pdfBytes: Uint8Array;
        fileName: string;
        storagePath: string;
        caption: string;
      }) {
        const normalized = normalizarTelefonoColombia(toPhone);
        if (!normalized) {
          return {
            ok: false,
            idMessage: null,
            via: "none",
            error: "TELEFONO_CLIENTE_NO_REGISTRADO",
          };
        }

        if (!dryRunNoDb && storagePath) {
          try {
            await supabase.storage
              .from("facturas-comprobantes")
              .upload(storagePath, pdfBytes, {
                contentType: "application/pdf",
                upsert: true,
              });
          } catch {}
        }

        const uploadRes = await greenClient.sendFileByUpload({
          toPhone: normalized,
          fileBytes: pdfBytes,
          mimeType: "application/pdf",
          fileName,
          caption,
        });

        if (uploadRes.ok) {
          return {
            ok: true,
            idMessage: uploadRes.idMessage || null,
            via: "sendFileByUpload",
            error: null,
          };
        }

        if (!skipRealExternalSideEffects && storagePath) {
          const { data: signed } = await supabase.storage
            .from("facturas-comprobantes")
            .createSignedUrl(storagePath, 900);
          if (signed?.signedUrl) {
            const urlRes = await greenClient.sendFileByUrl({
              toPhone: normalized,
              urlFile: signed.signedUrl,
              fileName,
              caption,
            });
            if (urlRes.ok) {
              return {
                ok: true,
                idMessage: urlRes.idMessage || null,
                via: "sendFileByUrl",
                error: null,
              };
            }
            return {
              ok: false,
              idMessage: null,
              via: "sendFileByUrl_failed",
              error:
                urlRes.error || uploadRes.error || "GREENAPI_SEND_FILE_ERROR",
            };
          }
        }

        return {
          ok: false,
          idMessage: null,
          via: "sendFileByUpload_failed",
          error: uploadRes.error || "GREENAPI_SEND_FILE_ERROR",
        };
      }

      async function logOutboundToClientChat({
        empresaId,
        toPhone,
        contactName,
        content,
        idMessage,
        metadata,
        tipoMensaje = "document",
        providerUsado = "greenapi_outbound_pdf",
      }: {
        empresaId: number | null;
        toPhone: string;
        contactName: string;
        content: string;
        idMessage: string | null;
        metadata: Record<string, unknown>;
        tipoMensaje?: string;
        providerUsado?: string;
      }) {
        if (dryRunNoDb) return;
        const digits = normalizarTelefonoColombia(toPhone);
        if (!digits) return;
        try {
          const telE164 = `+${digits}`;
          const nowIso = new Date().toISOString();
          let convId: number | null = null;
          const { data: existingConv } = await supabase
            .from("veronica_conversaciones")
            .select("id")
            .eq("telefono_e164", telE164)
            .maybeSingle();
          if (existingConv?.id) {
            convId = existingConv.id;
            await supabase
              .from("veronica_conversaciones")
              .update({
                ultimo_mensaje_at: nowIso,
                updated_at: nowIso,
              })
              .eq("id", convId);
          } else {
            const { data: conv } = await supabase
              .from("veronica_conversaciones")
              .upsert(
                {
                  telefono_e164: telE164,
                  id_empresa: empresaId || null,
                  nombre_contacto: contactName || "Cliente",
                  es_ingeniero: false,
                  ultimo_mensaje_at: nowIso,
                  updated_at: nowIso,
                },
                { onConflict: "telefono_e164" },
              )
              .select("id")
              .single();
            convId = conv?.id || null;
          }
          if (convId) {
            await supabase.from("veronica_mensajes").insert({
              id_conversacion: convId,
              greenapi_message_id: idMessage || null,
              direccion: "outbound",
              tipo_mensaje: tipoMensaje,
              contenido: content,
              provider_usado: providerUsado,
              reply_state: "sent",
              metadata,
            });
          }
        } catch {}
      }

      async function finalizeInvoicePayment({
        factura,
        empresaObj,
        telefonoDestino,
        metodoPago,
        referenciaPago,
        aprobadoPor,
        enviarAlCliente = true,
        soloReenviarSiYaPagada = false,
      }: {
        factura: any;
        empresaObj: any;
        telefonoDestino: string;
        metodoPago: string;
        referenciaPago: string;
        aprobadoPor: string;
        enviarAlCliente?: boolean;
        soloReenviarSiYaPagada?: boolean;
      }) {
        const hoyCo = obtenerFechaColombia(new Date());
        const yaEstabaPagada = factura.estado === "pagada";
        const fechaPagoStr =
          yaEstabaPagada && factura.pagada_at
            ? formatDateOnly(factura.pagada_at)
            : formatDateOnly(hoyCo.fechaStr);
        const metodoFinal =
          yaEstabaPagada && factura.metodo_pago_confirmado
            ? factura.metodo_pago_confirmado
            : metodoPago;
        const referenciaFinal =
          yaEstabaPagada && factura.referencia_pago_confirmada
            ? factura.referencia_pago_confirmada
            : referenciaPago;
        const cobertura = calcularCoberturaPlan(
          new Date(),
          factura.plan || "mensual",
        );

        const telResuelto =
          normalizarTelefonoColombia(telefonoDestino) ||
          (await resolveEmpresaPhone(supabase, empresaObj));

        const pdfPagadoBytes = await buildFacturaSoftCreatePdf({
          numeroFactura: factura.numero_factura,
          empresaNombre: empresaObj?.nombre || "Empresa SoftCreate",
          empresaCorreo: empresaObj?.correo || "",
          empresaIdFiscal: empresaObj?.id_fiscal || "Consumidor Final",
          fechaCreacionStr: fechaPagoStr,
          diasAntiguedad: 30,
          esMesGratis: false,
          planKey: factura.plan || "mensual",
          mesFacturado:
            factura.mes_facturado ||
            factura.desglose_json?.mesFacturadoNombre ||
            "",
          periodoInicio: factura.periodo_inicio,
          periodoFin: factura.periodo_fin,
          fechaEmision: formatDateOnly(factura.fecha_emision),
          fechaVencimiento: factura.fecha_vencimiento,
          tarifaMensualCop: Number(factura.tarifa_mensual_cop),
          descuentoPct: Number(factura.descuento_pct || 0),
          descuentoCop: Number(factura.descuento_cop || 0),
          totalCop: Number(factura.total_cop),
          desglose: factura.desglose_json || {},
          pagado: true,
          fechaPagoStr,
          metodoPago: metodoFinal,
          referenciaPago: referenciaFinal,
          nequiDestino: greenCfg.nequiDestino,
        });

        const safeNom = sanitizePdfText(empresaObj?.nombre || "Empresa")
          .replace(/[^a-zA-Z0-9_-]/g, "_")
          .replace(/_+/g, "_");
        const fileNamePagado = `Factura_PAGADA_${factura.numero_factura}_${safeNom}.pdf`;
        const storagePathPagado = `facturas-pagadas/${factura.periodo_clave}/${fileNamePagado}`;

        if (!dryRunNoDb) {
          try {
            await supabase.storage
              .from("facturas-comprobantes")
              .upload(storagePathPagado, pdfPagadoBytes, {
                contentType: "application/pdf",
                upsert: true,
              });
          } catch {}

          if (!yaEstabaPagada || !soloReenviarSiYaPagada) {
            await supabase
              .from("suscripcion_facturas")
              .update({
                estado: "pagada",
                saldo_pendiente_cop: 0,
                pagada_at: factura.pagada_at || new Date().toISOString(),
                metodo_pago_confirmado: metodoFinal,
                referencia_pago_confirmada: referenciaFinal,
                pdf_pagado_storage_path: storagePathPagado,
                updated_at: new Date().toISOString(),
              })
              .eq("id", factura.id);

            await supabase.from("empresa_suscripciones").upsert(
              {
                id_empresa: factura.id_empresa,
                plan_actual: factura.plan || "mensual",
                estado: "activa",
                pagado_hasta: cobertura.pagadoHasta,
                proximo_corte_fecha: cobertura.proximoCorte,
                prorroga_hasta: null,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "id_empresa" },
            );

            await supabase
              .from("suscripcion_cambios_plan")
              .update({ estado: "activo" })
              .eq("id_factura", factura.id)
              .eq("estado", "pendiente_pago");
          }
        }

        const planInfo =
          (PLANES_SUSCRIPCION as Record<string, any>)[
            factura.plan || "mensual"
          ] || PLANES_SUSCRIPCION.mensual;
        const captionPagado = [
          "✅ ¡PAGO CONFIRMADO — FACTURA CON SELLO PAGADO! 🎉",
          "",
          `Hola, ${empresaObj?.nombre || "cliente"} 👋`,
          `Tu pago de ${formatCOP(factura.total_cop)} COP para la factura ${factura.numero_factura} (${planInfo.nombre}) quedó confirmado (${aprobadoPor === "veronica_vision" ? "validación automática" : "confirmado por Johan Calderón"}).`,
          `• Método: ${metodoFinal}`,
          `• Referencia: ${referenciaFinal}`,
          `• Próximo corte: ${formatDateOnly(cobertura.proximoCorte)}`,
          "",
          "Adjunto tu factura oficial con el sello PAGADO. ¡No recibirás más recordatorios para este período! Gracias por confiar en SoftCreate 💜",
        ].join("\n");

        let waDelivery = {
          ok: false,
          idMessage: null as string | null,
          via: "skipped",
          error: null as string | null,
        };
        let correoEnviado = false;

        if (enviarAlCliente) {
          waDelivery = await sendPdfToWhatsAppWithFallback({
            toPhone: telResuelto,
            pdfBytes: pdfPagadoBytes,
            fileName: fileNamePagado,
            storagePath: storagePathPagado,
            caption: captionPagado,
          });

          if (waDelivery.ok) {
            await logOutboundToClientChat({
              empresaId: empresaObj?.id || factura.id_empresa || null,
              toPhone: telResuelto,
              contactName: empresaObj?.nombre || "Cliente",
              content: `[PDF Factura PAGADA ${factura.numero_factura}]\n${captionPagado}`,
              idMessage: waDelivery.idMessage,
              metadata: {
                tipo: "factura_pagada",
                numero_factura: factura.numero_factura,
                aprobado_por: aprobadoPor,
                via: waDelivery.via,
              },
            });
          }

          const mesLabel =
            factura.mes_facturado ||
            factura.desglose_json?.mesFacturadoNombre ||
            factura.periodo_clave;
          const logoPublicUrl = getSoftCreateLogoPublicUrl(supabase);
          const emailRes = await sendEmailCopyWithPdf({
            resendKey,
            toEmail: empresaObj?.correo || "",
            subject: `✅ Pago confirmado — Factura PAGADA ${factura.numero_factura} (${mesLabel}) | ${empresaObj?.nombre || "SoftCreate POS"}`,
            html: buildFacturaPagadaEmailHtml({
              empresaNombre: empresaObj?.nombre || "Cliente SoftCreate",
              numeroFactura: factura.numero_factura,
              mesLabel,
              totalCop: Number(factura.total_cop),
              metodoPago: metodoFinal,
              referenciaPago: referenciaFinal,
              fechaPagoStr,
              proximoCorteStr: formatDateOnly(cobertura.proximoCorte),
              logoPublicUrl,
              veronicaPhone: greenCfg.agentPhone,
            }),
            fileName: fileNamePagado,
            pdfBytes: pdfPagadoBytes,
            skipRealSend: skipRealExternalSideEffects,
          });
          correoEnviado = Boolean(emailRes.sent);
        }

        return {
          ok: true,
          yaEstabaPagada,
          fileNamePagado,
          captionPagado,
          cobertura,
          telefonoDestino: telResuelto,
          whatsappEnviado: waDelivery.ok,
          whatsappIdMessage: waDelivery.idMessage,
          whatsappVia: waDelivery.via,
          whatsappError: waDelivery.error,
          correoEnviado,
        };
      }

      const aiRouter = createVeronicaAiRouter({
        geminiApiKey: Deno.env.get("GEMINI_API_KEY") ?? "",
        groqApiKey: Deno.env.get("GROQ_API_KEY") ?? "",
        allowGroqFallback: dbCfg.ai_fallback_approved !== false,
        onCreditExhausted: async ({
          exhaustedProvider,
          activeFallback,
          allExhausted,
          reason,
        }) => {
          const lastAlertMs = dbCfg.ultimo_aviso_creditos_at
            ? Date.parse(dbCfg.ultimo_aviso_creditos_at)
            : 0;
          const cooldownMs = 6 * 60 * 60 * 1000;
          if (
            !isSimulatedRequest &&
            lastAlertMs &&
            Date.now() - lastAlertMs < cooldownMs
          ) {
            return;
          }
          const codigo = makeApprovalCode("IA");
          if (!dryRunNoDb) {
            await supabase
              .from("softcreate_agent_config")
              .update({ ultimo_aviso_creditos_at: new Date().toISOString() })
              .eq("id", 1);
            await supabase.from("softcreate_admin_approvals").insert({
              codigo,
              tipo: "alerta_creditos_ia",
              resumen: `Créditos/tokens agotados en ${exhaustedProvider} -> respaldo ${activeFallback}`,
              detalles_json: {
                exhaustedProvider,
                activeFallback,
                allExhausted,
                reason,
              },
              estado: "pendiente",
            });
          }
          const avisoJohan = allExhausted
            ? `🚨 ALERTA CRÍTICA IA [${codigo}] ⚡\nJohan, se agotaron los créditos en Gemini y Groq (${reason}). Quedé en modo básico.\n¿Seguimos así mientras recargas? Responde SÍ ${codigo} o NO ${codigo}.`
            : `⚠️ ALERTA CRÉDITOS GEMINI [${codigo}] ⚡\nJohan, me quedé sin cuota en Gemini y pasé a ${activeFallback} para no frenar el soporte.\n¿Seguimos con Groq? Responde SÍ ${codigo} o NO ${codigo}.`;

          await greenClient.sendTextMessage({
            toPhone: greenCfg.engineerPhone,
            message: avisoJohan,
          });
        },
      });

      async function downloadInboundImageForVision(): Promise<{
        base64: string;
        mimeType: string;
        bytes: Uint8Array | null;
      }> {
        if (inbound.inlineImageBase64) {
          return {
            base64: String(inbound.inlineImageBase64),
            mimeType: inbound.mimeType || "image/jpeg",
            bytes: null,
          };
        }
        let dlUrl = inbound.downloadUrl;
        if (!dlUrl && inbound.idMessage) {
          const dlRes = await greenClient.downloadFile({
            chatId: inbound.chatId,
            idMessage: inbound.idMessage,
          });
          if (dlRes.ok) dlUrl = dlRes.downloadUrl;
        }
        if (!dlUrl) {
          return {
            base64: "",
            mimeType: inbound.mimeType || "image/jpeg",
            bytes: null,
          };
        }
        try {
          const fileRes = await fetch(dlUrl);
          if (!fileRes.ok) {
            return {
              base64: "",
              mimeType: inbound.mimeType || "image/jpeg",
              bytes: null,
            };
          }
          const arr = new Uint8Array(await fileRes.arrayBuffer());

          if (arr.byteLength === 0 || arr.byteLength > 8 * 1024 * 1024) {
            return {
              base64: "",
              mimeType: inbound.mimeType || "image/jpeg",
              bytes: arr,
            };
          }
          const headerMime = (fileRes.headers.get("content-type") || "")
            .split(";")[0]
            .trim();
          return {
            base64: uint8ArrayToBase64(arr),
            mimeType: headerMime || inbound.mimeType || "image/jpeg",
            bytes: arr,
          };
        } catch {
          return {
            base64: "",
            mimeType: inbound.mimeType || "image/jpeg",
            bytes: null,
          };
        }
      }

      function formatVisualSummary(cls: any): string {
        if (!cls || typeof cls !== "object") return "";
        const parts: string[] = [];
        if (cls.sistema_detectado && cls.sistema_detectado !== "Desconocido") {
          parts.push(`Sistema detectado: ${cls.sistema_detectado}`);
        }
        if (cls.pantalla_detectada) {
          parts.push(`Pantalla detectada: ${cls.pantalla_detectada}`);
        }
        if (
          Array.isArray(cls.texto_clave_visible) &&
          cls.texto_clave_visible.length > 0
        ) {
          parts.push(
            `Textos/botones visibles: ${cls.texto_clave_visible.slice(0, 20).join(" | ")}`,
          );
        }
        if (cls.estado_actual) {
          parts.push(`Estado actual en pantalla: ${cls.estado_actual}`);
        }
        if (cls.posible_error_o_faltante) {
          parts.push(
            `Posible faltante o alerta: ${cls.posible_error_o_faltante}`,
          );
        }
        if (cls.descripcion_detallada) {
          parts.push(`Detalle visual: ${cls.descripcion_detallada}`);
        }
        return parts.join("\n");
      }

      let inboundImageForAgent: {
        base64: string;
        mimeType: string;
        visualSummary?: string;
      } | null = null;
      let imageClassifiedAs: string | null = null;

      if (!isEngineer && inbound.isImageOrPdf) {
        const downloaded = await downloadInboundImageForVision();
        const imageBase64 = downloaded.base64;
        const mimeType = downloaded.mimeType || "image/jpeg";
        const normCaption = normalizeSearchText(inbound.textBody);
        const captionMentionsPayment =
          /\b(pague|pagado|pago|comprobante|nequi|daviplata|transferencia|consignacion|corresponsal|soporte\s+de\s+pago|ya\s+consigne|ya\s+transferi)\b/.test(
            normCaption,
          );
        const captionMentionsHelpUi =
          /\b(estoy\s+aca|estoy\s+aqui|que\s+hago|como\s+hago|como\s+se|ayuda|no\s+me\s+deja|no\s+puedo|error|pantalla|boton|fiado|credito|venta|caja|inventario|cita|sofia|producto|cliente|impresora|ticket|descuento|abono)\b/.test(
            normCaption,
          );

        let clsRes: any = { ok: false, result: null, error: "NO_IMAGE_BYTES" };
        if (imageBase64) {
          clsRes = await classifyAndInspectInboundImage({
            imageBase64,
            mimeType,
            caption: inbound.textBody,
            aiRouter,
          });
          if (!clsRes.ok) {
            await new Promise((r) => setTimeout(r, 1200));
            clsRes = await classifyAndInspectInboundImage({
              imageBase64,
              mimeType,
              caption: inbound.textBody,
              aiRouter,
            });
          }
        }

        const classified = clsRes.ok ? clsRes.result : null;
        imageClassifiedAs = classified?.tipo_imagen || null;

        let treatAsPaymentReceipt = false;
        if (classified?.tipo_imagen === "comprobante_pago") {
          treatAsPaymentReceipt = true;
        } else if (classified?.tipo_imagen === "captura_pantalla_sistema") {
          treatAsPaymentReceipt = false;
        } else if (classified?.tipo_imagen === "otra_imagen") {
          treatAsPaymentReceipt = captionMentionsPayment;
        } else {
          treatAsPaymentReceipt =
            captionMentionsPayment ||
            (!captionMentionsHelpUi && Boolean(ultimaFactura));
        }

        if (!treatAsPaymentReceipt) {
          if (imageBase64) {
            inboundImageForAgent = {
              base64: imageBase64,
              mimeType,
              visualSummary: formatVisualSummary(classified),
            };
          }
        } else {
          const ext = mimeType.includes("png")
            ? "png"
            : mimeType.includes("pdf")
              ? "pdf"
              : mimeType.includes("webp")
                ? "webp"
                : "jpg";
          let imageBytes: Uint8Array | null = downloaded.bytes;
          if (!imageBytes && imageBase64) {
            try {
              imageBytes = base64ToUint8Array(imageBase64);
            } catch {
              imageBytes = null;
            }
          }
          const comprobanteStoragePath = `comprobantes/${inbound.fromDigits}_${Date.now()}.${ext}`;
          let uploadedToStorage = false;
          if (!dryRunNoDb && imageBytes && imageBytes.byteLength > 0) {
            try {
              const { error: upErr } = await supabase.storage
                .from("facturas-comprobantes")
                .upload(comprobanteStoragePath, imageBytes, {
                  contentType: mimeType,
                  upsert: true,
                });
              uploadedToStorage = !upErr;
            } catch {
              uploadedToStorage = false;
            }
          }

          const facturaPendiente =
            ultimaFactura &&
            ["pendiente", "en_revision"].includes(ultimaFactura.estado)
              ? ultimaFactura
              : null;

          const visionRes =
            classified?.comprobante_extraido &&
            typeof classified.comprobante_extraido === "object"
              ? {
                  ok: true,
                  extracted: classified.comprobante_extraido,
                  providerUsed: clsRes.providerUsed || "gemini",
                  error: null,
                }
              : await extractPaymentReceiptWithVision({
                  imageBase64,
                  mimeType,
                  caption: inbound.textBody,
                  aiRouter,
                });

          const refCandidate = String(
            visionRes?.extracted?.referencia_unica || "",
          )
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "");
          let referenciaYaUsada = false;
          if (refCandidate && refCandidate.length >= 4) {
            const { data: dupPago } = await supabase
              .from("suscripcion_pagos")
              .select("id")
              .ilike("referencia_unica", refCandidate)
              .in("estado", ["aprobado_auto", "aprobado_manual"])
              .limit(1)
              .maybeSingle();
            referenciaYaUsada = Boolean(dupPago);
          }

          let toleranciaRedondeoCop = 100;
          try {
            const { data: costosRow } = await supabase
              .from("softcreate_costos_operacion")
              .select("tolerancia_redondeo_pago_cop")
              .eq("id", 1)
              .maybeSingle();
            if (
              costosRow?.tolerancia_redondeo_pago_cop !== undefined &&
              costosRow?.tolerancia_redondeo_pago_cop !== null
            ) {
              toleranciaRedondeoCop = Number(
                costosRow.tolerancia_redondeo_pago_cop,
              );
            }
          } catch {}

          const evaluation = evaluatePaymentReceipt({
            extracted: visionRes.extracted,
            facturaPendiente,
            nequiDestino: greenCfg.nequiDestino,
            referenciaYaUsada,
            toleranciaRedondeoCop,
          });

          const titularLabel =
            evaluation.normalized.nombreDestinatario ||
            (evaluation.normalized.esCorresponsalSinNombre
              ? "Corresponsal sin nombre impreso"
              : "N/A");

          if (evaluation.approved && facturaPendiente && empresa) {
            if (!dryRunNoDb) {
              await supabase.from("suscripcion_pagos").insert({
                id_factura: facturaPendiente.id,
                id_empresa: empresa.id,
                metodo: evaluation.normalized.metodo,
                monto_cop: evaluation.normalized.montoCop,
                referencia_unica: evaluation.normalized.referenciaUnica,
                cuenta_destino: evaluation.normalized.cuentaDestino,
                fecha_comprobante: evaluation.normalized.fechaComprobante,
                telefono_remitente: `+${inbound.fromDigits}`,
                comprobante_storage_path: uploadedToStorage
                  ? comprobanteStoragePath
                  : null,
                comprobante_url: inbound.downloadUrl || null,
                validacion_ia_json: visionRes.extracted || {},
                estado: "aprobado_auto",
                aprobado_por: "veronica_vision",
              });
            }

            const paidResult = await finalizeInvoicePayment({
              factura: facturaPendiente,
              empresaObj: empresa,
              telefonoDestino: inbound.fromDigits,
              metodoPago: evaluation.normalized.metodo.toUpperCase(),
              referenciaPago: evaluation.normalized.referenciaUnica,
              aprobadoPor: "veronica_vision",
            });

            await greenClient.sendTextMessage({
              toPhone: greenCfg.engineerPhone,
              message: `✅ Pago validado en automático, Johan 🧾⚡\n• Empresa: ${empresa.nombre}\n• Factura: ${facturaPendiente.numero_factura}\n• Valor: ${formatCOP(evaluation.normalized.montoCop)} COP\n• Titular: ${titularLabel} | Certeza: ${evaluation.normalized.certezaPorcentaje}%\n• Método: ${evaluation.normalized.metodo.toUpperCase()} | Ref: ${evaluation.normalized.referenciaUnica}\nYa quedó PAGADA y le envié el PDF sellado al cliente 🚀`,
            });

            await finishBatch("sent");
            return json({
              ok: true,
              batchedCount,
              imageClassifiedAs: "comprobante_pago",
              paymentValidation: "approved_auto",
              evaluation,
              replyText: sanitizarSalidaWhatsApp(paidResult.captionPagado),
              ...(isSimulatedRequest ? { mockLog } : {}),
            });
          }

          const codigo = makeApprovalCode("PAG");
          let pagoId: number | null = null;
          let signedReceiptUrl = "";
          if (!dryRunNoDb) {
            const { data: pagoRow } = await supabase
              .from("suscripcion_pagos")
              .insert({
                id_factura: facturaPendiente?.id || null,
                id_empresa: empresa?.id || null,
                metodo: evaluation.normalized.metodo,
                monto_cop: evaluation.normalized.montoCop,
                referencia_unica: evaluation.normalized.referenciaUnica || null,
                cuenta_destino: evaluation.normalized.cuentaDestino || null,
                fecha_comprobante:
                  evaluation.normalized.fechaComprobante || null,
                telefono_remitente: `+${inbound.fromDigits}`,
                comprobante_storage_path: uploadedToStorage
                  ? comprobanteStoragePath
                  : null,
                comprobante_url: inbound.downloadUrl || null,
                validacion_ia_json: visionRes.extracted || {
                  error: visionRes.error,
                },
                estado: "pendiente_revision",
                motivo_revision: evaluation.reasons.join(" | "),
              })
              .select("id")
              .single();
            pagoId = pagoRow?.id || null;

            if (facturaPendiente?.id) {
              await supabase
                .from("suscripcion_facturas")
                .update({
                  estado: "en_revision",
                  updated_at: new Date().toISOString(),
                })
                .eq("id", facturaPendiente.id)
                .in("estado", ["pendiente", "en_revision"]);
            }

            if (uploadedToStorage) {
              try {
                const { data: signed } = await supabase.storage
                  .from("facturas-comprobantes")
                  .createSignedUrl(comprobanteStoragePath, 86400);
                signedReceiptUrl = signed?.signedUrl || "";
              } catch {
                signedReceiptUrl = "";
              }
            }

            await supabase.from("softcreate_admin_approvals").insert({
              codigo,
              tipo: "pago_comprobante_revision",
              id_empresa: empresa?.id || null,
              id_factura: facturaPendiente?.id || null,
              id_pago: pagoId,
              telefono_cliente: inbound.fromDigits,
              resumen: `Comprobante en revisión de ${empresa?.nombre || inbound.fromDigits}: ${evaluation.reasons[0] || "Revisar manualmente"}`,
              detalles_json: {
                evaluation,
                extracted: visionRes.extracted,
                downloadUrl: inbound.downloadUrl || signedReceiptUrl || null,
                comprobanteStoragePath: uploadedToStorage
                  ? comprobanteStoragePath
                  : null,
              },
              estado: "pendiente",
            });
          }

          const msgJohan = [
            `🔍 Johan — Comprobante para revisión manual [${codigo}] 🧾`,
            `• Empresa: ${empresa?.nombre || "No identificada"} (+${inbound.fromDigits})`,
            `• Factura: ${facturaPendiente ? `${facturaPendiente.numero_factura} (${formatCOP(facturaPendiente.saldo_pendiente_cop)} COP)` : "Sin factura pendiente"}`,
            `• IA detectó: ${formatCOP(evaluation.normalized.montoCop)} | Destino ${evaluation.normalized.cuentaDestino || "N/A"} | Titular ${titularLabel} | Certeza ${evaluation.normalized.certezaPorcentaje}% | Fecha ${evaluation.normalized.fechaComprobante || "N/A"} | Ref ${evaluation.normalized.referenciaUnica || "N/A"}`,
            `• Motivo:`,
            ...evaluation.reasons.map((r: string) => `  - ${r}`),
            "",
            `Responde SÍ ${codigo} para aprobar y mandar PDF PAGADO, o NO ${codigo} para rechazar ⚡`,
          ].join("\n");

          const receiptFileName =
            inbound.fileName || `comprobante_${codigo}.${ext}`;
          let sentToJohan = false;
          if (inbound.downloadUrl) {
            const resUrl = await greenClient.sendFileByUrl({
              toPhone: greenCfg.engineerPhone,
              urlFile: inbound.downloadUrl,
              fileName: receiptFileName,
              caption: msgJohan,
            });
            sentToJohan = Boolean(resUrl.ok);
          }
          if (!sentToJohan && signedReceiptUrl) {
            const resSigned = await greenClient.sendFileByUrl({
              toPhone: greenCfg.engineerPhone,
              urlFile: signedReceiptUrl,
              fileName: receiptFileName,
              caption: msgJohan,
            });
            sentToJohan = Boolean(resSigned.ok);
          }
          if (!sentToJohan && imageBytes && imageBytes.byteLength > 0) {
            const resUpload = await greenClient.sendFileByUpload({
              toPhone: greenCfg.engineerPhone,
              fileBytes: imageBytes,
              mimeType,
              fileName: receiptFileName,
              caption: msgJohan,
            });
            sentToJohan = Boolean(resUpload.ok);
          }
          if (!sentToJohan) {
            await greenClient.sendTextMessage({
              toPhone: greenCfg.engineerPhone,
              message: msgJohan,
            });
          }

          const facturaResumen = facturaPendiente
            ? ` (factura ${facturaPendiente.numero_factura}, saldo pendiente ${formatCOP(facturaPendiente.saldo_pendiente_cop)} COP)`
            : "";
          const montoResumen =
            evaluation.normalized.montoCop > 0
              ? ` por ${formatCOP(evaluation.normalized.montoCop)} COP`
              : "";
          const replyClient = sanitizarSalidaWhatsApp(
            [
              `📸 ¡Recibí tu comprobante${montoResumen}, ${empresa?.nombre || inbound.contactName || "gracias"}!`,
              `Para proteger tu pago${facturaResumen}, no pude aprobarlo automáticamente porque detecté lo siguiente:`,
              ...evaluation.reasons.slice(0, 3).map((r: string) => `• ${r}`),
              "",
              `Tu factura quedó en revisión manual y ya envié tu comprobante al ingeniero Johan Calderón (código ${codigo}) para verificación. Apenas lo valide te enviaremos tu factura con sello PAGADO. Si deseas enviar una foto más nítida o el comprobante correcto también puedes hacerlo por aquí 💜`,
            ].join("\n"),
          );

          const clientSendRes = await greenClient.sendTextMessage({
            toPhone: inbound.fromDigits,
            message: replyClient,
          });

          if (!dryRunNoDb && conversacion?.id) {
            await supabase.from("veronica_mensajes").insert({
              id_conversacion: conversacion.id,
              greenapi_message_id: clientSendRes?.idMessage || null,
              direccion: "outbound",
              tipo_mensaje: "text",
              contenido: replyClient,
              provider_usado: "vision_escalated_to_johan",
              reply_state: "sent",
              metadata: {
                tipo: "comprobante_escalado_revision",
                codigo,
                numero_factura: facturaPendiente?.numero_factura || null,
                saldo_pendiente_cop:
                  facturaPendiente?.saldo_pendiente_cop ?? null,
                monto_detectado_cop: evaluation.normalized.montoCop,
                nombre_destinatario:
                  evaluation.normalized.nombreDestinatario || null,
                certeza_porcentaje: evaluation.normalized.certezaPorcentaje,
                motivos: evaluation.reasons,
                simulated: isSimulatedRequest,
              },
            });
          }

          await finishBatch("sent");
          return json({
            ok: true,
            batchedCount,
            imageClassifiedAs: "comprobante_pago",
            paymentValidation: "escalated_to_johan",
            codigo,
            evaluation,
            replyText: replyClient,
            ...(isSimulatedRequest ? { mockLog } : {}),
          });
        }
      }

      if (isEngineer && inbound.isImageOrPdf && !inbound.isVideo) {
        const downloaded = await downloadInboundImageForVision();
        if (downloaded.base64) {
          const normJohan = normalizeSearchText(inbound.textBody);
          const isStatusMediaOrder =
            /\b(estado|estados|sube\s+esta|publica\s+esta|banco\s+de\s+estados)\b/.test(
              normJohan,
            );
          let visualSummary = "";
          if (!isStatusMediaOrder) {
            let clsJohan = await classifyAndInspectInboundImage({
              imageBase64: downloaded.base64,
              mimeType: downloaded.mimeType,
              caption: inbound.textBody,
              aiRouter,
            });
            if (!clsJohan.ok) {
              await new Promise((r) => setTimeout(r, 1200));
              clsJohan = await classifyAndInspectInboundImage({
                imageBase64: downloaded.base64,
                mimeType: downloaded.mimeType,
                caption: inbound.textBody,
                aiRouter,
              });
            }
            if (clsJohan.ok && clsJohan.result) {
              imageClassifiedAs = clsJohan.result.tipo_imagen || null;
              visualSummary = formatVisualSummary(clsJohan.result);
            }
          }
          inboundImageForAgent = {
            base64: downloaded.base64,
            mimeType: downloaded.mimeType,
            visualSummary,
          };
        }
      }

      const actions = {
        async consultarManualSistema(args: any = {}) {
          const consulta = String(args?.consulta || "").trim();
          const sistema = args?.sistema ? String(args.sistema).trim() : null;
          const slugExacto = args?.slug_exacto
            ? String(args.slug_exacto).trim()
            : null;
          const { data, error } = await supabase.rpc(
            "veronica_buscar_conocimiento",
            {
              p_consulta: consulta,
              p_sistema: sistema,
              p_slug: slugExacto,
              p_limite: 2,
            },
          );
          if (error) {
            return { ok: false, error: error.message, resultados: [] };
          }
          const rawList = Array.isArray(data) ? data : [];
          const capText = (val: unknown, maxLen: number) => {
            if (val === null || val === undefined) return "";
            const s =
              typeof val === "string" ? val.trim() : JSON.stringify(val);
            if (!s || s === "[]" || s === "{}") return "";
            return s.length > maxLen
              ? `${s.slice(0, Math.max(0, maxLen - 3)).trim()}...`
              : s;
          };
          const list = rawList.map((row: any, idx: number) => {
            const isPrimary = idx === 0;
            const compact: Record<string, unknown> = {
              slug: row.slug,
              sistema: row.sistema,
              titulo: row.titulo,
              ...(row.ruta_app ? { ruta_app: row.ruta_app } : {}),
            };
            const pre = capText(row.prerrequisitos, isPrimary ? 500 : 220);
            if (pre) compact.prerrequisitos = pre;
            const diag = capText(
              row.preguntas_diagnosticas,
              isPrimary ? 450 : 180,
            );
            if (diag) compact.preguntas_diagnosticas = diag;
            const pasos = capText(
              row.pasos_detallados,
              isPrimary ? 2600 : 1000,
            );
            if (pasos) compact.pasos_detallados = pasos;
            if (isPrimary) {
              const campos = capText(row.campos_formulario, 1400);
              if (campos) compact.campos_formulario = campos;
            } else {
              const resText = capText(row.resumen, 260);
              if (resText) compact.resumen = resText;
            }
            const trampas = capText(
              row.trampas_y_errores,
              isPrimary ? 1600 : 500,
            );
            if (trampas) compact.trampas_y_errores = trampas;
            if (row.captura_guia_url) {
              compact.captura_guia_url = row.captura_guia_url;
            }
            return compact;
          });
          return {
            ok: true,
            total: list.length,
            resultados: list,
            ...(list.length === 0
              ? {
                  sugerencia:
                    "Sin coincidencia directa; llama a listar_temas_manual_sistema y luego consulta por slug_exacto.",
                }
              : {}),
          };
        },

        async listarTemasManualSistema(args: any = {}) {
          const sistema = args?.sistema ? String(args.sistema).trim() : null;
          const { data, error } = await supabase.rpc(
            "veronica_listar_modulos_conocimiento",
            {
              p_sistema: sistema,
            },
          );
          if (error) {
            return { ok: false, error: error.message, temas: [] };
          }
          return {
            ok: true,
            temas: Array.isArray(data) ? data : [],
          };
        },

        async enviarGuiaVisual(args: any = {}) {
          const slug = String(args?.slug || "").trim();
          if (!slug) return { ok: false, error: "FALTA_SLUG" };
          const { data: row } = await supabase
            .from("veronica_conocimiento_sistema")
            .select("slug, titulo, captura_guia_url, captura_guia_caption")
            .eq("slug", slug)
            .eq("activo", true)
            .maybeSingle();
          if (!row?.captura_guia_url) {
            return {
              ok: false,
              error: "SIN_CAPTURA_ASOCIADA",
              nota: "Este módulo no tiene captura guía guardada todavía; explica los clics exactos por texto.",
            };
          }
          const sendRes = await greenClient.sendFileByUrl({
            toPhone: inbound.fromDigits,
            urlFile: row.captura_guia_url,
            fileName: `Guia_${row.slug}.png`,
            caption:
              row.captura_guia_caption || `📸 Guía visual: ${row.titulo}`,
          });
          return {
            ok: Boolean(sendRes.ok),
            enviado: Boolean(sendRes.ok),
            slug: row.slug,
            error: sendRes.error || null,
          };
        },

        async consultarPendientesAdmin() {
          const { data: rows } = await supabase
            .from("softcreate_admin_approvals")
            .select("codigo, tipo, resumen, created_at")
            .eq("estado", "pendiente")
            .order("created_at", { ascending: false })
            .limit(10);
          if (!rows || rows.length === 0) {
            return {
              ok: true,
              total: 0,
              pendientes: [],
              resumenTexto: "✅ Todo al día, Johan: cero pendientes en cola 🚀",
            };
          }
          const list = rows
            .map((r: any) => `• [${r.codigo}] (${r.tipo}): ${r.resumen}`)
            .join("\n");
          return {
            ok: true,
            total: rows.length,
            pendientes: rows,
            resumenTexto: `📋 Pendientes por aprobar, Johan (${rows.length}) ⚡:\n${list}\n\nResponde SÍ CODIGO o NO CODIGO.`,
          };
        },

        async consultarResumenFacturacionAdmin() {
          const ventana = calcularVentanaCiclo20a20(new Date());
          const [
            { data: emps },
            { data: suscs },
            { data: facts },
            { data: pagos },
          ] = await Promise.all([
            supabase
              .from("empresa")
              .select("id, nombre, telefono_celular, correo")
              .order("id"),
            supabase.from("empresa_suscripciones").select("*"),
            supabase
              .from("suscripcion_facturas")
              .select(
                "id, id_empresa, numero_factura, estado, plan, mes_facturado, total_cop, saldo_pendiente_cop, periodo_clave, fecha_vencimiento, metodo_pago_confirmado, referencia_pago_confirmada, pagada_at, created_at",
              )
              .neq("estado", "anulada")
              .order("created_at", { ascending: false })
              .limit(40),
            supabase
              .from("suscripcion_pagos")
              .select(
                "id, id_factura, metodo, monto_cop, referencia_unica, comprobante_url, estado, aprobado_por, created_at",
              )
              .in("estado", ["aprobado_auto", "aprobado_manual"])
              .order("created_at", { ascending: false })
              .limit(40),
          ]);
          const activas = (emps || []).filter(
            (e: any) =>
              String(e.telefono_celular || "").replace(/\D/g, "").length >= 10,
          );
          const suscMap = new Map(
            (suscs || []).map((s: any) => [Number(s.id_empresa), s]),
          );
          const factMap = new Map();
          for (const f of facts || []) {
            if (!factMap.has(Number(f.id_empresa)))
              factMap.set(Number(f.id_empresa), f);
          }
          const pagoByFactMap = new Map();
          for (const p of pagos || []) {
            if (p.id_factura && !pagoByFactMap.has(Number(p.id_factura))) {
              pagoByFactMap.set(Number(p.id_factura), p);
            }
          }

          const resumenEmpresas = await Promise.all(
            activas.map(async (e: any) => {
              const s: any = suscMap.get(Number(e.id));
              const f: any = factMap.get(Number(e.id));
              const pagoOk: any = f ? pagoByFactMap.get(Number(f.id)) : null;
              const { computed: liveNuevo } = await computeLiveCompanyBilling(
                supabase,
                e,
                true,
              );
              return {
                id: e.id,
                nombre: e.nombre,
                telefono: e.telefono_celular,
                plan: s?.plan_actual || "mensual",
                pagadoHasta: s?.pagado_hasta || null,
                prorrogaHasta: s?.prorroga_hasta || null,
                facturaActual: f
                  ? {
                      numero: f.numero_factura,
                      mesFacturado:
                        f.mes_facturado || ventana.mesFacturadoNombre,
                      estado: f.estado,
                      totalCop: Number(f.total_cop),
                      saldoPendienteCop: Number(f.saldo_pendiente_cop),
                      vence: f.fecha_vencimiento,
                      metodoPago:
                        f.metodo_pago_confirmado || pagoOk?.metodo || null,
                      referenciaPago:
                        f.referencia_pago_confirmada ||
                        pagoOk?.referencia_unica ||
                        null,
                      tieneImagenComprobante: Boolean(
                        pagoOk?.comprobante_url &&
                        String(pagoOk.comprobante_url).startsWith("http"),
                      ),
                    }
                  : null,
                cicloNuevoEnCurso: {
                  mesFacturado: ventana.cicloEnCurso.mesFacturadoNombre,
                  desde: ventana.cicloEnCurso.periodoInicio,
                  ventasDesde21: liveNuevo.ventasCount,
                  cierresDesde21: liveNuevo.cierresCount,
                  indiceActualPct: liveNuevo.indiceConsumoPct,
                  proyeccionActualCop: liveNuevo.tarifaMensualCalculada,
                },
              };
            }),
          );

          const pagadas = resumenEmpresas.filter(
            (r: any) => r.facturaActual?.estado === "pagada",
          );
          const pendientes = resumenEmpresas.filter((r: any) =>
            ["pendiente", "en_revision"].includes(r.facturaActual?.estado),
          );
          const lineasVigente = resumenEmpresas.map((r: any) => {
            const f = r.facturaActual;
            if (!f) return `• ${r.nombre}: Sin factura`;
            const icono =
              f.estado === "pagada"
                ? "✅ PAGADA"
                : f.estado === "en_revision"
                  ? "🔍 EN REVISIÓN"
                  : "⏳ PENDIENTE";
            return `• ${r.nombre} (${f.numero}): ${formatCOP(f.totalCop)} COP — ${icono}`;
          });
          const lineasNuevo = resumenEmpresas.map(
            (r: any) =>
              `• ${r.nombre}: ${r.cicloNuevoEnCurso.ventasDesde21} ventas, ${r.cicloNuevoEnCurso.cierresDesde21} cierres (${r.cicloNuevoEnCurso.indiceActualPct}% → ${formatCOP(r.cicloNuevoEnCurso.proyeccionActualCop)} COP)`,
          );

          return {
            ok: true,
            totalEmpresasActivas: activas.length,
            pagadasCount: pagadas.length,
            pendientesCount: pendientes.length,
            mesVigente: ventana.mesFacturadoNombre,
            mesEnCursoNuevoMetodo: ventana.cicloEnCurso.mesFacturadoNombre,
            empresas: resumenEmpresas,
            resumenTexto: [
              `🧾 Facturación ${ventana.mesFacturadoNombre} — ✅ ${pagadas.length} pagadas | ⏳ ${pendientes.length} pendientes:`,
              ...lineasVigente,
              "",
              `📊 Avance ${ventana.cicloEnCurso.mesFacturadoNombre} (desde ${formatDateOnly(ventana.cicloEnCurso.periodoInicio)}):`,
              ...lineasNuevo,
            ].join("\n"),
          };
        },

        async enviarDocumentosFacturasAJohanAdmin(args: any = {}) {
          const alcance = String(args?.alcance || "todas")
            .trim()
            .toLowerCase();
          const queryStr = String(args?.nombre_o_numero_factura || "").trim();
          const incluirComprobantes = args?.incluir_comprobantes !== false;
          const johanPhone = greenCfg.engineerPhone;

          const targets: Array<{ empresaObj: any; facturaObj: any }> = [];

          if (
            alcance === "empresa_especifica" ||
            (queryStr && !/^todas?$/i.test(queryStr))
          ) {
            if (!queryStr) {
              return {
                ok: false,
                clientesContactados: 0,
                error: "FALTA_EMPRESA",
                mensaje:
                  "Dime de cuál empresa o número de factura quieres el PDF.",
              };
            }
            const found = await findEmpresaAndFacturaByQuery(
              supabase,
              queryStr,
            );
            if (!found.empresaObj || !found.facturaObj) {
              return {
                ok: false,
                clientesContactados: 0,
                error: "FACTURA_NO_ENCONTRADA",
                mensaje: `No encontré factura registrada para "${queryStr}".`,
              };
            }
            targets.push({
              empresaObj: found.empresaObj,
              facturaObj: found.facturaObj,
            });
          } else {
            const [{ data: emps }, { data: facts }] = await Promise.all([
              supabase
                .from("empresa")
                .select("id, nombre, correo, id_fiscal, telefono_celular")
                .order("id"),
              supabase
                .from("suscripcion_facturas")
                .select("*")
                .neq("estado", "anulada")
                .order("created_at", { ascending: false })
                .limit(60),
            ]);

            const empMap = new Map(
              (emps || []).map((e: any) => [Number(e.id), e]),
            );
            const seenEmp = new Set<number>();
            for (const f of facts || []) {
              const idEmp = Number(f.id_empresa);
              if (seenEmp.has(idEmp)) continue;
              const empRow: any = empMap.get(idEmp);
              if (!empRow) continue;
              seenEmp.add(idEmp);

              if (
                alcance === "pendientes" &&
                !["pendiente", "en_revision"].includes(f.estado)
              )
                continue;
              if (alcance === "pagadas" && f.estado !== "pagada") continue;

              targets.push({ empresaObj: empRow, facturaObj: f });
            }
            targets.sort(
              (a, b) => Number(a.empresaObj.id) - Number(b.empresaObj.id),
            );
          }

          if (targets.length === 0) {
            return {
              ok: true,
              clientesContactados: 0,
              enviadosCount: 0,
              fallidosCount: 0,
              documentos: [],
              resumenTexto:
                "🧾 Johan, no encontré facturas que coincidan con ese filtro para enviarte.",
            };
          }

          const documentos: any[] = [];
          let enviadosCount = 0;
          let fallidosCount = 0;
          let comprobantesEnviadosCount = 0;

          for (let i = 0; i < targets.length; i++) {
            const { empresaObj, facturaObj } = targets[i];
            const isPaid = facturaObj.estado === "pagada";
            const mesFacturado =
              facturaObj.mes_facturado ||
              facturaObj.desglose_json?.mesFacturadoNombre ||
              facturaObj.periodo_clave;
            const montoCop = isPaid
              ? Number(facturaObj.total_cop)
              : Number(facturaObj.saldo_pendiente_cop ?? facturaObj.total_cop);

            const pdfBytes = await buildFacturaSoftCreatePdf({
              numeroFactura: facturaObj.numero_factura,
              empresaNombre: empresaObj.nombre,
              empresaCorreo: empresaObj.correo || "",
              empresaIdFiscal: empresaObj.id_fiscal || "Consumidor Final",
              fechaCreacionStr: formatDateOnly(facturaObj.fecha_emision),
              diasAntiguedad: 30,
              esMesGratis: Boolean(facturaObj.es_mes_gratis),
              planKey: facturaObj.plan || "mensual",
              mesFacturado,
              periodoInicio: facturaObj.periodo_inicio,
              periodoFin: facturaObj.periodo_fin,
              fechaEmision: formatDateOnly(facturaObj.fecha_emision),
              fechaVencimiento: facturaObj.fecha_vencimiento,
              tarifaMensualCop: Number(facturaObj.tarifa_mensual_cop),
              descuentoPct: Number(facturaObj.descuento_pct || 0),
              descuentoCop: Number(facturaObj.descuento_cop || 0),
              totalCop: montoCop,
              desglose: facturaObj.desglose_json || {},
              pagado: isPaid,
              fechaPagoStr:
                isPaid && facturaObj.pagada_at
                  ? formatDateOnly(facturaObj.pagada_at)
                  : "",
              metodoPago: isPaid
                ? facturaObj.metodo_pago_confirmado || "CONFIRMADO"
                : "",
              referenciaPago: isPaid
                ? facturaObj.referencia_pago_confirmada ||
                  facturaObj.numero_factura
                : "",
              nequiDestino: greenCfg.nequiDestino,
            });

            const safeNom = sanitizePdfText(empresaObj.nombre)
              .replace(/[^a-zA-Z0-9_-]/g, "_")
              .replace(/_+/g, "_");
            const fileName = isPaid
              ? `Factura_PAGADA_${facturaObj.numero_factura}_${safeNom}.pdf`
              : `Factura_${facturaObj.numero_factura}_${safeNom}.pdf`;
            const storagePath = `admin-copies/${facturaObj.periodo_clave}/${fileName}`;
            const estadoBadge = isPaid ? "✅ PAGADA" : "⏳ PENDIENTE";
            const caption = `🧾 ${empresaObj.nombre} · ${facturaObj.numero_factura} (${mesFacturado}) · ${formatCOP(montoCop)} COP · ${estadoBadge}`;

            const waRes = await sendPdfToWhatsAppWithFallback({
              toPhone: johanPhone,
              pdfBytes,
              fileName,
              storagePath,
              caption,
            });

            if (waRes.ok) {
              enviadosCount++;
              if (!dryRunNoDb && conversacion?.id) {
                try {
                  await supabase.from("veronica_mensajes").insert({
                    id_conversacion: conversacion.id,
                    greenapi_message_id: waRes.idMessage || null,
                    direccion: "outbound",
                    tipo_mensaje: "document",
                    contenido: `[PDF enviado a Johan] ${fileName}`,
                    provider_usado: `greenapi_admin_pdf_${waRes.via}`,
                    reply_state: "sent",
                    metadata: {
                      tipo: "admin_pdf_preview",
                      numero_factura: facturaObj.numero_factura,
                      empresa: empresaObj.nombre,
                      destinatario: `+${johanPhone}`,
                      clientesContactados: 0,
                    },
                  });
                } catch {}
              }
            } else {
              fallidosCount++;
            }

            let comprobanteAdjunto = false;
            let notaComprobante = isPaid
              ? "Confirmado directo (sin imagen adjunta)"
              : "Pendiente de pago";
            if (isPaid && incluirComprobantes && facturaObj.id) {
              const { data: pagoRow } = await supabase
                .from("suscripcion_pagos")
                .select(
                  "metodo, referencia_unica, comprobante_url, aprobado_por",
                )
                .eq("id_factura", facturaObj.id)
                .in("estado", ["aprobado_auto", "aprobado_manual"])
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();

              if (
                pagoRow?.comprobante_url &&
                String(pagoRow.comprobante_url).startsWith("http")
              ) {
                const compRes = await greenClient.sendFileByUrl({
                  toPhone: johanPhone,
                  urlFile: pagoRow.comprobante_url,
                  fileName: `Comprobante_${facturaObj.numero_factura}_${safeNom}.jpg`,
                  caption: `📸 Comprobante · ${empresaObj.nombre} (${facturaObj.numero_factura}) · ${String(pagoRow.metodo || "").toUpperCase()} · Ref: ${pagoRow.referencia_unica || "N/A"}`,
                });
                if (compRes.ok) {
                  comprobanteAdjunto = true;
                  comprobantesEnviadosCount++;
                  notaComprobante = "Imagen de comprobante enviada a tu chat";
                } else {
                  notaComprobante = `Comprobante en BD pero falló envío: ${compRes.error}`;
                }
              } else if (pagoRow) {
                notaComprobante = `Pago confirmado (${String(pagoRow.metodo || "directo").toUpperCase()} · sin imagen en BD)`;
              }
            }

            documentos.push({
              empresa: empresaObj.nombre,
              numeroFactura: facturaObj.numero_factura,
              estado: facturaObj.estado,
              totalCop: montoCop,
              fileName,
              enviadoAJohan: waRes.ok,
              via: waRes.via,
              idMessage: waRes.idMessage,
              error: waRes.error,
              comprobanteAdjunto,
              notaComprobante,
            });

            if (!skipRealExternalSideEffects && i < targets.length - 1) {
              await sleepMs(350);
            }
          }

          const lineas = documentos.map(
            (d) =>
              `• ${d.empresa} (${d.numeroFactura}): ${formatCOP(d.totalCop)} COP — ${d.estado === "pagada" ? "✅ PAGADA" : "⏳ PENDIENTE"}${d.enviadoAJohan ? "" : ` (⚠️ error: ${d.error})`}`,
          );

          return {
            ok: enviadosCount > 0,
            destinatario: `+${johanPhone} (chat de Johan)`,
            clientesContactados: 0,
            enviadosCount,
            fallidosCount,
            comprobantesEnviadosCount,
            documentos,
            resumenTexto: `🧾 Listo Johan, te envié ${enviadosCount} PDF(s) directo a tu chat (0 clientes contactados) 🚀:\n${lineas.join("\n")}`,
          };
        },

        async consultarEstadosWhatsappAdmin() {
          const mesClave = obtenerFechaColombia(new Date()).mesClave;
          const [{ data: historialRows }, { data: bancoRows }] =
            await Promise.all([
              supabase
                .from("whatsapp_estados_historial")
                .select(
                  "id, producto, categoria, contenido_enviado, estado_envio, publicado_at",
                )
                .eq("mes_clave", mesClave)
                .order("publicado_at", { ascending: false })
                .limit(100),
              supabase
                .from("whatsapp_estados_banco")
                .select(
                  "id, titulo, producto, categoria, activo, veces_publicado",
                )
                .eq("activo", true)
                .order("id", { ascending: true }),
            ]);
          const enviados = (historialRows || []).filter(
            (h: any) => h.estado_envio === "enviado",
          );
          const activos = bancoRows || [];
          const limite = Number(dbCfg.estados_limite_mensual || 100);
          const activosImg = activos.filter(
            (b: any) => b.categoria === "imagen",
          ).length;
          const activosVid = activos.filter(
            (b: any) => b.categoria === "video",
          ).length;
          const activosTxt = activos.length - activosImg - activosVid;
          const estadosActivos = dbCfg.estados_activos !== false;
          return {
            ok: true,
            mesClave,
            estadosActivos,
            horarioAutomatico:
              "3 veces al día (9:00 AM, 2:00 PM y 7:00 PM hora Colombia) con creación automática de IA y rotación inteligente",
            publicadosMes: enviados.length,
            limiteMensual: limite,
            restantesMes: Math.max(0, limite - enviados.length),
            activosEnBanco: activos.length,
            detalleBanco: {
              textosYTestimonios: activosTxt,
              imagenes: activosImg,
              videos: activosVid,
            },
            ultimosPublicados: enviados.slice(0, 5),
            resumenTexto: [
              `📢 Estados de WhatsApp (${mesClave}), Johan 🚀:`,
              `• Automático: ${estadosActivos ? "ACTIVO (9 AM, 2 PM y 7 PM)" : "PAUSADO"}`,
              `• Mes: ${enviados.length} / ${limite} (quedan ${Math.max(0, limite - enviados.length)})`,
              `• Banco: ${activos.length} (${activosTxt} textos, ${activosImg} imgs, ${activosVid} videos)`,
            ].join("\n"),
          };
        },

        async consultarRecomendacionesAdmin() {
          const { data: recs } = await supabase
            .from("softcreate_recomendaciones")
            .select(
              "nombre_empresa, sistema, mensaje, es_testimonio_positivo, created_at",
            )
            .order("created_at", { ascending: false })
            .limit(8);
          if (!recs || recs.length === 0) {
            return {
              ok: true,
              recomendaciones: [],
              resumenTexto:
                "💡 Cero recomendaciones nuevas en BD por ahora, Johan 📊",
            };
          }
          const lineas = recs.map(
            (r: any) =>
              `• ${r.es_testimonio_positivo ? "⭐" : "💡"} ${r.nombre_empresa || "Cliente"} (${r.sistema}): ${r.mensaje}`,
          );
          return {
            ok: true,
            recomendaciones: recs,
            resumenTexto: `💡 Últimas recomendaciones registradas (${recs.length}):\n${lineas.join("\n")}`,
          };
        },

        async handleEngineerCommand(cmd: any, rawMsg: string) {
          if (cmd.action === "list_pending") {
            const r = await actions.consultarPendientesAdmin();
            return { handled: true, replyText: r.resumenTexto };
          }
          if (cmd.action === "status_quota") {
            const r = await actions.consultarEstadosWhatsappAdmin();
            return { handled: true, replyText: r.resumenTexto };
          }
          if (cmd.action === "resume_ai") {
            if (!dryRunNoDb) {
              await supabase
                .from("softcreate_agent_config")
                .update({
                  ai_paused_by_credit_alert: false,
                  ai_fallback_approved: true,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", 1);
            }
            return {
              handled: true,
              replyText:
                "✅ Listo Johan, motor IA reactivado (Gemini + Groq) 🚀⚡",
            };
          }

          if (cmd.action === "approve" || cmd.action === "reject") {
            let query = supabase
              .from("softcreate_admin_approvals")
              .select("*")
              .eq("estado", "pendiente")
              .order("created_at", { ascending: false })
              .limit(1);
            if (cmd.code) {
              query = supabase
                .from("softcreate_admin_approvals")
                .select("*")
                .eq("codigo", cmd.code)
                .eq("estado", "pendiente")
                .limit(1);
            }
            const { data: apRows } = await query;
            const approval = apRows?.[0] || null;
            if (!approval) {
              if (!cmd.code) {
                return { handled: false };
              }
              return {
                handled: true,
                replyText: `ℹ️ Johan, no encontré ninguna solicitud pendiente con el código ${cmd.code} 🔍`,
              };
            }

            const isApprove = cmd.action === "approve";
            if (!dryRunNoDb) {
              await supabase
                .from("softcreate_admin_approvals")
                .update({
                  estado: isApprove ? "aprobado" : "rechazado",
                  respuesta_johan: rawMsg,
                  resuelto_at: new Date().toISOString(),
                })
                .eq("id", approval.id);
            }

            if (approval.tipo === "alerta_creditos_ia") {
              if (!dryRunNoDb) {
                await supabase
                  .from("softcreate_agent_config")
                  .update({
                    ai_fallback_approved: isApprove,
                    ai_paused_by_credit_alert: !isApprove,
                    updated_at: new Date().toISOString(),
                  })
                  .eq("id", 1);
              }
              return {
                handled: true,
                replyText: isApprove
                  ? `✅ De una, Johan (${approval.codigo}) ⚡ Mantengo activo el respaldo de Groq.`
                  : `⏸️ Listo, Johan (${approval.codigo}). Pausé la IA; escríbeme REANUDAR IA cuando quieras activarla.`,
              };
            }

            if (
              approval.tipo === "pago_efectivo" ||
              approval.tipo === "pago_comprobante_revision"
            ) {
              const { data: empRow } = approval.id_empresa
                ? await supabase
                    .from("empresa")
                    .select("id, nombre, correo, id_fiscal, telefono_celular")
                    .eq("id", approval.id_empresa)
                    .maybeSingle()
                : { data: null };
              const { data: factRow } = approval.id_factura
                ? await supabase
                    .from("suscripcion_facturas")
                    .select("*")
                    .eq("id", approval.id_factura)
                    .maybeSingle()
                : { data: null };

              if (isApprove) {
                if (!dryRunNoDb && approval.id_pago) {
                  await supabase
                    .from("suscripcion_pagos")
                    .update({
                      estado: "aprobado_manual",
                      aprobado_por: "johan_calderon",
                      updated_at: new Date().toISOString(),
                    })
                    .eq("id", approval.id_pago);
                }
                let paidResult: any = null;
                if (factRow) {
                  paidResult = await finalizeInvoicePayment({
                    factura: factRow,
                    empresaObj: empRow,
                    telefonoDestino: approval.telefono_cliente || "",
                    metodoPago:
                      approval.tipo === "pago_efectivo"
                        ? "EFECTIVO"
                        : "NEQUI / MANUAL",
                    referenciaPago: approval.codigo,
                    aprobadoPor: "johan_calderon",
                  });
                } else if (approval.telefono_cliente) {
                  const okMsg = `✅ ¡Tu pago (${approval.codigo}) fue confirmado por el ingeniero Johan Calderón! Gracias por tu pago oportuno 💜`;
                  const okSendRes = await greenClient.sendTextMessage({
                    toPhone: approval.telefono_cliente,
                    message: okMsg,
                  });
                  await logOutboundToClientChat({
                    empresaId: empRow?.id || approval.id_empresa || null,
                    toPhone: approval.telefono_cliente,
                    contactName: empRow?.nombre || "Cliente",
                    content: okMsg,
                    idMessage: okSendRes?.idMessage || null,
                    tipoMensaje: "text",
                    providerUsado: "johan_approval_notice",
                    metadata: {
                      tipo: "pago_confirmado_johan",
                      codigo: approval.codigo,
                    },
                  });
                }
                const detalleEnvio = paidResult
                  ? paidResult.whatsappEnviado
                    ? `y le envié el PDF con sello PAGADO al WhatsApp +${paidResult.telefonoDestino} (ID: ${paidResult.whatsappIdMessage || "OK"})${paidResult.correoEnviado ? " y copia a su correo" : ""}.`
                    : `pero NO pude entregar el PDF por WhatsApp (${paidResult.whatsappError || "error de envío"}).`
                  : "y notifiqué al cliente por WhatsApp.";
                return {
                  handled: true,
                  replyText: `✅ Listo Johan, aprobé ${approval.codigo} (${empRow?.nombre || approval.telefono_cliente}) 🧾🚀 Factura PAGADA en BD ${detalleEnvio}`,
                };
              } else {
                if (!dryRunNoDb && approval.id_pago) {
                  await supabase
                    .from("suscripcion_pagos")
                    .update({
                      estado: "rechazado",
                      aprobado_por: "johan_calderon",
                      motivo_revision: "Rechazado por Johan Calderón",
                      updated_at: new Date().toISOString(),
                    })
                    .eq("id", approval.id_pago);
                }
                if (
                  !dryRunNoDb &&
                  factRow?.id &&
                  factRow.estado !== "pagada" &&
                  Number(
                    factRow.saldo_pendiente_cop ?? factRow.total_cop ?? 0,
                  ) > 0
                ) {
                  await supabase
                    .from("suscripcion_facturas")
                    .update({
                      estado: "pendiente",
                      updated_at: new Date().toISOString(),
                    })
                    .eq("id", factRow.id)
                    .eq("estado", "en_revision");
                }
                if (approval.telefono_cliente) {
                  const detalleFacturaRechazo = factRow
                    ? ` · factura ${factRow.numero_factura}, saldo pendiente ${formatCOP(factRow.saldo_pendiente_cop ?? factRow.total_cop)} COP`
                    : "";
                  const rechazoMsg = [
                    "⚠️ PAGO NO CONFIRMADO",
                    "",
                    `Hola, ${empRow?.nombre || "cliente"}. Validamos tu reporte (${approval.codigo}${detalleFacturaRechazo}) con el ingeniero Johan Calderón y no se logró confirmar el ingreso del pago.`,
                    "Por este motivo el pago fue rechazado/no confirmado, la factura volvió a estado pendiente y seguirán llegando los avisos y recordatorios hasta que el pago quede confirmado.",
                    "Si hubo algún error o tienes el comprobante correcto, envíalo aquí o comunícate con Johan Calderón al 3116025328.",
                  ].join("\n");
                  const rejSendRes = await greenClient.sendTextMessage({
                    toPhone: approval.telefono_cliente,
                    message: rechazoMsg,
                  });
                  await logOutboundToClientChat({
                    empresaId: empRow?.id || approval.id_empresa || null,
                    toPhone: approval.telefono_cliente,
                    contactName: empRow?.nombre || "Cliente",
                    content: rechazoMsg,
                    idMessage: rejSendRes?.idMessage || null,
                    tipoMensaje: "text",
                    providerUsado: "johan_rejection_notice",
                    metadata: {
                      tipo: "pago_rechazado_johan",
                      codigo: approval.codigo,
                      numero_factura: factRow?.numero_factura || null,
                      saldo_pendiente_cop: factRow?.saldo_pendiente_cop ?? null,
                    },
                  });
                }
                return {
                  handled: true,
                  replyText: `❌ Rechazado ${approval.codigo}, Johan. Ya revertí la factura a pendiente y le avisé al cliente que el pago no se confirmó 🧾`,
                };
              }
            }
          }
          return { handled: false };
        },

        async registrarPagoYEnviarFacturaPagadaAdmin(args: any = {}) {
          const queryStr = String(args?.nombre_o_numero_factura || "").trim();
          if (!queryStr) {
            return {
              ok: false,
              error: "FALTA_EMPRESA_O_FACTURA",
              mensaje:
                "Indica el nombre de la empresa o número de factura para registrar el pago y enviar el PDF.",
            };
          }

          const { empresaObj, facturaObj } = await findEmpresaAndFacturaByQuery(
            supabase,
            queryStr,
          );
          if (!empresaObj) {
            return {
              ok: false,
              error: "EMPRESA_NO_ENCONTRADA",
              mensaje: `No encontré ninguna empresa o factura que coincida con "${queryStr}".`,
            };
          }
          if (!facturaObj) {
            return {
              ok: false,
              error: "SIN_FACTURA_REGISTRADA",
              empresa: empresaObj.nombre,
              mensaje: `La empresa ${empresaObj.nombre} no tiene ninguna factura emitida en suscripcion_facturas.`,
            };
          }

          const { metodoDb, metodoDisplay } = normalizePaymentMethodForDb(
            args?.metodo_pago || "",
          );
          const hoyCo = obtenerFechaColombia(new Date());
          const refUnique =
            String(args?.referencia_pago || "").trim() ||
            `JOHAN-${facturaObj.numero_factura}-${Date.now().toString().slice(-4)}`;
          const enviarAlCliente = args?.enviar_al_cliente !== false;
          const yaEstabaPagada = facturaObj.estado === "pagada";

          if (!dryRunNoDb && !yaEstabaPagada) {
            try {
              await supabase.from("suscripcion_pagos").insert({
                id_factura: facturaObj.id,
                id_empresa: empresaObj.id,
                metodo: metodoDb,
                monto_cop: Number(
                  facturaObj.saldo_pendiente_cop || facturaObj.total_cop || 0,
                ),
                referencia_unica: refUnique,
                cuenta_destino: greenCfg.nequiDestino,
                fecha_comprobante: hoyCo.fechaStr,
                telefono_remitente: `+${greenCfg.engineerPhone}`,
                estado: "aprobado_manual",
                aprobado_por: "johan_calderon",
                motivo_revision:
                  "Confirmado directamente por el Ing. Johan Calderón por WhatsApp",
              });
            } catch {}

            await supabase
              .from("softcreate_admin_approvals")
              .update({
                estado: "aprobado",
                respuesta_johan: "Confirmado directamente por Johan Calderón",
                resuelto_at: new Date().toISOString(),
              })
              .eq("id_factura", facturaObj.id)
              .eq("estado", "pendiente");
          }

          const paidResult = await finalizeInvoicePayment({
            factura: facturaObj,
            empresaObj,
            telefonoDestino: "",
            metodoPago: metodoDisplay,
            referenciaPago: refUnique,
            aprobadoPor: "johan_calderon",
            enviarAlCliente,
            soloReenviarSiYaPagada: true,
          });

          const resumenActualizado =
            await actions.consultarResumenFacturacionAdmin();

          return {
            ok: true,
            empresa: empresaObj.nombre,
            idEmpresa: empresaObj.id,
            numeroFactura: facturaObj.numero_factura,
            totalCop: Number(facturaObj.total_cop),
            metodoPago: metodoDisplay,
            referenciaPago: refUnique,
            yaEstabaPagada,
            actualizadaEnBd: !dryRunNoDb,
            telefonoCliente: paidResult.telefonoDestino
              ? `+${paidResult.telefonoDestino}`
              : "No registrado",
            whatsappEnviado: paidResult.whatsappEnviado,
            whatsappIdMessage: paidResult.whatsappIdMessage,
            whatsappVia: paidResult.whatsappVia,
            whatsappError: paidResult.whatsappError,
            correoEnviado: paidResult.correoEnviado,
            fileNamePagado: paidResult.fileNamePagado,
            proximoCorte: paidResult.cobertura?.proximoCorte || null,
            balanceActualizado: {
              pagadasCount: resumenActualizado.pagadasCount,
              pendientesCount: resumenActualizado.pendientesCount,
              resumenTexto: resumenActualizado.resumenTexto,
            },
          };
        },

        async enviarFacturaClienteAdmin(args: any = {}) {
          const explicitClientOrder = hasExplicitClientSendOrder(
            inbound.textBody,
          );
          const selfRequest = isSelfAdminPdfRequest(inbound.textBody);
          if (
            !explicitClientOrder ||
            args?.confirmacion_envio_a_clientes_reales === false
          ) {
            return {
              ok: false,
              blocked: true,
              clientesContactados: 0,
              selfRequestDetected: selfRequest,
              error: "BLOQUEO_SEGURIDAD_ENVIO_A_CLIENTES",
              instruccion:
                "BLOQUEADO POR SEGURIDAD: Johan NO dio una orden explícita de enviarle facturas a los clientes (pidió revisar los PDFs él mismo). NO se envió nada a ningún cliente. Llama ahora mismo a enviar_documentos_facturas_a_johan_admin para mandarle los PDFs adjuntos directo al chat de Johan (3116025328).",
            };
          }

          const todasPendientes = Boolean(args?.todas_pendientes);
          const queryStr = String(args?.nombre_o_numero_factura || "").trim();
          const tipoEnvio = String(args?.tipo_envio || "auto")
            .trim()
            .toLowerCase();
          const enviarCorreo = args?.enviar_correo !== false;

          const targets: Array<{ empresaObj: any; facturaObj: any }> = [];

          if (todasPendientes || /^todas?\b/i.test(queryStr)) {
            const { data: factsPend } = await supabase
              .from("suscripcion_facturas")
              .select("*")
              .eq("estado", "pendiente")
              .order("created_at", { ascending: false });
            const seenEmp = new Set<number>();
            for (const f of factsPend || []) {
              if (seenEmp.has(Number(f.id_empresa))) continue;
              seenEmp.add(Number(f.id_empresa));
              const { data: empRow } = await supabase
                .from("empresa")
                .select("id, nombre, correo, id_fiscal, telefono_celular")
                .eq("id", f.id_empresa)
                .maybeSingle();
              if (empRow) targets.push({ empresaObj: empRow, facturaObj: f });
            }
          } else {
            if (!queryStr) {
              return {
                ok: false,
                error: "FALTA_DESTINATARIO",
                mensaje:
                  "Indica el nombre de la empresa, número de factura o especifica todas_pendientes=true.",
              };
            }
            const found = await findEmpresaAndFacturaByQuery(
              supabase,
              queryStr,
            );
            if (!found.empresaObj) {
              return {
                ok: false,
                error: "EMPRESA_NO_ENCONTRADA",
                mensaje: `No encontré ninguna empresa o factura que coincida con "${queryStr}".`,
              };
            }
            if (!found.facturaObj) {
              const { computed } = await computeLiveCompanyBilling(
                supabase,
                found.empresaObj,
                false,
              );
              const hoyCo = obtenerFechaColombia(new Date());
              const numFactura = `SC-${computed.periodoClave.replace("-", "")}-${found.empresaObj.id}`;
              let factCreada: any = {
                id: null,
                numero_factura: numFactura,
                id_empresa: found.empresaObj.id,
                plan: computed.planFacturado || "mensual",
                meses_cubiertos: computed.mesesCubiertos || 1,
                periodo_clave: computed.periodoClave,
                mes_facturado: computed.mesFacturado,
                periodo_inicio: computed.periodoInicio,
                periodo_fin: computed.periodoFin,
                fecha_emision: hoyCo.fechaStr,
                fecha_vencimiento: computed.fechaVencimiento,
                tarifa_mensual_cop: computed.tarifaMensualCalculada,
                descuento_pct: computed.descuentoPct,
                descuento_cop: computed.descuentoCop,
                total_cop: computed.totalAPagar,
                saldo_pendiente_cop: computed.totalAPagar,
                es_mes_gratis: computed.esMesGratis,
                estado: computed.esMesGratis ? "mes_gratis" : "pendiente",
                desglose_json: computed.desglose,
              };
              if (!dryRunNoDb) {
                const { data: ins } = await supabase
                  .from("suscripcion_facturas")
                  .insert({
                    numero_factura: factCreada.numero_factura,
                    id_empresa: factCreada.id_empresa,
                    tipo_factura: "ciclo_mensual",
                    plan: factCreada.plan,
                    meses_cubiertos: factCreada.meses_cubiertos,
                    periodo_clave: factCreada.periodo_clave,
                    mes_facturado: factCreada.mes_facturado,
                    periodo_inicio: factCreada.periodo_inicio,
                    periodo_fin: factCreada.periodo_fin,
                    fecha_emision: factCreada.fecha_emision,
                    fecha_vencimiento: factCreada.fecha_vencimiento,
                    tarifa_mensual_cop: factCreada.tarifa_mensual_cop,
                    descuento_pct: factCreada.descuento_pct,
                    descuento_cop: factCreada.descuento_cop,
                    total_cop: factCreada.total_cop,
                    saldo_pendiente_cop: factCreada.saldo_pendiente_cop,
                    es_mes_gratis: factCreada.es_mes_gratis,
                    estado: factCreada.estado,
                    desglose_json: factCreada.desglose_json,
                  })
                  .select("*")
                  .single();
                if (ins) factCreada = ins;
              }
              targets.push({
                empresaObj: found.empresaObj,
                facturaObj: factCreada,
              });
            } else {
              targets.push({
                empresaObj: found.empresaObj,
                facturaObj: found.facturaObj,
              });
            }
          }

          if (targets.length === 0) {
            return {
              ok: true,
              enviadas: 0,
              resultados: [],
              mensaje: "No hay facturas pendientes por enviar en este momento.",
            };
          }

          const resultados: any[] = [];
          for (const { empresaObj, facturaObj } of targets) {
            const isPaid = facturaObj.estado === "pagada";

            if (tipoEnvio === "pagada" && !isPaid) {
              resultados.push({
                empresa: empresaObj.nombre,
                numeroFactura: facturaObj.numero_factura,
                ok: false,
                whatsappEnviado: false,
                error: "FACTURA_AUN_PENDIENTE",
                instruccion:
                  "La factura sigue en estado pendiente. Si deseas marcarla como PAGADA y enviarla con sello PAGADO, usa registrar_pago_y_enviar_factura_pagada_admin.",
              });
              continue;
            }

            if (isPaid && (tipoEnvio === "auto" || tipoEnvio === "pagada")) {
              const paidSend = await finalizeInvoicePayment({
                factura: facturaObj,
                empresaObj,
                telefonoDestino: "",
                metodoPago: facturaObj.metodo_pago_confirmado || "CONFIRMADO",
                referenciaPago:
                  facturaObj.referencia_pago_confirmada ||
                  facturaObj.numero_factura,
                aprobadoPor: "johan_calderon",
                enviarAlCliente: true,
                soloReenviarSiYaPagada: true,
              });
              resultados.push({
                empresa: empresaObj.nombre,
                numeroFactura: facturaObj.numero_factura,
                tipoEnviado: "factura_pagada_con_sello",
                totalCop: Number(facturaObj.total_cop),
                telefonoCliente: paidSend.telefonoDestino
                  ? `+${paidSend.telefonoDestino}`
                  : "No registrado",
                whatsappEnviado: paidSend.whatsappEnviado,
                whatsappIdMessage: paidSend.whatsappIdMessage,
                whatsappError: paidSend.whatsappError,
                correoEnviado: paidSend.correoEnviado,
                fileName: paidSend.fileNamePagado,
              });
              continue;
            }

            const telDestino = await resolveEmpresaPhone(supabase, empresaObj);
            const mesFacturado =
              facturaObj.mes_facturado ||
              facturaObj.desglose_json?.mesFacturadoNombre ||
              "Período mensual";
            const tipoEventoMsg =
              tipoEnvio === "alerta_suspension"
                ? "corte_servicio_dia_2"
                : tipoEnvio === "recordatorio"
                  ? "recordatorio_dia_25"
                  : "emitir_y_enviar_dia_20";

            const pdfBytes = await buildFacturaSoftCreatePdf({
              numeroFactura: facturaObj.numero_factura,
              empresaNombre: empresaObj.nombre,
              empresaCorreo: empresaObj.correo || "",
              empresaIdFiscal: empresaObj.id_fiscal || "Consumidor Final",
              fechaCreacionStr: formatDateOnly(facturaObj.fecha_emision),
              diasAntiguedad: 30,
              esMesGratis: Boolean(facturaObj.es_mes_gratis),
              planKey: facturaObj.plan || "mensual",
              mesFacturado,
              periodoInicio: facturaObj.periodo_inicio,
              periodoFin: facturaObj.periodo_fin,
              fechaEmision: formatDateOnly(facturaObj.fecha_emision),
              fechaVencimiento: facturaObj.fecha_vencimiento,
              tarifaMensualCop: Number(facturaObj.tarifa_mensual_cop),
              descuentoPct: Number(facturaObj.descuento_pct || 0),
              descuentoCop: Number(facturaObj.descuento_cop || 0),
              totalCop: Number(
                facturaObj.saldo_pendiente_cop ?? facturaObj.total_cop,
              ),
              desglose: facturaObj.desglose_json || {},
              pagado: false,
              nequiDestino: greenCfg.nequiDestino,
            });

            const safeNom = sanitizePdfText(empresaObj.nombre)
              .replace(/[^a-zA-Z0-9_-]/g, "_")
              .replace(/_+/g, "_");
            const fileName = `Factura_${facturaObj.numero_factura}_${safeNom}.pdf`;
            const storagePath = `facturas/${facturaObj.periodo_clave}/${fileName}`;

            const captionPend = construirMensajeWhatsappFacturacion({
              emp: {
                nombre: empresaObj.nombre,
                mesFacturado,
                periodoInicio: facturaObj.periodo_inicio,
                periodoFin: facturaObj.periodo_fin,
                planFacturado: facturaObj.plan || "mensual",
                tarifaMensualCalculada: Number(facturaObj.tarifa_mensual_cop),
                descuentoPct: Number(facturaObj.descuento_pct || 0),
                descuentoCop: Number(facturaObj.descuento_cop || 0),
                totalAPagar: Number(
                  facturaObj.saldo_pendiente_cop ?? facturaObj.total_cop,
                ),
                esMesGratis: Boolean(facturaObj.es_mes_gratis),
                desglose: facturaObj.desglose_json || {},
                indiceConsumoPct: facturaObj.desglose_json?.indicePct ?? 0,
                nivelFlujo:
                  facturaObj.desglose_json?.nivelFlujo || "Flujo comercial",
                ventasCount: facturaObj.desglose_json?.metricas?.ventasMes ?? 0,
                cierresCount:
                  facturaObj.desglose_json?.metricas?.cierresMes ?? 0,
                sucursalesCount:
                  facturaObj.desglose_json?.metricas?.sucursalesTotal ?? 1,
                cajasCount: facturaObj.desglose_json?.metricas?.cajasTotal ?? 1,
                almacenesCount:
                  facturaObj.desglose_json?.metricas?.almacenesTotal ?? 1,
                usuariosCount:
                  facturaObj.desglose_json?.metricas?.usuariosTotal ?? 1,
              },
              numeroFactura: facturaObj.numero_factura,
              tipoEvento: tipoEventoMsg,
              nequiDestino: greenCfg.nequiDestino,
            });

            const waRes = await sendPdfToWhatsAppWithFallback({
              toPhone: telDestino,
              pdfBytes,
              fileName,
              storagePath,
              caption: captionPend,
            });

            if (waRes.ok) {
              await logOutboundToClientChat({
                empresaId: empresaObj.id,
                toPhone: telDestino,
                contactName: empresaObj.nombre,
                content: `[PDF Factura ${facturaObj.numero_factura}]\n${captionPend}`,
                idMessage: waRes.idMessage,
                metadata: {
                  tipo: "factura_pendiente",
                  numero_factura: facturaObj.numero_factura,
                  enviado_por: "johan_calderon_admin",
                  via: waRes.via,
                },
              });
            }

            let correoEnviado = false;
            if (enviarCorreo) {
              const logoPublicUrl = getSoftCreateLogoPublicUrl(supabase);
              const mailRes = await sendEmailCopyWithPdf({
                resendKey,
                toEmail: empresaObj.correo || "",
                subject: `Factura ${mesFacturado} SoftCreate POS (${formatCOP(facturaObj.saldo_pendiente_cop ?? facturaObj.total_cop)} COP) | ${empresaObj.nombre}`,
                html: buildFacturaEmailHtml({
                  emp: {
                    nombre: empresaObj.nombre,
                    mesFacturado,
                    fechaCreacionStr: formatDateOnly(facturaObj.fecha_emision),
                    planFacturado: facturaObj.plan || "mensual",
                    tarifaMensualCalculada: Number(
                      facturaObj.tarifa_mensual_cop,
                    ),
                    descuentoPct: Number(facturaObj.descuento_pct || 0),
                    descuentoCop: Number(facturaObj.descuento_cop || 0),
                    totalAPagar: Number(
                      facturaObj.saldo_pendiente_cop ?? facturaObj.total_cop,
                    ),
                    esMesGratis: Boolean(facturaObj.es_mes_gratis),
                    nivelFlujo:
                      facturaObj.desglose_json?.nivelFlujo || "Flujo Comercial",
                    desglose: facturaObj.desglose_json || {},
                  },
                  numeroFactura: facturaObj.numero_factura,
                  tipoEvento: tipoEventoMsg,
                  logoPublicUrl,
                  nequiDestino: greenCfg.nequiDestino,
                  veronicaPhone: greenCfg.agentPhone,
                }),
                fileName,
                pdfBytes,
                skipRealSend: skipRealExternalSideEffects,
              });
              correoEnviado = Boolean(mailRes.sent);
            }

            resultados.push({
              empresa: empresaObj.nombre,
              numeroFactura: facturaObj.numero_factura,
              tipoEnviado: "factura_pendiente",
              totalCop: Number(
                facturaObj.saldo_pendiente_cop ?? facturaObj.total_cop,
              ),
              telefonoCliente: telDestino ? `+${telDestino}` : "No registrado",
              whatsappEnviado: waRes.ok,
              whatsappIdMessage: waRes.idMessage,
              whatsappError: waRes.error,
              correoEnviado,
              fileName,
            });
          }

          const totalWaOk = resultados.filter((r) => r.whatsappEnviado).length;
          return {
            ok: totalWaOk > 0,
            totalProcesadas: resultados.length,
            whatsappEnviadosCount: totalWaOk,
            resultados,
          };
        },

        async crearYPublicarEstadoWhatsappAdmin(args: any = {}) {
          const co = obtenerFechaColombia(new Date());
          const limite = Math.min(
            MAX_ESTADOS_POR_MES,
            Number(dbCfg.estados_limite_mensual || MAX_ESTADOS_POR_MES),
          );
          const publicarAhora = args?.publicar_ahora !== false;

          const [
            { data: bancoRows },
            { data: historialMes },
            { data: testimonios },
          ] = await Promise.all([
            supabase
              .from("whatsapp_estados_banco")
              .select("id, titulo, producto, categoria")
              .order("id"),
            supabase
              .from("whatsapp_estados_historial")
              .select("id, contenido_enviado, estado_envio, publicado_at")
              .eq("mes_clave", co.mesClave)
              .order("publicado_at", { ascending: false }),
            supabase
              .from("softcreate_recomendaciones")
              .select("nombre_empresa, sistema, mensaje")
              .eq("es_testimonio_positivo", true)
              .order("created_at", { ascending: false })
              .limit(4),
          ]);

          const enviadosMes = (historialMes || []).filter(
            (h: any) => h.estado_envio === "enviado",
          );
          if (publicarAhora && enviadosMes.length >= limite) {
            return {
              ok: false,
              publicado: false,
              error: "LIMITE_MENSUAL_ALCANZADO",
              publicadosMes: enviadosMes.length,
              limiteMensual: limite,
              mensaje: `Ya se alcanzó el límite mensual de ${limite} estados en ${co.mesClave}.`,
            };
          }

          const existingTitles = (bancoRows || []).map((b: any) => b.titulo);
          let statusData: any;
          let creadoPorIa = false;

          if (
            args?.texto_exacto &&
            String(args.texto_exacto).trim().length >= 10
          ) {
            statusData = sanitizeStatusPayload(
              {
                titulo:
                  args?.tema ||
                  `${args?.producto || "SoftCreate"} - Estado Johan`,
                producto: args?.producto || "SoftCreate POS",
                categoria: args?.categoria || "promocional_texto",
                texto: args.texto_exacto,
                color_fondo: args?.color_fondo || "#111827",
                fuente: "SANS_SERIF",
              },
              {},
              existingTitles,
            );
          } else {
            creadoPorIa = true;
            statusData = await generateAiWhatsAppStatus({
              aiRouter,
              producto: args?.producto || "",
              categoria: args?.categoria || "",
              tema: args?.tema || "",
              instrucciones: args?.color_fondo
                ? `Usa color de fondo ${args.color_fondo}.`
                : "",
              titulosExistentes: existingTitles,
              textosRecientes: (historialMes || []).map(
                (h: any) => h.contenido_enviado,
              ),
              testimoniosReales: testimonios || [],
            });
            if (args?.color_fondo) {
              statusData = sanitizeStatusPayload(
                { ...statusData, color_fondo: args.color_fondo },
                statusData,
                existingTitles,
              );
            }
          }

          let savedId: number | null = null;
          if (!dryRunNoDb) {
            const { data: inserted, error: insErr } = await supabase
              .from("whatsapp_estados_banco")
              .insert({
                titulo: statusData.titulo,
                producto: statusData.producto,
                categoria: statusData.categoria,
                texto: statusData.texto,
                color_fondo: statusData.color_fondo,
                fuente: statusData.fuente,
                prioridad: 2,
                activo: true,
              })
              .select("id")
              .single();
            if (insErr) {
              return { ok: false, publicado: false, error: insErr.message };
            }
            savedId = inserted?.id || null;
          }

          if (!publicarAhora) {
            return {
              ok: true,
              guardadoEnBanco: true,
              publicado: false,
              creadoPorIa,
              idEstado: savedId,
              estado: statusData,
              publicadosMes: enviadosMes.length,
              limiteMensual: limite,
            };
          }

          const sendRes = await greenClient.sendTextStatus({
            message: statusData.texto,
            backgroundColor: statusData.color_fondo,
            font: statusData.fuente,
          });

          if (!dryRunNoDb) {
            await supabase.from("whatsapp_estados_historial").insert({
              id_estado_banco: savedId,
              mes_clave: co.mesClave,
              categoria: statusData.categoria,
              producto: statusData.producto,
              contenido_enviado: statusData.texto,
              greenapi_id_message: sendRes.idMessage || null,
              simulado: false,
              estado_envio: sendRes.ok ? "enviado" : "error",
              detalle_error: sendRes.ok ? null : sendRes.error,
            });
            if (sendRes.ok && savedId) {
              await supabase
                .from("whatsapp_estados_banco")
                .update({
                  veces_publicado: 1,
                  ultimo_publicado_en: new Date().toISOString(),
                })
                .eq("id", savedId);
            }
          }

          return {
            ok: sendRes.ok,
            publicado: sendRes.ok,
            guardadoEnBanco: !dryRunNoDb,
            creadoPorIa,
            idEstado: savedId,
            greenApiIdMessage: sendRes.idMessage || null,
            greenApiError: sendRes.error || null,
            estado: statusData,
            publicadosMes: sendRes.ok
              ? enviadosMes.length + 1
              : enviadosMes.length,
            limiteMensual: limite,
          };
        },

        async publicarEstadoExistenteWhatsappAdmin(args: any = {}) {
          const co = obtenerFechaColombia(new Date());
          const limite = Math.min(
            MAX_ESTADOS_POR_MES,
            Number(dbCfg.estados_limite_mensual || MAX_ESTADOS_POR_MES),
          );

          const [{ data: banco }, { data: historialMes }] = await Promise.all([
            supabase
              .from("whatsapp_estados_banco")
              .select("*")
              .eq("activo", true)
              .order("id"),
            supabase
              .from("whatsapp_estados_historial")
              .select("*")
              .eq("mes_clave", co.mesClave)
              .order("publicado_at", { ascending: false }),
          ]);

          const bancoNormalizado = (banco || []).map((item: any) => {
            if (
              (item.categoria === "imagen" || item.categoria === "video") &&
              !item.media_public_url &&
              item.media_storage_path
            ) {
              const { data: pub } = supabase.storage
                .from("estados-whatsapp")
                .getPublicUrl(item.media_storage_path);
              return { ...item, media_public_url: pub?.publicUrl || "" };
            }
            return item;
          });

          const decision = selectNextWhatsAppStatus({
            banco: bancoNormalizado,
            historialMes: historialMes || [],
            limiteMensual: limite,
            ahora: new Date(),
          });

          if (!decision.canPublish || !decision.selected) {
            return {
              ok: false,
              publicado: false,
              error: decision.reason || "NO_DISPONIBLE",
              publicadosMes: decision.publicadosMes,
              limiteMensual: decision.limiteMensual,
            };
          }

          let item = decision.selected;
          if (args?.id_estado_opcional) {
            const found = bancoNormalizado.find(
              (b: any) => Number(b.id) === Number(args.id_estado_opcional),
            );
            if (found) item = found;
          }

          let sendRes: any;
          if (item.categoria === "imagen" || item.categoria === "video") {
            const fileName =
              item.media_filename ||
              item.media_storage_path?.split("/").pop() ||
              (item.categoria === "video"
                ? "estado_softcreate.mp4"
                : "estado_softcreate.jpg");
            sendRes = await greenClient.sendMediaStatus({
              urlFile: item.media_public_url,
              fileName,
              caption: item.texto || "",
            });
          } else {
            sendRes = await greenClient.sendTextStatus({
              message: item.texto,
              backgroundColor: item.color_fondo || "#111827",
              font: item.fuente || "SANS_SERIF",
            });
          }

          if (!dryRunNoDb) {
            await supabase.from("whatsapp_estados_historial").insert({
              id_estado_banco: item.id,
              mes_clave: co.mesClave,
              categoria: item.categoria,
              producto: item.producto,
              contenido_enviado: item.texto || item.titulo,
              media_url: item.media_public_url || null,
              greenapi_id_message: sendRes.idMessage || null,
              simulado: false,
              estado_envio: sendRes.ok ? "enviado" : "error",
              detalle_error: sendRes.ok ? null : sendRes.error,
            });
            if (sendRes.ok) {
              await supabase
                .from("whatsapp_estados_banco")
                .update({
                  veces_publicado: Number(item.veces_publicado || 0) + 1,
                  ultimo_publicado_en: new Date().toISOString(),
                })
                .eq("id", item.id);
            }
          }

          return {
            ok: sendRes.ok,
            publicado: sendRes.ok,
            greenApiIdMessage: sendRes.idMessage || null,
            greenApiError: sendRes.error || null,
            estado: {
              id: item.id,
              titulo: item.titulo,
              producto: item.producto,
              categoria: item.categoria,
              texto: item.texto,
            },
            publicadosMes: sendRes.ok
              ? decision.publicadosMes + 1
              : decision.publicadosMes,
            limiteMensual: limite,
          };
        },

        async publicarOGuardarMediaEstadoAdmin(args: any = {}) {
          if (!inbound.isImageOrPdf && !inbound.isVideo) {
            return {
              ok: false,
              publicado: false,
              error: "SIN_MULTIMEDIA_ADJUNTO",
              mensaje:
                "No hay una imagen o video adjunto en este mensaje para subir como estado.",
            };
          }

          const co = obtenerFechaColombia(new Date());
          const limite = Math.min(
            MAX_ESTADOS_POR_MES,
            Number(dbCfg.estados_limite_mensual || MAX_ESTADOS_POR_MES),
          );
          const publicarAhora = args?.publicar_ahora !== false;

          const { count: enviadosMes } = await supabase
            .from("whatsapp_estados_historial")
            .select("*", { count: "exact", head: true })
            .eq("mes_clave", co.mesClave)
            .eq("estado_envio", "enviado");

          if (publicarAhora && (enviadosMes || 0) >= limite) {
            return {
              ok: false,
              publicado: false,
              error: "LIMITE_MENSUAL_ALCANZADO",
              publicadosMes: enviadosMes || 0,
              limiteMensual: limite,
            };
          }

          const mediaMeta = normalizeStatusMediaMime(
            inbound.mimeType,
            inbound.fileName,
            Boolean(inbound.isVideo),
          );
          const producto = normalizeProductName(
            args?.producto || "SoftCreate POS",
          );
          const cleanTitle = sanitizePdfText(
            args?.titulo || `Estado ${producto} ${Date.now()}`,
          ).slice(0, 70);
          const safeFileName = `${Date.now()}_${cleanTitle.replace(/[^a-zA-Z0-9_-]/g, "_")}.${mediaMeta.ext}`;
          const storagePath = `${mediaMeta.categoria}s/${safeFileName}`;

          let publicUrl = inbound.downloadUrl || "";

          if (!dryRunNoDb) {
            let dlUrl = inbound.downloadUrl;
            if (!dlUrl && inbound.idMessage) {
              const dlRes = await greenClient.downloadFile({
                chatId: inbound.chatId,
                idMessage: inbound.idMessage,
              });
              if (dlRes.ok) dlUrl = dlRes.downloadUrl;
            }
            if (!dlUrl) {
              return {
                ok: false,
                publicado: false,
                error: "NO_SE_PUDO_DESCARGAR_ARCHIVO_DE_WHATSAPP",
              };
            }
            const mediaRes = await fetch(dlUrl);
            if (!mediaRes.ok) {
              return {
                ok: false,
                publicado: false,
                error: `ERROR_DESCARGA_MEDIA_HTTP_${mediaRes.status}`,
              };
            }
            const mediaBytes = new Uint8Array(await mediaRes.arrayBuffer());
            const { error: upErr } = await supabase.storage
              .from("estados-whatsapp")
              .upload(storagePath, mediaBytes, {
                contentType: mediaMeta.mime,
                upsert: true,
              });
            if (upErr) {
              return {
                ok: false,
                publicado: false,
                error: `STORAGE_UPLOAD_ERROR: ${upErr.message}`,
              };
            }
            const { data: pub } = supabase.storage
              .from("estados-whatsapp")
              .getPublicUrl(storagePath);
            publicUrl = pub?.publicUrl || dlUrl;
          } else if (!publicUrl) {
            publicUrl = `https://mock.local/estados-whatsapp/${storagePath}`;
          }

          const captionClean = String(args?.caption || "").trim();
          let savedId: number | null = null;
          if (!dryRunNoDb) {
            const uniqueTitulo = `${cleanTitle} (${Date.now().toString().slice(-4)})`;
            const { data: ins, error: insErr } = await supabase
              .from("whatsapp_estados_banco")
              .insert({
                titulo: uniqueTitulo,
                producto,
                categoria: mediaMeta.categoria,
                texto: captionClean || null,
                media_storage_path: storagePath,
                media_public_url: publicUrl,
                media_filename: safeFileName,
                prioridad: 2,
                activo: true,
              })
              .select("id")
              .single();
            if (insErr) {
              return { ok: false, publicado: false, error: insErr.message };
            }
            savedId = ins?.id || null;
          }

          if (!publicarAhora) {
            return {
              ok: true,
              guardadoEnBanco: true,
              publicado: false,
              idEstado: savedId,
              categoria: mediaMeta.categoria,
              producto,
              publicUrl,
              caption: captionClean,
            };
          }

          const sendRes = await greenClient.sendMediaStatus({
            urlFile: publicUrl,
            fileName: safeFileName,
            caption: captionClean,
          });

          if (!dryRunNoDb) {
            await supabase.from("whatsapp_estados_historial").insert({
              id_estado_banco: savedId,
              mes_clave: co.mesClave,
              categoria: mediaMeta.categoria,
              producto,
              contenido_enviado: captionClean || cleanTitle,
              media_url: publicUrl,
              greenapi_id_message: sendRes.idMessage || null,
              simulado: false,
              estado_envio: sendRes.ok ? "enviado" : "error",
              detalle_error: sendRes.ok ? null : sendRes.error,
            });
            if (sendRes.ok && savedId) {
              await supabase
                .from("whatsapp_estados_banco")
                .update({
                  veces_publicado: 1,
                  ultimo_publicado_en: new Date().toISOString(),
                })
                .eq("id", savedId);
            }
          }

          return {
            ok: sendRes.ok,
            publicado: sendRes.ok,
            guardadoEnBanco: !dryRunNoDb,
            idEstado: savedId,
            categoria: mediaMeta.categoria,
            producto,
            caption: captionClean,
            greenApiIdMessage: sendRes.idMessage || null,
            greenApiError: sendRes.error || null,
            publicadosMes: sendRes.ok
              ? (enviadosMes || 0) + 1
              : enviadosMes || 0,
            limiteMensual: limite,
          };
        },

        async configurarEstadosWhatsappAdmin(args: any = {}) {
          const patch: Record<string, any> = {
            updated_at: new Date().toISOString(),
          };
          if (typeof args?.estados_activos === "boolean") {
            patch.estados_activos = args.estados_activos;
          }
          if (args?.limite_mensual !== undefined) {
            const lim = Math.max(
              1,
              Math.min(100, Math.round(Number(args.limite_mensual) || 100)),
            );
            patch.estados_limite_mensual = lim;
          }
          if (!dryRunNoDb) {
            await supabase
              .from("softcreate_agent_config")
              .update(patch)
              .eq("id", 1);
          }
          return {
            ok: true,
            actualizado: patch,
          };
        },

        async gestionarProrrogaSuscripcionAdmin(args: any = {}) {
          if (!isEngineer) {
            return {
              ok: false,
              error: "SOLO_ADMIN_JOHAN",
              mensaje: "Acción exclusiva para Johan Calderón.",
            };
          }

          const nombreEmpresa = String(args?.nombre_empresa || "").trim();
          const accionRaw = String(args?.accion || "otorgar")
            .trim()
            .toLowerCase();
          const accion = accionRaw === "quitar" ? "quitar" : "otorgar";

          if (!nombreEmpresa) {
            return {
              ok: false,
              error: "FALTA_EMPRESA",
              mensaje:
                "Indica el nombre o ID de la empresa para gestionar el plazo.",
            };
          }

          const { empresaObj } = await findEmpresaAndFacturaByQuery(
            supabase,
            nombreEmpresa,
          );
          if (!empresaObj) {
            return {
              ok: false,
              error: "EMPRESA_NO_ENCONTRADA",
              mensaje: `No encontré ninguna empresa que coincida con "${nombreEmpresa}".`,
            };
          }

          const hoyCo = obtenerFechaColombia(new Date());
          const pad2 = (n: number) => String(n).padStart(2, "0");

          if (accion === "quitar") {
            if (!dryRunNoDb) {
              const { error: updErr } = await supabase
                .from("empresa_suscripciones")
                .update({
                  prorroga_hasta: null,
                  updated_at: new Date().toISOString(),
                })
                .eq("id_empresa", empresaObj.id);
              if (updErr) {
                return {
                  ok: false,
                  error: updErr.message,
                  mensaje: `⚠️ Johan, no pude quitar la prórroga de *${empresaObj.nombre}* en BD (${updErr.message}).`,
                };
              }
            }
            const resumenQuitar = `✅ Listo Johan, le quité la prórroga a *${empresaObj.nombre}*. Si tiene factura vencida (día 2 o posterior), su POS volverá a bloquearse automáticamente en vivo 🔒`;
            return {
              ok: true,
              accion: "quitar",
              idEmpresa: empresaObj.id,
              empresa: empresaObj.nombre,
              prorrogaHasta: null,
              resumenTexto: resumenQuitar,
              direct_reply: resumenQuitar,
            };
          }

          let fechaDestino = "";
          const rawFecha = String(args?.fecha_hasta || "").trim();
          const diasPlazo = Number(args?.dias_plazo || 0);

          if (/^\d{4}-\d{2}-\d{2}$/.test(rawFecha)) {
            fechaDestino = rawFecha;
            const explicitYearInMsg = /\b20\d{2}\b/.test(
              String(inbound.textBody || ""),
            );
            if (!explicitYearInMsg && fechaDestino < hoyCo.fechaStr) {
              const mmDd = fechaDestino.slice(5);
              let candidato = `${hoyCo.year}-${mmDd}`;
              if (candidato < hoyCo.fechaStr) {
                candidato = `${hoyCo.year + 1}-${mmDd}`;
              }
              fechaDestino = candidato;
            }
          } else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(rawFecha)) {
            const [dd, mm, yyyy] = rawFecha.split("/");
            fechaDestino = `${yyyy}-${pad2(Number(mm))}-${pad2(Number(dd))}`;
            const explicitYearInMsg = /\b20\d{2}\b/.test(
              String(inbound.textBody || ""),
            );
            if (!explicitYearInMsg && fechaDestino < hoyCo.fechaStr) {
              let candidato = `${hoyCo.year}-${pad2(Number(mm))}-${pad2(Number(dd))}`;
              if (candidato < hoyCo.fechaStr) {
                candidato = `${hoyCo.year + 1}-${pad2(Number(mm))}-${pad2(Number(dd))}`;
              }
              fechaDestino = candidato;
            }
          } else if (rawFecha) {
            const mesesMap: Record<string, number> = {
              enero: 1,
              febrero: 2,
              marzo: 3,
              abril: 4,
              mayo: 5,
              junio: 6,
              julio: 7,
              agosto: 8,
              septiembre: 9,
              setiembre: 9,
              octubre: 10,
              noviembre: 11,
              diciembre: 12,
            };
            const normF = normalizeSearchText(rawFecha);
            const m = normF.match(
              /^(\d{1,2})\s+de\s+([a-z]+)(?:\s+(?:de\s+)?(20\d{2}))?$/,
            );
            if (m && mesesMap[m[2]]) {
              const dia = Number(m[1]);
              const mes = mesesMap[m[2]];
              let anio = m[3] ? Number(m[3]) : hoyCo.year;
              let candidato = `${anio}-${pad2(mes)}-${pad2(dia)}`;
              if (!m[3] && candidato < hoyCo.fechaStr) {
                anio += 1;
                candidato = `${anio}-${pad2(mes)}-${pad2(dia)}`;
              }
              fechaDestino = candidato;
            }
          }

          if (!fechaDestino && diasPlazo > 0) {
            const baseDate = new Date(`${hoyCo.fechaStr}T12:00:00-05:00`);
            baseDate.setUTCDate(baseDate.getUTCDate() + Math.round(diasPlazo));
            const targetCo = obtenerFechaColombia(baseDate);
            fechaDestino = targetCo.fechaStr;
          }

          if (!fechaDestino || fechaDestino < hoyCo.fechaStr) {
            return {
              ok: false,
              error: "FECHA_PRORROGA_INVALIDA",
              mensaje:
                "Indica una fecha válida igual o posterior a hoy (o cuántos días de plazo quieres dar).",
            };
          }

          if (!dryRunNoDb) {
            const { data: existingSusc } = await supabase
              .from("empresa_suscripciones")
              .select("id")
              .eq("id_empresa", empresaObj.id)
              .maybeSingle();

            if (existingSusc?.id) {
              const { error: updErr } = await supabase
                .from("empresa_suscripciones")
                .update({
                  prorroga_hasta: fechaDestino,
                  updated_at: new Date().toISOString(),
                })
                .eq("id_empresa", empresaObj.id);
              if (updErr) {
                return {
                  ok: false,
                  error: updErr.message,
                  mensaje: `⚠️ Johan, no pude guardar la prórroga de *${empresaObj.nombre}* en BD (${updErr.message}).`,
                };
              }
            } else {
              const { error: insErr } = await supabase
                .from("empresa_suscripciones")
                .insert({
                  id_empresa: empresaObj.id,
                  plan_actual: "mensual",
                  estado: "pendiente_pago",
                  prorroga_hasta: fechaDestino,
                  updated_at: new Date().toISOString(),
                });
              if (insErr) {
                return {
                  ok: false,
                  error: insErr.message,
                  mensaje: `⚠️ Johan, no pude crear la prórroga de *${empresaObj.nombre}* en BD (${insErr.message}).`,
                };
              }
            }
          }

          const resumenOtorgar = `✅ Listo Johan, le asigné prórroga a *${empresaObj.nombre}* hasta el *${formatDateOnly(fechaDestino)}*. Su POS se desbloquea automáticamente en vivo sin marcar la factura como pagada, y si al vencer esa fecha sigue pendiente volverá a bloquearse ⚡`;
          return {
            ok: true,
            accion: "otorgar",
            idEmpresa: empresaObj.id,
            empresa: empresaObj.nombre,
            prorrogaHasta: fechaDestino,
            desbloqueoInmediato: true,
            resumenTexto: resumenOtorgar,
            direct_reply: resumenOtorgar,
          };
        },

        async estudiarActualizacionesAdmin(args: any = {}) {
          const rawCambios = String(
            args?.cambios_reportados_por_johan || "",
          ).trim();
          const tituloOpcional = String(args?.titulo_opcional || "").trim();

          if (isSubstantiveChangeReport(rawCambios, inbound.textBody)) {
            const estructurado = await estructurarCambiosReportadosPorJohan(
              rawCambios,
              tituloOpcional,
            );
            articulosEstudiadosEnTurno = [
              ...articulosEstudiadosEnTurno,
              ...estructurado.articulos,
            ];

            if (!dryRunNoDb && estructurado.articulos.length > 0) {
              const kbPayload = estructurado.articulos.map((a: any) => ({
                slug: a.slug,
                sistema: a.sistema,
                modulo: a.modulo,
                ruta_app: a.ruta_app || "",
                titulo: a.titulo,
                resumen: a.resumen || a.titulo,
                keywords: Array.isArray(a.keywords) ? a.keywords : [],
                prerrequisitos: a.prerrequisitos || "",
                preguntas_diagnosticas: a.preguntas_diagnosticas || "",
                pasos_detallados: a.pasos_detallados,
                campos_formulario: Array.isArray(a.campos_formulario)
                  ? a.campos_formulario
                  : [],
                trampas_y_errores: a.trampas_y_errores || "",
                preguntas_frecuentes: a.preguntas_frecuentes || "",
                prioridad: Number(a.prioridad || 9),
                activo: true,
                updated_at: new Date().toISOString(),
              }));
              await supabase
                .from("veronica_conocimiento_sistema")
                .upsert(kbPayload, { onConflict: "slug" });
            }

            let actualizacionGuardada: any = {
              id: Date.now(),
              titulo: estructurado.titulo,
              sistemas_afectados: estructurado.sistemasAfectados,
              cambios: estructurado.cambios,
              estado: "estudiada",
              origen: "whatsapp_johan",
              estudiada_at: new Date().toISOString(),
            };

            if (!dryRunNoDb) {
              const { data: insAct, error: insErr } = await supabase
                .from("veronica_actualizaciones")
                .insert({
                  titulo: estructurado.titulo,
                  sistemas_afectados: estructurado.sistemasAfectados,
                  cambios: estructurado.cambios,
                  estado: "estudiada",
                  origen: "whatsapp_johan",
                  estudiada_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
                .select("*")
                .single();
              if (insErr) {
                return {
                  ok: false,
                  hayNovedades: false,
                  clientesNotificados: 0,
                  error: insErr.message,
                };
              }
              if (insAct) actualizacionGuardada = insAct;
            }

            ultimaActualizacionEstudiadaEnTurno = actualizacionGuardada;
            const conteo = await obtenerConteoConocimientoActivo();
            const johanYaOrdenoAvisar =
              hasExplicitUpdateNotifyOrder(inbound.textBody) ||
              hasContextualUpdateNotifyConfirmation(
                inbound.textBody,
                recentMessages,
              );

            return {
              ok: true,
              hayNovedades: true,
              origen: "whatsapp_johan",
              guardadoEnBd: !dryRunNoDb,
              clientesNotificados: 0,
              articulosActualizados: estructurado.articulos.map((a: any) => ({
                slug: a.slug,
                sistema: a.sistema,
                titulo: a.titulo,
              })),
              actualizacion: {
                id: actualizacionGuardada.id,
                titulo: actualizacionGuardada.titulo,
                sistemas_afectados: actualizacionGuardada.sistemas_afectados,
                total_cambios: Array.isArray(actualizacionGuardada.cambios)
                  ? actualizacionGuardada.cambios.length
                  : 0,
                cambios: actualizacionGuardada.cambios,
                estado: "estudiada",
              },
              conteoConocimiento: conteo,
              ...(johanYaOrdenoAvisar
                ? {
                    siguiente_accion_obligatoria:
                      "Johan YA ordenó avisar a los clientes/dueños en este mismo mensaje. Llama INMEDIATAMENTE ahora mismo a notificar_actualizaciones_duenos_admin con confirmacion_envio_a_duenos: true para despachar ESTA actualización recién estudiada sin pedir doble confirmación.",
                  }
                : {
                    resumenTexto: [
                      `✅ Listo Johan, estudié y guardé esta actualización (*${actualizacionGuardada.titulo}*) 🧠🚀`,
                      `• Cambios estudiados: ${actualizacionGuardada.cambios.length} (${actualizacionGuardada.sistemas_afectados.join(" + ")})`,
                      `• Base de conocimiento activa: *${conteo.total} módulos* (*${conteo.softbook}* SoftBook · *${conteo.pos}* SoftCreate POS · *${conteo.general}* General).`,
                      "• 0 mensajes enviados a clientes todavía. Cuando me digas, les aviso a los dueños.",
                    ].join("\n"),
                  }),
            };
          }

          let actualizacionPendiente: any = null;
          const forceEmptyMock =
            isSimulatedRequest &&
            dryRunNoDb &&
            Boolean(payload?.mock_sin_actualizaciones_pendientes);
          const overrideMock =
            isSimulatedRequest &&
            dryRunNoDb &&
            payload?.mock_actualizacion_override
              ? payload.mock_actualizacion_override
              : null;

          if (overrideMock) {
            actualizacionPendiente = overrideMock;
          } else if (!forceEmptyMock) {
            const { data: rowPend } = await supabase
              .from("veronica_actualizaciones")
              .select("*")
              .in("estado", ["pendiente_estudiar", "estudiada"])
              .order("created_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(1)
              .maybeSingle();
            actualizacionPendiente = rowPend || null;
          }

          const conteo = await obtenerConteoConocimientoActivo();

          if (!actualizacionPendiente) {
            const { data: ultimaNotif } = await supabase
              .from("veronica_actualizaciones")
              .select("id, titulo, notificada_at")
              .eq("estado", "notificada")
              .order("notificada_at", { ascending: false })
              .limit(1)
              .maybeSingle();

            return {
              ok: false,
              hayNovedades: false,
              clientesNotificados: 0,
              error: "SIN_ACTUALIZACIONES_PENDIENTES",
              conteoConocimiento: conteo,
              ultimaNotificada: ultimaNotif || null,
              instruccion:
                "NO inventes novedades ni recicles cambios ya notificados. Dile claramente a Johan que no ves actualizaciones nuevas pendientes en BD desde la última notificada, y pídele que te cuente por aquí qué cambió o que corra npm run veronica:sync -- --auto.",
              resumenTexto:
                "🔍 Johan, revisé la BD y no veo ninguna actualización nueva pendiente por estudiar ni notificar. Cuéntame por aquí qué cambiaste o corre `npm run veronica:sync -- --auto` para estudiarlo primero antes de avisar a los dueños 💜",
            };
          }

          if (!dryRunNoDb && actualizacionPendiente.id) {
            await supabase
              .from("veronica_actualizaciones")
              .update({
                estado: "estudiada",
                estudiada_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              })
              .eq("id", actualizacionPendiente.id);
          }

          actualizacionPendiente = {
            ...actualizacionPendiente,
            estado: "estudiada",
            estudiada_at: new Date().toISOString(),
          };
          ultimaActualizacionEstudiadaEnTurno = actualizacionPendiente;

          const listaCambios = Array.isArray(actualizacionPendiente.cambios)
            ? actualizacionPendiente.cambios
            : [];
          const resumenCambios = listaCambios
            .map(
              (c: any, idx: number) =>
                `${idx + 1}. [${c.sistema}] *${c.titulo}*`,
            )
            .join("\n");
          const johanYaOrdenoAvisar =
            hasExplicitUpdateNotifyOrder(inbound.textBody) ||
            hasContextualUpdateNotifyConfirmation(
              inbound.textBody,
              recentMessages,
            );

          return {
            ok: true,
            hayNovedades: true,
            origen: actualizacionPendiente.origen || "codigo_sync",
            clientesNotificados: 0,
            actualizacion: {
              id: actualizacionPendiente.id,
              titulo: actualizacionPendiente.titulo,
              sistemas_afectados: actualizacionPendiente.sistemas_afectados,
              total_cambios: listaCambios.length,
              cambios: listaCambios,
              estado: "estudiada",
            },
            conteoConocimiento: conteo,
            ...(johanYaOrdenoAvisar
              ? {
                  siguiente_accion_obligatoria:
                    "Johan YA dio la orden de avisarles a los dueños/clientes en este mismo mensaje. Llama AHORA MISMO a notificar_actualizaciones_duenos_admin con confirmacion_envio_a_duenos: true para despachar esta actualización.",
                }
              : {
                  resumenTexto: [
                    `✅ Listo Johan, ya estudié la actualización #${actualizacionPendiente.id}: *${actualizacionPendiente.titulo}* 🧠✨`,
                    `• Base de conocimiento activa en BD: *${conteo.total} módulos* (*${conteo.softbook}* SoftBook · *${conteo.pos}* SoftCreate POS · *${conteo.general}* General).`,
                    `• Cambios estudiados (${listaCambios.length}):`,
                    resumenCambios,
                    "",
                    "Quedo lista ⚡ (0 envíos a clientes todavía). Cuando me digas, les aviso a los dueños.",
                  ].join("\n"),
                }),
          };
        },

        async notificarActualizacionesDuenosAdmin(args: any = {}) {
          const soloVistaPrevia =
            Boolean(args?.solo_vista_previa) ||
            hasExplicitUpdatePreviewOrder(inbound.textBody) ||
            hasContextualUpdatePreviewConfirmation(
              inbound.textBody,
              recentMessages,
            );
          const explicitOrder = hasExplicitUpdateNotifyOrder(inbound.textBody);
          const contextualOrder = hasContextualUpdateNotifyConfirmation(
            inbound.textBody,
            recentMessages,
          );
          const explicitOrContextualOrder = explicitOrder || contextualOrder;

          if (!soloVistaPrevia && !explicitOrContextualOrder) {
            return {
              ok: false,
              blocked: true,
              totalEnviados: 0,
              error: "requiere_confirmacion_envio",
              instruccion:
                "No se envió ningún mensaje a ningún cliente porque Johan aún no ha confirmado el envío en este mensaje ni en el contexto reciente. Responde con tono normal y directo (PROHIBIDO mencionar códigos internos técnicos ni bromear con que te puso a prueba) aclarando que todavía no se envió nada y preguntando si desea que lo envíes.",
            };
          }

          if (
            !ultimaActualizacionEstudiadaEnTurno &&
            isSubstantiveChangeReport(
              args?.cambios_reportados_por_johan || "",
              inbound.textBody,
            )
          ) {
            const estudioPrev = await actions.estudiarActualizacionesAdmin({
              cambios_reportados_por_johan: args.cambios_reportados_por_johan,
            });
            if (!estudioPrev?.ok) {
              return estudioPrev;
            }
          }

          const forceEmptyMock =
            isSimulatedRequest &&
            dryRunNoDb &&
            Boolean(payload?.mock_sin_actualizaciones_pendientes);
          const overrideMock =
            isSimulatedRequest &&
            dryRunNoDb &&
            payload?.mock_actualizacion_override
              ? payload.mock_actualizacion_override
              : null;

          let actualizacion: any = ultimaActualizacionEstudiadaEnTurno || null;

          if (!actualizacion && overrideMock) {
            actualizacion = overrideMock;
          } else if (!actualizacion && !forceEmptyMock) {
            if (args?.id_actualizacion_opcional) {
              const { data: byId } = await supabase
                .from("veronica_actualizaciones")
                .select("*")
                .eq("id", Number(args.id_actualizacion_opcional))
                .maybeSingle();
              if (byId && (soloVistaPrevia || byId.estado !== "notificada")) {
                actualizacion = byId;
              }
            } else {
              const { data: latestPending } = await supabase
                .from("veronica_actualizaciones")
                .select("*")
                .in("estado", ["pendiente_estudiar", "estudiada"])
                .order("created_at", { ascending: false })
                .order("id", { ascending: false })
                .limit(1)
                .maybeSingle();
              actualizacion = latestPending || null;
            }
          }

          if (
            !actualizacion ||
            !Array.isArray(actualizacion.cambios) ||
            actualizacion.cambios.length === 0
          ) {
            return {
              ok: false,
              blocked: true,
              totalEnviados: 0,
              error: "SIN_ACTUALIZACIONES_PENDIENTES_PARA_NOTIFICAR",
              instruccion:
                "FRENA DE INMEDIATO: No existe ninguna actualización nueva pendiente por notificar en veronica_actualizaciones y Johan no detalló qué cambió. NO inventes ni reenvíes cambios viejos ya notificados. Pregúntale a Johan qué cambios realizó (o que corra npm run veronica:sync -- --auto) antes de enviar nada.",
            };
          }

          const [
            { data: empresasRows },
            { data: suscRows },
            { data: sucsRows },
            { data: directUsersRows },
            { data: empSistemasRows },
          ] = await Promise.all([
            supabase
              .from("empresa")
              .select("id, nombre, telefono_celular, id_usuario")
              .order("id"),
            supabase
              .from("empresa_suscripciones")
              .select("id_empresa, estado, plan_actual"),
            supabase
              .from("sucursales")
              .select(
                "id, id_empresa, asignacion_sucursal(usuarios(id, nombres, telefono, estado, id_rol, roles(nombre)))",
              ),
            supabase
              .from("usuarios")
              .select("id, nombres, telefono, estado, id_rol, roles(nombre)"),
            supabase
              .from("veronica_empresa_sistemas")
              .select("id_empresa, sistemas"),
          ]);

          const destinatarios = resolverDestinatariosActualizacion({
            empresas: empresasRows || [],
            suscripciones: suscRows || [],
            sucursalesConUsuarios: sucsRows || [],
            usuariosDirectos: directUsersRows || [],
            empresaSistemasRows: empSistemasRows || [],
            telefonosExcluidos: [
              greenCfg.agentPhone,
              greenCfg.engineerPhone,
              "3163511784",
              "3146401606",
            ],
            alcanceDestinatarios:
              args?.alcance_destinatarios === "solo_duenos"
                ? "solo_duenos"
                : "duenos_y_admins",
          });

          const yaEnviadosSet = new Set<string>();
          if (actualizacion.id && !overrideMock) {
            const { data: prevAvisos } = await supabase
              .from("veronica_avisos_enviados")
              .select("telefono")
              .eq("id_actualizacion", actualizacion.id)
              .eq("estado_envio", "enviado");
            for (const av of prevAvisos || []) {
              const last10 = String(av.telefono || "")
                .replace(/\D/g, "")
                .slice(-10);
              if (last10.length === 10) yaEnviadosSet.add(last10);
            }
          }
          if (
            isSimulatedRequest &&
            dryRunNoDb &&
            Array.isArray(payload?.mock_avisos_ya_enviados)
          ) {
            for (const t of payload.mock_avisos_ya_enviados) {
              const last10 = String(t || "")
                .replace(/\D/g, "")
                .slice(-10);
              if (last10.length === 10) yaEnviadosSet.add(last10);
            }
          }

          const planEnvio: any[] = [];
          const omitidosPorSistema: any[] = [];
          const omitidosDuplicados: any[] = [];

          for (const dest of destinatarios) {
            const cambiosSeg = filtrarCambiosPorSistemas(
              actualizacion.cambios,
              dest.sistemas,
            );
            if (cambiosSeg.length === 0) {
              omitidosPorSistema.push({
                empresa: dest.empresaNombre,
                destinatario: dest.nombreCompleto,
                telefono: dest.telefono,
                sistemasEmpresa: dest.sistemas,
              });
              continue;
            }
            const last10 = dest.telefono.slice(-10);
            if (!soloVistaPrevia && yaEnviadosSet.has(last10)) {
              omitidosDuplicados.push({
                empresa: dest.empresaNombre,
                destinatario: dest.nombreCompleto,
                telefono: dest.telefono,
              });
              continue;
            }
            const mensaje = construirMensajeActualizacionDueno({
              primerNombre: dest.primerNombre,
              empresaNombre: dest.empresaNombre,
              sistemasEmpresa: dest.sistemas,
              cambiosFiltrados: cambiosSeg,
            });
            planEnvio.push({
              ...dest,
              cambiosSeg,
              sistemasEnviados: Array.from(
                new Set(cambiosSeg.map((c: any) => c.sistema)),
              ),
              mensaje,
            });
          }

          if (soloVistaPrevia) {
            const ejemploBoth = planEnvio.find((p) =>
              p.sistemas.includes("SoftBook"),
            );
            const ejemploPos = planEnvio.find(
              (p) => !p.sistemas.includes("SoftBook"),
            );
            const previews = [ejemploBoth, ejemploPos].filter(Boolean);
            const previewsData = previews.map((p) => ({
              empresa: p.empresaNombre,
              destinatario: p.nombreCompleto,
              sistemas: p.sistemas,
              totalCambios: p.cambiosSeg.length,
              mensaje: p.mensaje,
            }));
            const directPreviewReply = construirVistaPreviaExactaActualizacion({
              titulo: actualizacion.titulo,
              vistasPrevias: previewsData,
              destinatariosElegibles: planEnvio.length,
            });
            return {
              ok: true,
              soloVistaPrevia: true,
              actualizacionId: actualizacion.id,
              titulo: actualizacion.titulo,
              totalEnviadosAClientes: 0,
              destinatariosElegibles: planEnvio.length,
              omitidosPorSistemaCount: omitidosPorSistema.length,
              vistasPreviasEnviadasAJohan: previewsData.length,
              vistasPrevias: previewsData,
              direct_reply: directPreviewReply,
            };
          }

          if (planEnvio.length === 0) {
            const emptyRes = {
              ok: true,
              actualizacionId: actualizacion.id,
              titulo: actualizacion.titulo,
              totalEnviados: 0,
              totalFallidos: 0,
              omitidosPorSistemaCount: omitidosPorSistema.length,
              omitidosDuplicadosCount: omitidosDuplicados.length,
              mensaje:
                omitidosDuplicados.length > 0
                  ? "Todos los destinatarios elegibles ya recibieron esta actualización anteriormente (bloqueo anti-duplicado)."
                  : "Ninguna empresa activa corresponde a los sistemas afectados por esta actualización.",
            };
            return {
              ...emptyRes,
              direct_reply: construirReporteRealEnvioActualizacion(emptyRes),
            };
          }

          const detalles: any[] = [];
          let totalEnviados = 0;
          let totalFallidos = 0;

          for (let i = 0; i < planEnvio.length; i++) {
            const item = planEnvio[i];
            const sendRes = await greenClient.sendTextMessage({
              toPhone: item.telefono,
              message: item.mensaje,
            });
            const okEnvio = Boolean(sendRes?.ok);
            if (okEnvio) totalEnviados++;
            else totalFallidos++;

            if (!dryRunNoDb && actualizacion.id) {
              try {
                await supabase.from("veronica_avisos_enviados").insert({
                  id_actualizacion: actualizacion.id,
                  id_empresa: item.idEmpresa,
                  nombre_destinatario: item.nombreCompleto,
                  telefono: item.telefono,
                  sistemas_enviados: item.sistemasEnviados,
                  mensaje_enviado: item.mensaje,
                  estado_envio: okEnvio ? "enviado" : "error",
                  greenapi_message_id: sendRes?.idMessage || null,
                });
              } catch {}

              if (okEnvio) {
                await logOutboundToClientChat({
                  empresaId: item.idEmpresa,
                  toPhone: item.telefono,
                  contactName: item.nombreCompleto,
                  content: item.mensaje,
                  idMessage: sendRes?.idMessage || null,
                  metadata: {
                    tipo: "aviso_actualizacion",
                    id_actualizacion: actualizacion.id,
                    sistemas_enviados: item.sistemasEnviados,
                  },
                });
              }
            }

            detalles.push({
              empresa: item.empresaNombre,
              idEmpresa: item.idEmpresa,
              destinatario: item.nombreCompleto,
              telefono: `+${item.telefono}`,
              rol: item.rol,
              sistemasEmpresa: item.sistemas,
              sistemasEnviados: item.sistemasEnviados,
              totalCambiosEnviados: item.cambiosSeg.length,
              ok: okEnvio,
              simulated: Boolean(sendRes?.simulated),
              idMessage: sendRes?.idMessage || null,
              error: sendRes?.error || null,
            });

            if (!skipRealExternalSideEffects && i < planEnvio.length - 1) {
              await sleepMs(2500);
            }
          }

          if (!dryRunNoDb && actualizacion.id && totalEnviados > 0) {
            await supabase
              .from("veronica_actualizaciones")
              .update({
                estado: "notificada",
                estudiada_at:
                  actualizacion.estudiada_at || new Date().toISOString(),
                notificada_at: new Date().toISOString(),
                total_notificados:
                  Number(actualizacion.total_notificados || 0) + totalEnviados,
                updated_at: new Date().toISOString(),
              })
              .eq("id", actualizacion.id);
          }

          const finalReport = {
            ok: totalEnviados > 0,
            actualizacionId: actualizacion.id,
            titulo: actualizacion.titulo,
            sistemasAfectados: actualizacion.sistemas_afectados,
            totalEnviados,
            totalFallidos,
            omitidosPorSistemaCount: omitidosPorSistema.length,
            omitidosPorSistema,
            omitidosDuplicadosCount: omitidosDuplicados.length,
            omitidosDuplicados,
            detalles,
          };
          return {
            ...finalReport,
            direct_reply: construirReporteRealEnvioActualizacion(finalReport),
          };
        },

        async enviarMensajePersonalizadoAdmin(args: any = {}) {
          if (!isEngineer) {
            return {
              ok: false,
              totalEnviados: 0,
              error: "acceso_denegado",
              direct_reply:
                "Esta función está restringida únicamente a Johan Calderón.",
            };
          }

          const mensajeRaw = String(args?.mensaje || "").trim();
          if (!mensajeRaw) {
            return {
              ok: false,
              totalEnviados: 0,
              totalFallidos: 0,
              error: "mensaje_vacio",
              direct_reply:
                "⚠️ Johan, falta el texto del mensaje que deseas enviar (*0 enviados*). Indícame qué mensaje quieres mandar 💜",
            };
          }

          const explicitPreview = hasExplicitCustomPreviewOrder(
            inbound.textBody,
          );
          const contextualConfirm = hasContextualCustomBroadcastConfirmation(
            inbound.textBody,
            recentMessages,
          );
          const confirmedSend =
            args?.confirmacion_envio === true ||
            String(args?.confirmacion_envio || "")
              .trim()
              .toLowerCase() === "true" ||
            contextualConfirm;
          const isQuestionOnly =
            String(inbound.textBody || "")
              .trim()
              .endsWith("?") && !contextualConfirm;
          const soloVistaPrevia =
            explicitPreview ||
            (Boolean(args?.solo_vista_previa) && !contextualConfirm) ||
            isQuestionOnly;

          let audienciaFinal = String(args?.audiencia || "solo_duenos").trim();
          let subAlcanceFinal = String(
            args?.sub_alcance || "solo_duenos",
          ).trim();
          const audienciaInferidaDelTurno = inferirAudienciaDesdeTexto(
            inbound.textBody,
            [],
          );
          if (audienciaInferidaDelTurno === "numeros_empresa") {
            const hasSpecificTarget = Boolean(
              String(args?.nombre_empresa_o_persona || "").trim() ||
              String(args?.telefono_directo || "").trim(),
            );
            if (audienciaFinal === "empresa_especifica" && hasSpecificTarget) {
              subAlcanceFinal = "numero_empresa";
            } else if (
              audienciaFinal !== "persona_o_telefono" ||
              !hasSpecificTarget
            ) {
              audienciaFinal = "numeros_empresa";
            }
          }

          const [
            { data: empresasRows },
            { data: suscRows },
            { data: sucsRows },
            { data: directUsersRows },
            { data: empSistemasRows },
          ] = await Promise.all([
            supabase
              .from("empresa")
              .select("id, nombre, telefono_celular, id_usuario")
              .order("id"),
            supabase
              .from("empresa_suscripciones")
              .select("id_empresa, estado, plan_actual"),
            supabase
              .from("sucursales")
              .select(
                "id, id_empresa, asignacion_sucursal(usuarios(id, nombres, telefono, estado, id_rol, roles(nombre)))",
              ),
            supabase
              .from("usuarios")
              .select("id, nombres, telefono, estado, id_rol, roles(nombre)"),
            supabase
              .from("veronica_empresa_sistemas")
              .select("id_empresa, sistemas"),
          ]);

          const telInlineFallback =
            audienciaFinal === "persona_o_telefono" && !args?.telefono_directo
              ? (String(inbound.textBody || "").match(/\b(3\d{9})\b/) ||
                  [])[1] || ""
              : "";

          const resolved = resolverDestinatariosMensajePersonalizado({
            audiencia: audienciaFinal,
            subAlcance: subAlcanceFinal,
            filtroSistema: String(args?.filtro_sistema || "todos"),
            nombreEmpresaOPersona: String(
              args?.nombre_empresa_o_persona || "",
            ).trim(),
            telefonoDirecto: String(
              args?.telefono_directo || telInlineFallback,
            ).trim(),
            empresas: empresasRows || [],
            suscripciones: suscRows || [],
            sucursalesConUsuarios: sucsRows || [],
            usuariosDirectos: directUsersRows || [],
            empresaSistemasRows: empSistemasRows || [],
            telefonosExcluidos: [
              greenCfg.agentPhone,
              greenCfg.engineerPhone,
              "3163511784",
              "3146401606",
            ],
            johanPhone: greenCfg.engineerPhone,
          });

          if (soloVistaPrevia) {
            const directPreview = construirVistaPreviaMensajePersonalizado({
              audiencia: resolved.audienciaNormalizada,
              filtroSistema: resolved.filtroSistemaNormalizado,
              mensajePlantilla: mensajeRaw,
              destinatarios: resolved.destinatarios,
              omitidosBloqueados: resolved.omitidosBloqueados,
            });
            return {
              ok: true,
              soloVistaPrevia: true,
              audiencia: resolved.audienciaNormalizada,
              filtroSistema: resolved.filtroSistemaNormalizado,
              totalEnviadosAClientes: 0,
              destinatariosElegibles: resolved.destinatarios.length,
              destinatarios: resolved.destinatarios.map((d: any) => ({
                idEmpresa: d.idEmpresa,
                empresa: d.empresaNombre,
                destinatario: d.nombreCompleto,
                telefono: `+${d.telefono}`,
                rol: d.rol,
              })),
              omitidosBloqueados: resolved.omitidosBloqueados,
              direct_reply: directPreview,
            };
          }

          if (resolved.destinatarios.length === 0) {
            const emptyReport = {
              ok: false,
              audiencia: resolved.audienciaNormalizada,
              filtroSistema: resolved.filtroSistemaNormalizado,
              totalEnviados: 0,
              totalFallidos: 0,
              omitidosBloqueados: resolved.omitidosBloqueados,
              detalles: [],
              mensaje:
                "No se encontraron destinatarios activos elegibles para la audiencia y filtro solicitados.",
            };
            return {
              ...emptyReport,
              direct_reply: construirReporteRealEnvioPersonalizado(emptyReport),
            };
          }

          const detalles: any[] = [];
          let totalEnviados = 0;
          let totalFallidos = 0;

          for (let i = 0; i < resolved.destinatarios.length; i++) {
            const dest = resolved.destinatarios[i];
            const textoPersonalizado = renderizarMensajePersonalizado({
              mensaje: mensajeRaw,
              destinatario: dest,
            });
            const sendRes = await greenClient.sendTextMessage({
              toPhone: dest.telefono,
              message: textoPersonalizado,
            });
            const okEnvio = Boolean(sendRes?.ok);
            if (okEnvio) totalEnviados++;
            else totalFallidos++;

            if (!dryRunNoDb) {
              try {
                await supabase.from("veronica_mensajes_enviados_admin").insert({
                  audiencia: resolved.audienciaNormalizada,
                  filtro_sistema: resolved.filtroSistemaNormalizado,
                  id_empresa: dest.idEmpresa || null,
                  nombre_destinatario: dest.nombreCompleto,
                  telefono: dest.telefono,
                  mensaje_enviado: textoPersonalizado,
                  estado_envio: okEnvio ? "enviado" : "error",
                  greenapi_message_id: sendRes?.idMessage || null,
                });
              } catch {}

              if (okEnvio) {
                await logOutboundToClientChat({
                  empresaId: dest.idEmpresa || null,
                  toPhone: dest.telefono,
                  contactName: dest.nombreCompleto,
                  content: textoPersonalizado,
                  idMessage: sendRes?.idMessage || null,
                  metadata: {
                    tipo: "mensaje_personalizado_admin",
                    audiencia: resolved.audienciaNormalizada,
                    filtro_sistema: resolved.filtroSistemaNormalizado,
                  },
                });
              }
            }

            detalles.push({
              idEmpresa: dest.idEmpresa || null,
              empresa: dest.empresaNombre,
              destinatario: dest.nombreCompleto,
              telefono: `+${dest.telefono}`,
              rol: dest.rol,
              ok: okEnvio,
              simulated: Boolean(sendRes?.simulated),
              idMessage: sendRes?.idMessage || null,
              error: sendRes?.error || null,
            });

            if (
              !skipRealExternalSideEffects &&
              i < resolved.destinatarios.length - 1
            ) {
              await sleepMs(2500);
            }
          }

          const finalCustomReport = {
            ok: totalEnviados > 0,
            audiencia: resolved.audienciaNormalizada,
            filtroSistema: resolved.filtroSistemaNormalizado,
            totalEnviados,
            totalFallidos,
            omitidosBloqueados: resolved.omitidosBloqueados,
            detalles,
          };
          return {
            ...finalCustomReport,
            direct_reply:
              construirReporteRealEnvioPersonalizado(finalCustomReport),
          };
        },

        async enviarFacturasCorregidasAdmin(args: any = {}) {
          if (!isEngineer) {
            return {
              ok: false,
              blocked: true,
              error: "SOLO_ADMIN",
              mensaje:
                "Herramienta exclusiva del administrador Johan Calderón.",
            };
          }

          const rawModo = String(args?.modo || "previsualizar")
            .trim()
            .toLowerCase();
          const normInboundCorr = normalizeSearchText(inbound.textBody);
          const pidioPreviewExplicito =
            /\b(previsual|vista\s+previa|sin\s+enviar|antes\s+de\s+enviar|no\s+envies|todavia\s+no|solo\s+muestra|muestrame|revisar\s+antes)\b/.test(
              normInboundCorr,
            );
          const dioOrdenEnviarCorr =
            /\b(envia|enviales|enviar|manda|mandales|mandar|despacha|despachalas|procede|confirmo|si|dale|de\s+una|adelante|hazlo)\b/.test(
              normInboundCorr,
            );
          const modo =
            rawModo === "enviar" && !pidioPreviewExplicito && dioOrdenEnviarCorr
              ? "enviar"
              : "previsualizar";
          const filtroEmpresaId =
            args?.id_empresa_opcional !== undefined &&
            args?.id_empresa_opcional !== null
              ? Number(args.id_empresa_opcional)
              : isSimulatedRequest && payload?.mock_empresa_id
                ? Number(payload.mock_empresa_id)
                : null;

          let queryFacts = supabase
            .from("suscripcion_facturas")
            .select("*")
            .eq("estado", "pendiente")
            .order("id_empresa", { ascending: true });
          if (filtroEmpresaId) {
            queryFacts = queryFacts.eq("id_empresa", filtroEmpresaId);
          }

          const { data: factsPend, error: factsErr } = await queryFacts;
          if (factsErr) {
            return {
              ok: false,
              error: factsErr.message,
              mensaje: `Error consultando facturas pendientes: ${factsErr.message}`,
            };
          }

          const candidatas = (factsPend || []).filter((f: any) => {
            const corr = f?.desglose_json?.correccion_factura;
            return (
              corr && corr.aplicada === true && corr.enviada_al_cliente !== true
            );
          });

          if (candidatas.length === 0) {
            return {
              ok: true,
              modo,
              totalPendientes: 0,
              clientesContactados: 0,
              facturas: [],
              direct_reply:
                "✅ Johan, no hay facturas pendientes con corrección sin enviar en BD (todas ya fueron enviadas o pagadas).",
            };
          }

          const empIds = Array.from(
            new Set(candidatas.map((f: any) => Number(f.id_empresa))),
          );
          const { data: emps } = await supabase
            .from("empresa")
            .select("id, nombre, correo, id_fiscal, telefono_celular")
            .in("id", empIds);
          const empMap = new Map(
            (emps || []).map((e: any) => [Number(e.id), e]),
          );

          const listaPreview = await Promise.all(
            candidatas.map(async (f: any) => {
              const empObj: any = empMap.get(Number(f.id_empresa)) || {
                id: f.id_empresa,
                nombre: `Empresa ${f.id_empresa}`,
                correo: "",
                id_fiscal: "Consumidor Final",
                telefono_celular: "",
              };
              const corr = f.desglose_json?.correccion_factura || {};
              const antes = round2(corr.total_anterior_cop ?? f.total_cop);
              const ahora = round2(corr.total_nuevo_cop ?? f.total_cop);
              const ahorro = round2(
                corr.ahorro_cop ?? Math.max(0, antes - ahora),
              );
              const telefono = await resolveEmpresaPhone(supabase, empObj);
              return {
                idEmpresa: Number(empObj.id),
                empresa: empObj.nombre,
                correo: empObj.correo || "",
                telefono,
                numeroFactura: f.numero_factura,
                antes,
                ahora,
                ahorro,
                empresaObj: empObj,
                facturaObj: f,
              };
            }),
          );

          if (modo !== "enviar") {
            const lineas = listaPreview.map(
              (item) =>
                `• *${item.empresa}* (${item.numeroFactura}): antes ${formatCOP(item.antes, { incluirCentavos: true })} → ahora *${formatCOP(item.ahora, { incluirCentavos: true })} COP* (ahorro ${formatCOP(item.ahorro, { incluirCentavos: true })})`,
            );
            const directPreview = [
              `🧾 *Vista previa de facturas corregidas pendientes (${listaPreview.length})* ⚡`,
              "",
              ...lineas,
              "",
              "🔒 *0 envíos realizados todavía.* ¿Confirmas que les envíe ahora su factura corregida (WhatsApp con PDF + correo) avisando que es una corrección favorable?",
            ].join("\n");
            return {
              ok: true,
              modo: "previsualizar",
              totalPendientes: listaPreview.length,
              clientesContactados: 0,
              facturas: listaPreview.map(
                ({ empresaObj: _e, facturaObj: _f, ...rest }) => rest,
              ),
              direct_reply: directPreview,
            };
          }

          const resultados: any[] = [];
          let enviadosWhatsapp = 0;
          let enviadosCorreo = 0;
          const logoPublicUrl = getSoftCreateLogoPublicUrl(supabase);

          for (let i = 0; i < listaPreview.length; i++) {
            const item = listaPreview[i];
            const { empresaObj, facturaObj } = item;
            const mesFacturado =
              facturaObj.mes_facturado ||
              facturaObj.desglose_json?.mesFacturadoNombre ||
              facturaObj.periodo_clave;
            const totalNuevo = Number(
              facturaObj.saldo_pendiente_cop ?? facturaObj.total_cop,
            );

            const pdfBytes = await buildFacturaSoftCreatePdf({
              numeroFactura: facturaObj.numero_factura,
              empresaNombre: empresaObj.nombre,
              empresaCorreo: empresaObj.correo || "",
              empresaIdFiscal: empresaObj.id_fiscal || "Consumidor Final",
              fechaCreacionStr: formatDateOnly(facturaObj.fecha_emision),
              diasAntiguedad: 30,
              esMesGratis: Boolean(facturaObj.es_mes_gratis),
              planKey: facturaObj.plan || "mensual",
              mesFacturado,
              periodoInicio: facturaObj.periodo_inicio,
              periodoFin: facturaObj.periodo_fin,
              fechaEmision: formatDateOnly(facturaObj.fecha_emision),
              fechaVencimiento: facturaObj.fecha_vencimiento,
              tarifaMensualCop: Number(facturaObj.tarifa_mensual_cop),
              descuentoPct: Number(facturaObj.descuento_pct || 0),
              descuentoCop: Number(facturaObj.descuento_cop || 0),
              totalCop: totalNuevo,
              desglose: facturaObj.desglose_json || {},
              pagado: false,
              nequiDestino: greenCfg.nequiDestino,
            });

            const safeNom = sanitizePdfText(empresaObj.nombre)
              .replace(/[^a-zA-Z0-9_-]/g, "_")
              .replace(/_+/g, "_");
            const fileName = `Factura_Corregida_${facturaObj.numero_factura}_${safeNom}.pdf`;
            const storagePath = `facturas/${facturaObj.periodo_clave}/${fileName}`;

            const empPayload = {
              nombre: empresaObj.nombre,
              mesFacturado,
              fechaCreacionStr: formatDateOnly(facturaObj.fecha_emision),
              periodoInicio: facturaObj.periodo_inicio,
              periodoFin: facturaObj.periodo_fin,
              planFacturado: facturaObj.plan || "mensual",
              tarifaMensualCalculada: Number(facturaObj.tarifa_mensual_cop),
              descuentoPct: Number(facturaObj.descuento_pct || 0),
              descuentoCop: Number(facturaObj.descuento_cop || 0),
              totalAPagar: totalNuevo,
              esMesGratis: Boolean(facturaObj.es_mes_gratis),
              desglose: facturaObj.desglose_json || {},
              indiceConsumoPct: facturaObj.desglose_json?.indicePct ?? 0,
              nivelFlujo:
                facturaObj.desglose_json?.nivelFlujo || "Flujo Comercial",
            };

            const captionCorr = construirMensajeWhatsappFacturacion({
              emp: empPayload,
              numeroFactura: facturaObj.numero_factura,
              tipoEvento: "correccion_favorable",
              nequiDestino: greenCfg.nequiDestino,
            });

            const waRes = await sendPdfToWhatsAppWithFallback({
              toPhone: item.telefono,
              pdfBytes,
              fileName,
              storagePath,
              caption: captionCorr,
            });
            if (waRes.ok) {
              enviadosWhatsapp++;
              await logOutboundToClientChat({
                empresaId: empresaObj.id,
                toPhone: item.telefono,
                contactName: empresaObj.nombre,
                content: `[PDF Factura Corregida ${facturaObj.numero_factura}]\n${captionCorr}`,
                idMessage: waRes.idMessage,
                metadata: {
                  tipo: "factura_corregida_favorable",
                  numero_factura: facturaObj.numero_factura,
                  antes_cop: item.antes,
                  ahora_cop: item.ahora,
                  ahorro_cop: item.ahorro,
                  via: waRes.via,
                },
              });
            }

            const mailRes = await sendEmailCopyWithPdf({
              resendKey,
              toEmail: empresaObj.correo || "",
              subject: `✨ Corrección favorable en tu factura ${facturaObj.numero_factura} (${formatCOP(totalNuevo, { incluirCentavos: true })} COP) | ${empresaObj.nombre}`,
              html: buildFacturaEmailHtml({
                emp: empPayload,
                numeroFactura: facturaObj.numero_factura,
                tipoEvento: "correccion_favorable",
                logoPublicUrl,
                nequiDestino: greenCfg.nequiDestino,
                veronicaPhone: greenCfg.agentPhone,
              }),
              fileName,
              pdfBytes,
              skipRealSend: skipRealExternalSideEffects,
            });
            if (mailRes.sent) enviadosCorreo++;

            if (
              !dryRunNoDb &&
              (waRes.ok || mailRes.sent || skipRealExternalSideEffects)
            ) {
              const updatedDesglose = {
                ...(facturaObj.desglose_json || {}),
                correccion_factura: {
                  ...(facturaObj.desglose_json?.correccion_factura || {}),
                  enviada_al_cliente: true,
                  enviada_at: new Date().toISOString(),
                },
              };
              await supabase
                .from("suscripcion_facturas")
                .update({
                  desglose_json: updatedDesglose,
                  pdf_storage_path: storagePath,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", facturaObj.id);
            }

            resultados.push({
              idEmpresa: item.idEmpresa,
              empresa: item.empresa,
              numeroFactura: item.numeroFactura,
              antes: item.antes,
              ahora: item.ahora,
              ahorro: item.ahorro,
              whatsappEnviado: waRes.ok,
              whatsappIdMessage: waRes.idMessage,
              whatsappError: waRes.error,
              correoEnviado: Boolean(mailRes.sent),
              correoSimulado: Boolean(mailRes.simulated),
            });

            if (!skipRealExternalSideEffects && i < listaPreview.length - 1) {
              await sleepMs(1200);
            }
          }

          const lineasRes = resultados.map(
            (r) =>
              `• *${r.empresa}* (${r.numeroFactura}): ${formatCOP(r.antes, { incluirCentavos: true })} → *${formatCOP(r.ahora, { incluirCentavos: true })}* (ahorro ${formatCOP(r.ahorro, { incluirCentavos: true })}) | WA: ${r.whatsappEnviado ? "✅" : `⚠️ ${r.whatsappError || "error"}`} | Correo: ${r.correoEnviado ? "✅" : r.correoSimulado ? "🧪 sim" : "—"}`,
          );

          return {
            ok:
              enviadosWhatsapp > 0 ||
              enviadosCorreo > 0 ||
              skipRealExternalSideEffects,
            modo: "enviar",
            totalProcesadas: resultados.length,
            enviadosWhatsapp,
            enviadosCorreo,
            resultados,
            direct_reply: [
              `✅ Listo Johan, envié las facturas corregidas favorables (${resultados.length}) 🚀:`,
              ...lineasRes,
            ].join("\n"),
          };
        },

        async consultarFacturaYDesglose(args: any = {}) {
          const empTarget =
            empresa ||
            (args?.nombre_empresa_opcional
              ? await findEmpresaByPhoneOrName(
                  supabase,
                  "",
                  args.nombre_empresa_opcional,
                )
              : null);

          if (!empTarget) {
            return {
              ok: false,
              error: "EMPRESA_NO_IDENTIFICADA",
              mensaje:
                "No tengo vinculado este número a una empresa todavía. Por favor dime el nombre exacto de tu negocio para consultar tu factura y explicarte el desglose.",
            };
          }

          const { data: factDb } = await supabase
            .from("suscripcion_facturas")
            .select("*")
            .eq("id_empresa", empTarget.id)
            .neq("estado", "anulada")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (factDb) {
            const explicacionExacta = explicarDesgloseTransparente(
              factDb,
              empTarget.nombre,
            );
            return {
              ok: true,
              factura: {
                numero_factura: factDb.numero_factura,
                mes_facturado:
                  factDb.mes_facturado ||
                  factDb.desglose_json?.mesFacturadoNombre ||
                  "",
                estado: factDb.estado,
                plan: factDb.plan,
                total_cop: factDb.total_cop,
                saldo_pendiente_cop: factDb.saldo_pendiente_cop,
                periodo_inicio: factDb.periodo_inicio,
                periodo_fin: factDb.periodo_fin,
                fecha_vencimiento: factDb.fecha_vencimiento,
                es_mes_gratis: factDb.es_mes_gratis,
                componentes_suma: factDb.desglose_json?.componentes_suma || [],
              },
              explicacion: explicacionExacta,
              instruccion:
                "Muestra textualmente al cliente los números reales, el consumo en tablas, la cuota prorrateada de Verónica y la suma línea por línea al centavo de 'explicacion', sin cambiar ni omitir ninguna cifra.",
            };
          }

          const { computed } = await computeLiveCompanyBilling(
            supabase,
            empTarget,
          );
          const fakeFactura = {
            numero_factura: "(Proyección actual)",
            periodo_inicio: computed.periodoInicio,
            periodo_fin: computed.periodoFin,
            tarifa_mensual_cop: computed.tarifaMensualCalculada,
            plan: computed.planFacturado,
            total_cop: computed.totalAPagar,
            es_mes_gratis: computed.esMesGratis,
            desglose_json: computed.desglose,
          };
          return {
            ok: true,
            proyeccionEnVivo: true,
            factura: {
              numero_factura: fakeFactura.numero_factura,
              total_cop: fakeFactura.total_cop,
              componentes_suma: computed.desglose?.componentes_suma || [],
            },
            explicacion: explicarDesgloseTransparente(
              fakeFactura,
              empTarget.nombre,
            ),
            instruccion:
              "Muestra textualmente al cliente la suma línea por línea al centavo de 'explicacion' sin alterar ninguna cifra.",
          };
        },

        async cotizarPlanesSuscripcion(args: any = {}) {
          let m = Number(args?.tarifa_mensual_referencia) || 0;
          let esMesGratis = false;
          const empNombre = empresa?.nombre || "";

          if (!m && empresa) {
            if (ultimaFactura?.tarifa_mensual_cop) {
              m = Number(ultimaFactura.tarifa_mensual_cop);
              esMesGratis = Boolean(ultimaFactura.es_mes_gratis);
            } else {
              const { computed } = await computeLiveCompanyBilling(
                supabase,
                empresa,
              );
              m = computed.tarifaMensualCalculada;
              esMesGratis = computed.esMesGratis;
            }
          }
          if (!m) m = 100000;

          const cots = calcularTodasLasCotizaciones(m);
          const notaNuevo = esMesGratis
            ? "\n\n🎁 Como eres empresa nueva (Primer Mes Gratis): primero disfrutas tu mes totalmente GRATIS mientras estudiamos el movimiento real de tu negocio, y al finalizar ese mes calculamos tu tarifa promedio M y aplicamos el descuento elegido (5%, 10% o 16,7%)."
            : "\n\n📌 Recuerda: El pago del plan seleccionado se realiza el mismo día del cambio y, una vez confirmado, no volverás a recibir facturas hasta el próximo trimestre, semestre o año.";

          const resumenTexto = [
            `💎 Planes SoftCreate POS${empNombre ? ` para ${empNombre}` : ""} (sobre mensualidad base M = ${formatCOP(m)} COP):`,
            `• Mensual: ${formatCOP(cots.mensual.totalCop)} COP / mes`,
            `• Trimestral (-5%): ${formatCOP(cots.trimestral.totalCop)} COP (ahorras ${formatCOP(cots.trimestral.descuentoCop)} · M × 3 × 0.95)`,
            `• Semestral (-10%): ${formatCOP(cots.semestral.totalCop)} COP (ahorras ${formatCOP(cots.semestral.descuentoCop)} · M × 6 × 0.90)`,
            `• Anual (-16,7%): ${formatCOP(cots.anual.totalCop)} COP (ahorras ${formatCOP(cots.anual.descuentoCop)} · pagas solo 10 meses = M × 10)`,
            notaNuevo,
          ].join("\n");

          return {
            ok: true,
            esMesGratis,
            tarifaBaseM: m,
            cotizaciones: cots,
            resumenTexto,
          };
        },

        async solicitarCambioPlan(args: any = {}) {
          const planNuevo = normalizarPlanKey(args?.plan_nuevo);
          if (!planNuevo) {
            return {
              ok: false,
              error: "PLAN_INVALIDO",
              mensaje:
                "Indícame si prefieres plan mensual, trimestral, semestral o anual.",
            };
          }
          if (!empresa) {
            return {
              ok: false,
              error: "EMPRESA_NO_IDENTIFICADA",
              mensaje:
                "Para registrar el cambio de plan en la base de datos necesito saber el nombre de tu empresa registrada.",
            };
          }

          const { computed } = await computeLiveCompanyBilling(
            supabase,
            empresa,
          );
          const tarifaM = Number(
            ultimaFactura?.tarifa_mensual_cop ||
              computed.tarifaMensualCalculada,
          );
          const cot = calcularCotizacionPlan(tarifaM, planNuevo);
          const planAnterior = suscripcion?.plan_actual || "mensual";

          if (!args?.confirmado_por_cliente) {
            return {
              ok: true,
              requiereConfirmacion: true,
              cotizacion: cot,
              esMesGratis: computed.esMesGratis,
              mensaje: computed.esMesGratis
                ? `Como estás en tu primer mes gratis, puedo dejarte reservado el plan ${cot.planNombre} (${cot.etiquetaDescuento}). Durante este mes gratis mediremos el consumo real de tu negocio y al terminar te daremos el valor exacto con el descuento. ¿Confirmas que lo dejemos programado?`
                : `El cambio a Plan ${cot.planNombre} sobre tu tarifa mensual ${formatCOP(tarifaM)} quedaría en ${formatCOP(cot.totalCop)} COP (${cot.etiquetaDescuento}, ahorrando ${formatCOP(cot.descuentoCop)} COP) para pago hoy mismo. ¿Confirmas el cambio para generarte la factura ahora?`,
            };
          }

          if (computed.esMesGratis && planNuevo !== "mensual") {
            if (!dryRunNoDb) {
              await supabase.from("empresa_suscripciones").upsert(
                {
                  id_empresa: empresa.id,
                  plan_actual: "mensual",
                  plan_solicitado_post_gratis: planNuevo,
                  estado: "mes_gratis",
                  fecha_inicio_servicio: computed.fechaCreacionIso,
                  tarifa_mensual_base_cop: tarifaM,
                  updated_at: new Date().toISOString(),
                },
                { onConflict: "id_empresa" },
              );
              await supabase.from("suscripcion_cambios_plan").insert({
                id_empresa: empresa.id,
                plan_anterior: planAnterior,
                plan_nuevo: planNuevo,
                es_usuario_nuevo_mes_gratis: true,
                tarifa_mensual_cop: tarifaM,
                descuento_pct: cot.descuentoPct,
                total_calculado_cop: 0,
                solicitado_por_telefono: `+${inbound.fromDigits}`,
                estado: "programado_post_gratis",
                notas:
                  "Primer mes gratis vigente: se estudia consumo promedio antes de liquidar el plan con descuento.",
              });
            }

            return {
              ok: true,
              direct_reply: [
                `🎁 ¡Listo, ${empresa.nombre}! Plan ${cot.planNombre} pre-registrado.`,
                "",
                "Como estás en tu Primer Mes Gratis, hoy NO pagas nada ($ 0 COP).",
                `Durante este primer mes gratuito vamos a estudiar el consumo promedio real de tu negocio y, al finalizarlo, te calcularemos tu Plan ${cot.planNombre} aplicando el ${cot.etiquetaDescuento} sobre tu consumo real.`,
                `(Como referencia actual, con M = ${formatCOP(tarifaM)} quedaría en ${formatCOP(cot.totalCop)} COP) 💜`,
              ].join("\n"),
            };
          }

          const hoyCo = obtenerFechaColombia(new Date());
          const numFactura = `SC-PLAN-${hoyCo.fechaStr.replace(/-/g, "")}-${empresa.id}`;
          const periodoClave = `plan-${hoyCo.fechaStr}-${planNuevo}`;

          const pdfBytes = await buildFacturaSoftCreatePdf({
            numeroFactura: numFactura,
            empresaNombre: empresa.nombre,
            empresaCorreo: empresa.correo || "",
            empresaIdFiscal: empresa.id_fiscal || "Consumidor Final",
            fechaCreacionStr: computed.fechaCreacionStr,
            diasAntiguedad: computed.diasAntiguedad,
            esMesGratis: false,
            planKey: planNuevo,
            periodoInicio: hoyCo.fechaStr,
            periodoFin: calcularCoberturaPlan(new Date(), planNuevo)
              .pagadoHasta,
            fechaEmision: formatDateOnly(hoyCo.fechaStr),
            fechaVencimiento: hoyCo.fechaStr,
            tarifaMensualCop: tarifaM,
            descuentoPct: cot.descuentoPct,
            descuentoCop: cot.descuentoCop,
            totalCop: cot.totalCop,
            desglose: computed.desglose,
            pagado: false,
            nequiDestino: greenCfg.nequiDestino,
          });

          let idFacturaCreada: number | null = null;
          const safeNom = sanitizePdfText(empresa.nombre).replace(
            /[^a-zA-Z0-9_-]/g,
            "_",
          );
          const fileName = `Factura_${numFactura}_${safeNom}.pdf`;
          const storagePath = `facturas/planes/${fileName}`;

          if (!dryRunNoDb) {
            try {
              await supabase.storage
                .from("facturas-comprobantes")
                .upload(storagePath, pdfBytes, {
                  contentType: "application/pdf",
                  upsert: true,
                });
            } catch {}

            const { data: insFact } = await supabase
              .from("suscripcion_facturas")
              .upsert(
                {
                  numero_factura: numFactura,
                  id_empresa: empresa.id,
                  tipo_factura: "cambio_plan",
                  plan: planNuevo,
                  meses_cubiertos: cot.meses,
                  periodo_clave: periodoClave,
                  periodo_inicio: hoyCo.fechaStr,
                  periodo_fin: calcularCoberturaPlan(new Date(), planNuevo)
                    .pagadoHasta,
                  fecha_emision: hoyCo.fechaStr,
                  fecha_vencimiento: hoyCo.fechaStr,
                  tarifa_mensual_cop: tarifaM,
                  descuento_pct: cot.descuentoPct,
                  descuento_cop: cot.descuentoCop,
                  total_cop: cot.totalCop,
                  saldo_pendiente_cop: cot.totalCop,
                  es_mes_gratis: false,
                  estado: "pendiente",
                  desglose_json: computed.desglose,
                  pdf_storage_path: storagePath,
                },
                { onConflict: "numero_factura" },
              )
              .select("id")
              .single();
            idFacturaCreada = insFact?.id || null;

            await supabase.from("empresa_suscripciones").upsert(
              {
                id_empresa: empresa.id,
                plan_actual: planNuevo,
                tarifa_mensual_base_cop: tarifaM,
                estado: "pendiente_pago",
                updated_at: new Date().toISOString(),
              },
              { onConflict: "id_empresa" },
            );

            await supabase.from("suscripcion_cambios_plan").insert({
              id_empresa: empresa.id,
              plan_anterior: planAnterior,
              plan_nuevo: planNuevo,
              es_usuario_nuevo_mes_gratis: false,
              tarifa_mensual_cop: tarifaM,
              descuento_pct: cot.descuentoPct,
              total_calculado_cop: cot.totalCop,
              id_factura: idFacturaCreada,
              solicitado_por_telefono: `+${inbound.fromDigits}`,
              estado: "pendiente_pago",
            });
          }

          const msgPdf = construirMensajeWhatsappFacturacion({
            emp: {
              ...computed,
              planFacturado: planNuevo,
              periodoInicio: hoyCo.fechaStr,
              periodoFin: calcularCoberturaPlan(new Date(), planNuevo)
                .pagadoHasta,
              tarifaMensualCalculada: tarifaM,
              descuentoPct: cot.descuentoPct,
              descuentoCop: cot.descuentoCop,
              totalAPagar: cot.totalCop,
              esMesGratis: false,
            },
            numeroFactura: numFactura,
            tipoEvento: "cambio_plan",
            nequiDestino: greenCfg.nequiDestino,
          });

          await greenClient.sendFileByUpload({
            toPhone: inbound.fromDigits,
            fileBytes: pdfBytes,
            mimeType: "application/pdf",
            fileName,
            caption: msgPdf,
          });

          return {
            ok: true,
            facturaCreada: numFactura,
            direct_reply: `✅ ¡Cambio a Plan ${cot.planNombre} registrado en el sistema! Acabo de enviarte tu factura ${numFactura} por ${formatCOP(cot.totalCop)} COP (pago hoy mismo). Envíame el comprobante de Nequi (${greenCfg.nequiDestino}) aquí mismo para sellarla como PAGADO y pausar tus cobros mensuales durante los próximos ${cot.meses} meses 💜`,
          };
        },

        async registrarPagoEfectivo(args: any = {}) {
          const montoCop = round2(Number(args?.monto_cop) || 0);
          const detalle = String(args?.detalle_entrega || "").trim();
          const facturaPend =
            ultimaFactura &&
            ["pendiente", "en_revision"].includes(ultimaFactura.estado)
              ? ultimaFactura
              : null;
          const codigo = makeApprovalCode("EF");

          let pagoId: number | null = null;
          if (!dryRunNoDb) {
            const { data: pagoRow } = await supabase
              .from("suscripcion_pagos")
              .insert({
                id_factura: facturaPend?.id || null,
                id_empresa: empresa?.id || null,
                metodo: "efectivo",
                monto_cop: montoCop,
                telefono_remitente: `+${inbound.fromDigits}`,
                estado: "pendiente_confirmacion_efectivo",
                motivo_revision: detalle,
              })
              .select("id")
              .single();
            pagoId = pagoRow?.id || null;

            if (facturaPend?.id) {
              await supabase
                .from("suscripcion_facturas")
                .update({
                  estado: "en_revision",
                  updated_at: new Date().toISOString(),
                })
                .eq("id", facturaPend.id)
                .in("estado", ["pendiente", "en_revision"]);
            }

            await supabase.from("softcreate_admin_approvals").insert({
              codigo,
              tipo: "pago_efectivo",
              id_empresa: empresa?.id || null,
              id_factura: facturaPend?.id || null,
              id_pago: pagoId,
              telefono_cliente: inbound.fromDigits,
              resumen: `Pago en EFECTIVO de ${empresa?.nombre || inbound.fromDigits}: ${formatCOP(montoCop)} COP — ${detalle}`,
              detalles_json: { montoCop, detalle },
              estado: "pendiente",
            });
          }

          await greenClient.sendTextMessage({
            toPhone: greenCfg.engineerPhone,
            message: [
              `💵 Johan — Pago en efectivo por confirmar [${codigo}] 🧾`,
              `• Empresa: ${empresa?.nombre || "No identificada"} (+${inbound.fromDigits})`,
              `• Factura: ${facturaPend ? `${facturaPend.numero_factura} (${formatCOP(facturaPend.saldo_pendiente_cop)} COP)` : "Sin factura vinculada"}`,
              `• Reportado: ${formatCOP(montoCop)} COP — ${detalle}`,
              "",
              `¿Lo recibiste? Responde SÍ ${codigo} o NO ${codigo} ⚡`,
            ].join("\n"),
          });

          const detalleFactEf = facturaPend
            ? ` para la factura ${facturaPend.numero_factura} (saldo ${formatCOP(facturaPend.saldo_pendiente_cop)} COP)`
            : "";
          return {
            ok: true,
            codigo,
            direct_reply: `💵 ¡Gracias! Ya registré tu reporte de pago en efectivo por ${formatCOP(montoCop)} COP${detalleFactEf} (código ${codigo}). Tu factura quedó en revisión manual y le pregunté al ingeniero Johan Calderón para confirmarlo. Apenas nos confirme te enviaré tu factura con sello PAGADO por este mismo chat 💜`,
          };
        },

        async registrarRecomendacion(args: any = {}) {
          const sistema = String(args?.sistema || "General");
          const mensajeRec = String(args?.mensaje || inbound.textBody).trim();
          const esTestimonio = Boolean(args?.es_testimonio_positivo);

          if (!dryRunNoDb) {
            await supabase.from("softcreate_recomendaciones").insert({
              id_empresa: empresa?.id || null,
              nombre_empresa:
                empresa?.nombre || inbound.contactName || "Cliente WhatsApp",
              telefono_cliente: `+${inbound.fromDigits}`,
              sistema,
              mensaje: mensajeRec,
              es_testimonio_positivo: esTestimonio,
              notificado_johan: true,
            });
          }

          await greenClient.sendTextMessage({
            toPhone: greenCfg.engineerPhone,
            message: [
              esTestimonio
                ? "⭐ Johan — Nuevo testimonio positivo 🚀"
                : "💡 Johan — Nueva recomendación de cliente 💻",
              `• Sistema: ${sistema}`,
              `• Cliente: ${empresa?.nombre || inbound.contactName || "Contacto"} (+${inbound.fromDigits})`,
              `• Mensaje: ${mensajeRec}`,
            ].join("\n"),
          });

          return {
            ok: true,
            direct_reply: `💡 ¡Muchas gracias por tu aporte! Ya le avisé directamente al ingeniero ${greenCfg.engineerName} y él ya está revisando y resolviendo tu recomendación para seguir mejorando ${sistema}.\n\nSi necesitas hablar directamente con el ingeniero ${greenCfg.engineerName}, su número es 3116025328 📲💜`,
          };
        },

        async escalarAJohanCalderon(args: any = {}) {
          const motivo = String(args?.motivo || inbound.textBody).trim();
          const codigo = makeApprovalCode("SOP");

          if (!dryRunNoDb) {
            await supabase.from("softcreate_admin_approvals").insert({
              codigo,
              tipo: "soporte_escalado",
              id_empresa: empresa?.id || null,
              telefono_cliente: inbound.fromDigits,
              resumen: `Soporte escalado de ${empresa?.nombre || inbound.contactName}: ${motivo}`,
              detalles_json: { motivo },
              estado: "pendiente",
            });
          }

          await greenClient.sendTextMessage({
            toPhone: greenCfg.engineerPhone,
            message: [
              `🆘 Johan — Soporte escalado [${codigo}] 💻⚡`,
              `• Cliente: ${empresa?.nombre || inbound.contactName || "Cliente"} (+${inbound.fromDigits})`,
              `• Motivo: ${motivo}`,
            ].join("\n"),
          });

          return {
            ok: true,
            codigo,
            direct_reply: `👨‍💻 Para darte la mejor solución en este caso, ya le notifiqué al ingeniero y programador ${greenCfg.engineerName} (caso ${codigo}) para que lo revise contigo.\n\nPuedes escribirle o llamarlo directamente al 3116025328 📲💜`,
          };
        },

        async reenviarFacturaPdf() {
          if (!empresa || !ultimaFactura) {
            return {
              ok: false,
              mensaje:
                "No encontré una factura emitida todavía para tu empresa.",
            };
          }
          const isPaid = ultimaFactura.estado === "pagada";
          const pdfBytes = await buildFacturaSoftCreatePdf({
            numeroFactura: ultimaFactura.numero_factura,
            empresaNombre: empresa.nombre,
            empresaCorreo: empresa.correo || "",
            empresaIdFiscal: empresa.id_fiscal || "Consumidor Final",
            fechaCreacionStr: formatDateOnly(ultimaFactura.fecha_emision),
            diasAntiguedad: 30,
            esMesGratis: Boolean(ultimaFactura.es_mes_gratis),
            planKey: ultimaFactura.plan || "mensual",
            mesFacturado:
              ultimaFactura.mes_facturado ||
              ultimaFactura.desglose_json?.mesFacturadoNombre ||
              "",
            periodoInicio: ultimaFactura.periodo_inicio,
            periodoFin: ultimaFactura.periodo_fin,
            fechaEmision: formatDateOnly(ultimaFactura.fecha_emision),
            fechaVencimiento: ultimaFactura.fecha_vencimiento,
            tarifaMensualCop: Number(ultimaFactura.tarifa_mensual_cop),
            descuentoPct: Number(ultimaFactura.descuento_pct || 0),
            descuentoCop: Number(ultimaFactura.descuento_cop || 0),
            totalCop: Number(ultimaFactura.total_cop),
            desglose: ultimaFactura.desglose_json || {},
            pagado: isPaid,
            fechaPagoStr: ultimaFactura.pagada_at
              ? formatDateOnly(ultimaFactura.pagada_at)
              : "",
            metodoPago: ultimaFactura.metodo_pago_confirmado || "",
            referenciaPago: ultimaFactura.referencia_pago_confirmada || "",
            nequiDestino: greenCfg.nequiDestino,
          });
          const fileName = `Factura_${isPaid ? "PAGADA_" : ""}${ultimaFactura.numero_factura}.pdf`;
          const storagePath = `facturas/${ultimaFactura.periodo_clave}/${fileName}`;
          const sendRes = await sendPdfToWhatsAppWithFallback({
            toPhone: inbound.fromDigits,
            pdfBytes,
            fileName,
            storagePath,
            caption: isPaid
              ? `📄 Aquí tienes nuevamente tu factura ${ultimaFactura.numero_factura} con sello PAGADO ✅`
              : `📄 Aquí tienes nuevamente tu factura ${ultimaFactura.numero_factura} (Saldo: ${formatCOP(ultimaFactura.saldo_pendiente_cop)} COP).`,
          });
          if (!sendRes.ok) {
            return {
              ok: false,
              error: sendRes.error,
              mensaje:
                "En este momento hubo un inconveniente enviando el archivo PDF por WhatsApp. Intenta de nuevo en un minuto o avísale al Ing. Johan Calderón (3116025328).",
            };
          }
          return {
            ok: true,
            direct_reply: `📄 ¡Listo! Acabo de reenviarte el PDF de tu factura ${ultimaFactura.numero_factura} por este chat.`,
          };
        },
      };

      const engineerMediaContext =
        isEngineer && (inbound.isImageOrPdf || inbound.isVideo)
          ? {
              kind: inbound.isVideo ? "video" : "imagen",
              fileName: inbound.fileName,
              mimeType: inbound.mimeType,
            }
          : null;

      const rawMsgForTurn =
        inboundImageForAgent &&
        (!inbound.textBody ||
          inbound.textBody === "[Comprobante/Imagen adjunta]")
          ? "[El usuario envió esta captura de pantalla del sistema sin texto adicional; analiza lo que ves en la imagen y ayúdalo con exactitud.]"
          : inbound.textBody ||
            (engineerMediaContext
              ? `[Adjuntó ${engineerMediaContext.kind}]`
              : "");

      const turnResult = await runVeronicaTurn({
        isEngineer,
        engineerPendingCount,
        engineerMediaContext,
        inboundImage: inboundImageForAgent,
        message: rawMsgForTurn,
        contactoNombre: isEngineer
          ? greenCfg.engineerName
          : inbound.contactName,
        empresa,
        suscripcion,
        ultimaFactura,
        estadoSuscripcion,
        recentMessages,
        aiRouter,
        aiPaused: Boolean(dbCfg.ai_paused_by_credit_alert),
        actions,
      });

      if (turnResult?.replyText) {
        const sendRes = await greenClient.sendTextMessage({
          toPhone: inbound.fromDigits,
          message: turnResult.replyText,
        });

        if (!dryRunNoDb && conversacion?.id) {
          await supabase.from("veronica_mensajes").insert({
            id_conversacion: conversacion.id,
            greenapi_message_id: sendRes?.idMessage || null,
            direccion: "outbound",
            tipo_mensaje: "text",
            contenido: turnResult.replyText,
            provider_usado: turnResult.providerUsed,
            reply_state: "sent",
            metadata: {
              toolsCalled: turnResult.toolsCalled,
              batchedCount,
              simulated: isSimulatedRequest,
            },
          });
        }
      }

      await finishBatch("sent");

      return json({
        ok: true,
        isEngineer,
        batchedCount,
        imageClassifiedAs,
        usedInboundVision: Boolean(inboundImageForAgent?.base64),
        combinedMessage: inbound.textBody,
        empresa: empresa ? { id: empresa.id, nombre: empresa.nombre } : null,
        providerUsed: turnResult.providerUsed,
        toolsCalled: turnResult.toolsCalled,
        replyText: turnResult.replyText,
        ...(isSimulatedRequest ? { mockLog } : {}),
      });
    }

    const runInBackground =
      shouldDebounce &&
      (!isSimulatedRequest || Boolean(payload?.async_background));

    if (runInBackground) {
      const bgTask = executeDebouncedTurn().catch(async (bgErr: any) => {
        console.error(
          "[veronica-webhook] background error:",
          bgErr?.message || bgErr,
        );
        if (claimUuid && supabaseRef) {
          try {
            await supabaseRef.rpc("veronica_finish_reply_batch", {
              p_claim: claimUuid,
              p_final_state: "error",
            });
          } catch {}
          claimUuid = null;
        }
      });
      const runtime = (globalThis as any).EdgeRuntime;
      if (runtime && typeof runtime.waitUntil === "function") {
        runtime.waitUntil(bgTask);
      }
      return json(
        {
          ok: true,
          queued: true,
          asyncBackground: true,
          messageId: insertedInboundId,
          debounceMs: waitMs,
        },
        200,
      );
    }

    return await executeDebouncedTurn();
  } catch (err: any) {
    if (claimUuid && supabaseRef) {
      try {
        await supabaseRef.rpc("veronica_finish_reply_batch", {
          p_claim: claimUuid,
          p_final_state: "error",
        });
      } catch {}
    }
    return json(
      { error: err?.message || "Error interno en veronica-webhook" },
      500,
    );
  }
});
