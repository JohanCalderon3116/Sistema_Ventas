import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { obtenerFechaColombia } from "../_shared/billing_engine.js";
import { createVeronicaAiRouter } from "../_shared/ai_providers.js";
import {
  createGreenApiClient,
  resolveGreenApiConfig,
} from "../_shared/greenapi.js";
import { generateAiWhatsAppStatus } from "../_shared/status_generator.js";
import {
  MAX_ESTADOS_POR_MES,
  selectNextWhatsAppStatus,
} from "../_shared/status_scheduler.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

const MIN_BACKUP_BANK_ITEMS = 3;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function buildAiRouter(dbCfg: any) {
  return createVeronicaAiRouter({
    geminiApiKey: Deno.env.get("GEMINI_API_KEY") ?? "",
    groqApiKey: Deno.env.get("GROQ_API_KEY") ?? "",
    allowGroqFallback: dbCfg?.ai_fallback_approved !== false,
  });
}

function ensureMp4FileName(rawName: string) {
  const base = String(rawName || "estado_softcreate.mp4").trim();
  if (!base) return "estado_softcreate.mp4";
  return base.toLowerCase().endsWith(".mp4") ? base : `${base}.mp4`;
}

async function ejecutarAutoLimpieza({
  supabase,
  diasVigencia = 35,
  diasHistorial = 120,
  dryRun = false,
  ahora = new Date(),
}: {
  supabase: any;
  diasVigencia?: number;
  diasHistorial?: number;
  dryRun?: boolean;
  ahora?: Date;
}) {
  const safeDiasVigencia = Math.max(1, Number(diasVigencia) || 35);
  const safeDiasHistorial = Math.max(90, Number(diasHistorial) || 120);
  const nowMs = ahora.getTime();
  const cutoffMs = nowMs - safeDiasVigencia * 24 * 60 * 60 * 1000;

  const { data: todosActivos, error: bankErr } = await supabase
    .from("whatsapp_estados_banco")
    .select(
      "id, titulo, categoria, activo, media_storage_path, media_filename, veces_publicado, storage_bytes, expira_en, created_at",
    )
    .order("created_at", { ascending: true });

  if (bankErr) throw bankErr;

  const rows = todosActivos || [];
  const totalActivosActuales = rows.filter(
    (r: any) => r.activo !== false,
  ).length;

  const candidatos = rows.filter((r: any) => {
    const path = String(r.media_storage_path || "");
    if (
      !path.startsWith("renderizados/") ||
      !path.toLowerCase().endsWith(".mp4")
    ) {
      return false;
    }
    const expiredByDate =
      Boolean(r.expira_en) && Date.parse(r.expira_en) <= nowMs;
    const oldAndPublished =
      Boolean(r.created_at) &&
      Date.parse(r.created_at) <= cutoffMs &&
      Number(r.veces_publicado || 0) >= 2;
    return expiredByDate || oldAndPublished;
  });

  const maxRemovable = Math.max(
    0,
    totalActivosActuales - MIN_BACKUP_BANK_ITEMS,
  );
  const aLimpiar = candidatos.slice(0, maxRemovable);
  const preservadosPorRespaldo = Math.max(
    0,
    candidatos.length - aLimpiar.length,
  );
  const storagePaths = aLimpiar
    .map((r: any) => String(r.media_storage_path || "").trim())
    .filter(Boolean);
  const bytesLiberadosEstimados = aLimpiar.reduce(
    (acc: number, r: any) => acc + Number(r.storage_bytes || 0),
    0,
  );

  let archivosStorageEliminados = 0;
  let filasBancoEliminadas = 0;
  let filasBancoDesactivadas = 0;
  let historialCleanup: any = null;

  if (!dryRun && aLimpiar.length > 0) {
    if (storagePaths.length > 0) {
      const { error: rmErr } = await supabase.storage
        .from("estados-whatsapp")
        .remove(storagePaths);
      if (rmErr) throw rmErr;
      archivosStorageEliminados = storagePaths.length;
    }

    const ids = aLimpiar.map((r: any) => r.id);
    const { data: refs } = await supabase
      .from("whatsapp_estados_historial")
      .select("id_estado_banco")
      .in("id_estado_banco", ids);
    const referencedIds = new Set(
      (refs || []).map((r: any) => Number(r.id_estado_banco)),
    );

    const idsEliminar = ids.filter(
      (id: number) => !referencedIds.has(Number(id)),
    );
    const idsDesactivar = ids.filter((id: number) =>
      referencedIds.has(Number(id)),
    );

    if (idsEliminar.length > 0) {
      const { error: delErr } = await supabase
        .from("whatsapp_estados_banco")
        .delete()
        .in("id", idsEliminar);
      if (delErr) throw delErr;
      filasBancoEliminadas = idsEliminar.length;
    }

    if (idsDesactivar.length > 0) {
      const { error: updErr } = await supabase
        .from("whatsapp_estados_banco")
        .update({
          activo: false,
          media_storage_path: null,
          media_public_url: null,
          storage_bytes: 0,
        })
        .in("id", idsDesactivar);
      if (updErr) throw updErr;
      filasBancoDesactivadas = idsDesactivar.length;
    }
  }

  if (dryRun) {
    const cutoffHistIso = new Date(
      nowMs - safeDiasHistorial * 24 * 60 * 60 * 1000,
    ).toISOString();
    const co = obtenerFechaColombia(ahora);
    const [yearStr, monthStr] = co.mesClave.split("-");
    const minDate = new Date(
      Date.UTC(Number(yearStr), Number(monthStr) - 1 - 3, 1),
    );
    const minMesConservado = `${minDate.getUTCFullYear()}-${String(minDate.getUTCMonth() + 1).padStart(2, "0")}`;

    const { count } = await supabase
      .from("whatsapp_estados_historial")
      .select("id", { count: "exact", head: true })
      .lt("publicado_at", cutoffHistIso)
      .lt("mes_clave", minMesConservado);

    historialCleanup = {
      ok: true,
      simulado: true,
      eliminables: Number(count || 0),
      dias_aplicados: safeDiasHistorial,
      mes_minimo_conservado: minMesConservado,
    };
  } else {
    const { data: rpcRes, error: rpcErr } = await supabase.rpc(
      "limpiar_historial_estados_antiguos",
      { _dias_historial: safeDiasHistorial },
    );
    if (rpcErr) {
      historialCleanup = { ok: false, error: rpcErr.message };
    } else {
      historialCleanup = rpcRes;
    }
  }

  return {
    ok: true,
    simulado: dryRun,
    diasVigencia: safeDiasVigencia,
    diasHistorial: safeDiasHistorial,
    minimoRespaldoBanco: MIN_BACKUP_BANK_ITEMS,
    totalActivosAntes: totalActivosActuales,
    candidatosVencidos: candidatos.length,
    preservadosPorRespaldo,
    aLimpiar: aLimpiar.map((r: any) => ({
      id: r.id,
      titulo: r.titulo,
      media_storage_path: r.media_storage_path,
      veces_publicado: r.veces_publicado,
      expira_en: r.expira_en,
      storage_bytes: Number(r.storage_bytes || 0),
    })),
    archivosStorageEliminados,
    filasBancoEliminadas,
    filasBancoDesactivadas,
    bytesLiberadosEstimados,
    historialCleanup,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS")
    return new Response("ok", { headers: corsHeaders });

  try {
    let body: any = {};
    try {
      if (req.method === "POST") body = await req.json();
    } catch {
      body = {};
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const greenCfg = await resolveGreenApiConfig({
      supabase,
      getEnv: (k: string) => Deno.env.get(k) ?? "",
    });
    const dbCfg = greenCfg.dbConfig || {};
    const limiteMensual = Math.min(
      MAX_ESTADOS_POR_MES,
      Number(dbCfg.estados_limite_mensual || MAX_ESTADOS_POR_MES),
    );
    const ahora = body?.fecha_simulada
      ? new Date(String(body.fecha_simulada))
      : new Date();
    const co = obtenerFechaColombia(ahora);
    const dryRun = Boolean(body?.dry_run || body?.simular);
    const action = String(body?.action || "publicar")
      .trim()
      .toLowerCase();

    if (action === "listar" || req.method === "GET") {
      const [{ data: banco }, { data: historial }] = await Promise.all([
        supabase
          .from("whatsapp_estados_banco")
          .select("*")
          .order("activo", { ascending: false })
          .order("id", { ascending: true }),
        supabase
          .from("whatsapp_estados_historial")
          .select("*")
          .eq("mes_clave", co.mesClave)
          .order("publicado_at", { ascending: false }),
      ]);
      const enviados = (historial || []).filter(
        (h: any) => h.estado_envio === "enviado",
      );
      return json({
        ok: true,
        mesClave: co.mesClave,
        publicadosMes: enviados.length,
        limiteMensual,
        restantesMes: Math.max(0, limiteMensual - enviados.length),
        estadosActivos: dbCfg.estados_activos !== false,
        totalBanco: (banco || []).length,
        banco: banco || [],
        historialMes: historial || [],
      });
    }

    if (action === "obtener_url_subida") {
      const storagePath = String(body?.storage_path || "").trim();
      if (
        !storagePath ||
        !storagePath.startsWith("renderizados/") ||
        !storagePath.toLowerCase().endsWith(".mp4") ||
        storagePath.includes("..")
      ) {
        return json(
          {
            error:
              "storage_path inválido: debe iniciar con renderizados/ y terminar en .mp4",
          },
          400,
        );
      }
      const { data: signed, error: signErr } = await supabase.storage
        .from("estados-whatsapp")
        .createSignedUploadUrl(storagePath);
      if (signErr) throw signErr;
      return json({
        ok: true,
        storagePath,
        signedUrl: signed?.signedUrl || "",
        token: signed?.token || "",
      });
    }

    if (action === "limpiar_antiguos") {
      const cleanup = await ejecutarAutoLimpieza({
        supabase,
        diasVigencia: Number(body?.dias_vigencia || 35),
        diasHistorial: Number(body?.dias_historial || 120),
        dryRun,
        ahora,
      });
      return json(cleanup);
    }

    if (action === "agregar") {
      const titulo = String(body?.titulo || "").trim();
      const producto = String(body?.producto || "SoftCreate POS").trim();
      const categoria = String(body?.categoria || "promocional_texto").trim();
      const texto = String(body?.texto || "").trim();
      const colorFondo = String(body?.color_fondo || "#111827").trim();
      const fuente = String(body?.fuente || "SANS_SERIF").trim();
      const mediaStoragePath = String(body?.media_storage_path || "").trim();
      let mediaPublicUrl = String(body?.media_public_url || "").trim();
      const mediaFilenameRaw = String(body?.media_filename || "").trim();
      const mediaFilename =
        categoria === "video" && mediaFilenameRaw
          ? ensureMp4FileName(mediaFilenameRaw)
          : mediaFilenameRaw;

      const subtipoVisual = String(body?.subtipo_visual || "").trim() || null;
      const modoVeronica = String(body?.modo_veronica || "").trim() || null;
      const audioFilename = String(body?.audio_filename || "").trim() || null;
      const duracionSeg =
        body?.duracion_seg !== undefined && body?.duracion_seg !== null
          ? Number(body.duracion_seg)
          : null;
      const storageBytes =
        body?.storage_bytes !== undefined && body?.storage_bytes !== null
          ? Number(body.storage_bytes)
          : null;
      const expiraEn = String(body?.expira_en || "").trim() || null;

      if (!titulo)
        return json({ error: "El campo titulo es obligatorio" }, 400);
      if (mediaStoragePath && !mediaPublicUrl) {
        const { data: pub } = supabase.storage
          .from("estados-whatsapp")
          .getPublicUrl(mediaStoragePath);
        mediaPublicUrl = pub?.publicUrl || "";
      }

      const { data: created, error: insErr } = await supabase
        .from("whatsapp_estados_banco")
        .insert({
          titulo,
          producto,
          categoria,
          texto: texto || null,
          color_fondo: colorFondo,
          fuente,
          media_storage_path: mediaStoragePath || null,
          media_public_url: mediaPublicUrl || null,
          media_filename: mediaFilename || null,
          subtipo_visual: subtipoVisual,
          modo_veronica: modoVeronica,
          audio_filename: audioFilename,
          duracion_seg: Number.isFinite(duracionSeg) ? duracionSeg : null,
          storage_bytes: Number.isFinite(storageBytes) ? storageBytes : null,
          expira_en: expiraEn,
          prioridad: Number(body?.prioridad || 1),
          activo: true,
        })
        .select("*")
        .single();
      if (insErr) throw insErr;
      return json({ ok: true, created });
    }

    if (action === "generar_con_ia" || action === "generar_y_publicar") {
      const publicarAhora =
        action === "generar_y_publicar"
          ? body?.publicar_ahora !== false
          : Boolean(body?.publicar_ahora);

      const [{ data: banco }, { data: historialMes }, { data: testimonios }] =
        await Promise.all([
          supabase
            .from("whatsapp_estados_banco")
            .select("id, titulo, texto, producto, categoria")
            .order("id", { ascending: true }),
          supabase
            .from("whatsapp_estados_historial")
            .select("*")
            .eq("mes_clave", co.mesClave)
            .order("publicado_at", { ascending: false }),
          supabase
            .from("softcreate_recomendaciones")
            .select("nombre_empresa, sistema, mensaje")
            .eq("es_testimonio_positivo", true)
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

      const enviadosMes = (historialMes || []).filter(
        (h: any) => h.estado_envio === "enviado",
      );
      if (publicarAhora && enviadosMes.length >= limiteMensual) {
        return json({
          ok: true,
          published: false,
          simulado: dryRun,
          reason: "MONTHLY_LIMIT_REACHED",
          mesClave: co.mesClave,
          publicadosMes: enviadosMes.length,
          limiteMensual,
          restantesMes: 0,
        });
      }

      const aiRouter = buildAiRouter(dbCfg);
      const generado = await generateAiWhatsAppStatus({
        aiRouter,
        producto: body?.producto || "",
        categoria: body?.categoria || "",
        tema: body?.tema || "",
        instrucciones: body?.instrucciones || "",
        titulosExistentes: (banco || []).map((b: any) => b.titulo),
        textosRecientes: (historialMes || []).map(
          (h: any) => h.contenido_enviado,
        ),
        testimoniosReales: testimonios || [],
      });

      let itemGuardado: any = {
        id: null,
        ...generado,
        veces_publicado: 0,
      };

      if (!dryRun) {
        const { data: inserted, error: insErr } = await supabase
          .from("whatsapp_estados_banco")
          .insert({
            titulo: generado.titulo,
            producto: generado.producto,
            categoria: generado.categoria,
            texto: generado.texto,
            color_fondo: generado.color_fondo,
            fuente: generado.fuente,
            prioridad: Number(body?.prioridad || 2),
            activo: true,
          })
          .select("*")
          .single();
        if (insErr) throw insErr;
        itemGuardado = inserted;
      }

      if (!publicarAhora) {
        return json({
          ok: true,
          createdByAi: true,
          published: false,
          simulado: dryRun,
          providerUsed: generado.providerUsed,
          created: itemGuardado,
        });
      }

      const mockLog: any[] = [];
      const greenClient = createGreenApiClient({
        apiUrl: greenCfg.apiUrl,
        mediaUrl: greenCfg.mediaUrl,
        idInstance: greenCfg.idInstance,
        apiTokenInstance: greenCfg.apiTokenInstance,
        mockMode: dryRun,
        mockLog,
      });

      const participants = Array.isArray(body?.participants)
        ? body.participants
        : [];
      const sendRes = await greenClient.sendTextStatus({
        message: itemGuardado.texto,
        backgroundColor: itemGuardado.color_fondo || "#111827",
        font: itemGuardado.fuente || "SANS_SERIF",
        participants,
      });

      if (!dryRun) {
        await supabase.from("whatsapp_estados_historial").insert({
          id_estado_banco: itemGuardado.id,
          mes_clave: co.mesClave,
          categoria: itemGuardado.categoria,
          producto: itemGuardado.producto,
          contenido_enviado: itemGuardado.texto || itemGuardado.titulo,
          greenapi_id_message: sendRes.idMessage || null,
          simulado: false,
          estado_envio: sendRes.ok ? "enviado" : "error",
          detalle_error: sendRes.ok ? null : sendRes.error,
        });
        if (sendRes.ok && itemGuardado.id) {
          await supabase
            .from("whatsapp_estados_banco")
            .update({
              veces_publicado: 1,
              ultimo_publicado_en: new Date().toISOString(),
            })
            .eq("id", itemGuardado.id);
        }
      }

      return json({
        ok: sendRes.ok,
        createdByAi: true,
        providerUsed: generado.providerUsed,
        published: sendRes.ok,
        simulado: dryRun,
        mesClave: co.mesClave,
        publicadosMesAntes: enviadosMes.length,
        publicadosMesDespues:
          sendRes.ok && !dryRun ? enviadosMes.length + 1 : enviadosMes.length,
        limiteMensual,
        selected: {
          id: itemGuardado.id,
          titulo: itemGuardado.titulo,
          producto: itemGuardado.producto,
          categoria: itemGuardado.categoria,
          texto: itemGuardado.texto,
          colorFondo: itemGuardado.color_fondo,
          fuente: itemGuardado.fuente,
        },
        greenApiResult: sendRes,
        ...(dryRun ? { mockLog } : {}),
      });
    }

    if (dbCfg.estados_activos === false && !body?.forzar) {
      return json({
        ok: true,
        skipped: true,
        reason: "ESTADOS_PAUSADOS_EN_CONFIG",
      });
    }

    const [{ data: banco, error: bErr }, { data: historialMes, error: hErr }] =
      await Promise.all([
        supabase
          .from("whatsapp_estados_banco")
          .select("*")
          .eq("activo", true)
          .order("id", { ascending: true }),
        supabase
          .from("whatsapp_estados_historial")
          .select("*")
          .eq("mes_clave", co.mesClave)
          .order("publicado_at", { ascending: false }),
      ]);

    if (bErr) throw bErr;
    if (hErr) throw hErr;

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
      limiteMensual,
      ahora,
    });

    if (!decision.canPublish || !decision.selected) {
      if (!dryRun && decision.reason === "MONTHLY_LIMIT_REACHED") {
        await supabase.from("whatsapp_estados_historial").insert({
          mes_clave: co.mesClave,
          categoria: "sistema",
          producto: "SoftCreate",
          contenido_enviado: "Límite mensual de 100 estados alcanzado",
          simulado: false,
          estado_envio: "omitido_limite",
        });
      }
      return json({
        ok: true,
        published: false,
        simulado: dryRun,
        ...decision,
      });
    }

    let item = decision.selected;
    let createdByAi = false;
    let aiProviderUsed: string | null = null;
    const hayVideoVigente = Boolean(decision.prioritizedVideo);

    if (body?.id_estado) {
      const found = bancoNormalizado.find(
        (b: any) => Number(b.id) === Number(body.id_estado),
      );
      if (found) item = found;
    } else if (
      !hayVideoVigente &&
      !body?.usar_banco_solo &&
      !dbCfg.ai_paused_by_credit_alert &&
      (Boolean(body?.crear_con_ia) ||
        (!dryRun &&
          (bancoNormalizado.every(
            (b: any) => Number(b.veces_publicado || 0) > 0,
          ) ||
            (decision.publicadosMes > 0 && decision.publicadosMes % 3 === 0))))
    ) {
      try {
        const lastProd = historialMes?.[0]?.producto || "";
        const nextProd =
          body?.producto ||
          (lastProd === "SoftCreate POS"
            ? "SoftBook"
            : lastProd === "SoftBook"
              ? "SoftCreate POS"
              : "");
        const { data: testimonios } = await supabase
          .from("softcreate_recomendaciones")
          .select("nombre_empresa, sistema, mensaje")
          .eq("es_testimonio_positivo", true)
          .order("created_at", { ascending: false })
          .limit(4);

        const aiRouter = buildAiRouter(dbCfg);
        const generado = await generateAiWhatsAppStatus({
          aiRouter,
          producto: nextProd,
          tema: body?.tema || "",
          instrucciones: body?.instrucciones || "",
          titulosExistentes: bancoNormalizado.map((b: any) => b.titulo),
          textosRecientes: (historialMes || []).map(
            (h: any) => h.contenido_enviado,
          ),
          testimoniosReales: testimonios || [],
        });

        aiProviderUsed = generado.providerUsed;
        createdByAi = true;

        if (!dryRun) {
          const { data: inserted } = await supabase
            .from("whatsapp_estados_banco")
            .insert({
              titulo: generado.titulo,
              producto: generado.producto,
              categoria: generado.categoria,
              texto: generado.texto,
              color_fondo: generado.color_fondo,
              fuente: generado.fuente,
              prioridad: 2,
              activo: true,
            })
            .select("*")
            .single();
          if (inserted) item = inserted;
        } else {
          item = { id: null, ...generado, veces_publicado: 0 };
        }
      } catch {
        createdByAi = false;
      }
    }

    const mockLog: any[] = [];
    const greenClient = createGreenApiClient({
      apiUrl: greenCfg.apiUrl,
      mediaUrl: greenCfg.mediaUrl,
      idInstance: greenCfg.idInstance,
      apiTokenInstance: greenCfg.apiTokenInstance,
      mockMode: dryRun,
      mockLog,
    });

    const participants = Array.isArray(body?.participants)
      ? body.participants
      : [];
    let sendRes: any;

    if (item.categoria === "imagen" || item.categoria === "video") {
      const rawFileName =
        item.media_filename ||
        item.media_storage_path?.split("/").pop() ||
        (item.categoria === "video"
          ? "estado_softcreate.mp4"
          : "estado_softcreate.jpg");
      const fileName =
        item.categoria === "video"
          ? ensureMp4FileName(rawFileName)
          : rawFileName;

      sendRes = await greenClient.sendMediaStatus({
        urlFile: item.media_public_url,
        fileName,
        caption: item.texto || "",
        participants,
      });
    } else {
      sendRes = await greenClient.sendTextStatus({
        message: item.texto,
        backgroundColor: item.color_fondo || "#111827",
        font: item.fuente || "SANS_SERIF",
        participants,
      });
    }

    if (!dryRun) {
      await supabase.from("whatsapp_estados_historial").insert({
        id_estado_banco: item.id || null,
        mes_clave: co.mesClave,
        categoria: item.categoria,
        producto: item.producto,
        subtipo_visual: item.subtipo_visual || null,
        modo_veronica: item.modo_veronica || null,
        audio_filename: item.audio_filename || null,
        duracion_seg: item.duracion_seg || null,
        contenido_enviado: item.texto || item.titulo,
        media_url: item.media_public_url || null,
        greenapi_id_message: sendRes.idMessage || null,
        simulado: false,
        estado_envio: sendRes.ok ? "enviado" : "error",
        detalle_error: sendRes.ok ? null : sendRes.error,
      });

      if (sendRes.ok && item.id) {
        await supabase
          .from("whatsapp_estados_banco")
          .update({
            veces_publicado: Number(item.veces_publicado || 0) + 1,
            ultimo_publicado_en: new Date().toISOString(),
          })
          .eq("id", item.id);
      }
    }

    let autoLimpieza: any = null;
    const debeLimpiar =
      body?.limpiar === true ||
      (!dryRun &&
        decision.publicadosMes > 0 &&
        decision.publicadosMes % 10 === 0);
    if (debeLimpiar) {
      try {
        autoLimpieza = await ejecutarAutoLimpieza({
          supabase,
          diasVigencia: Number(body?.dias_vigencia || 35),
          diasHistorial: Number(body?.dias_historial || 120),
          dryRun,
          ahora,
        });
      } catch (cleanErr: any) {
        autoLimpieza = {
          ok: false,
          error: cleanErr?.message || String(cleanErr),
        };
      }
    }

    return json({
      ok: sendRes.ok,
      published: sendRes.ok,
      createdByAi,
      ...(aiProviderUsed ? { providerUsed: aiProviderUsed } : {}),
      simulado: dryRun,
      mesClave: co.mesClave,
      publicadosMesAntes: decision.publicadosMes,
      publicadosMesDespues:
        sendRes.ok && !dryRun
          ? decision.publicadosMes + 1
          : decision.publicadosMes,
      limiteMensual,
      prioritizedVideo: hayVideoVigente,
      selected: {
        id: item.id,
        titulo: item.titulo,
        producto: item.producto,
        categoria: item.categoria,
        subtipoVisual: item.subtipo_visual || null,
        modoVeronica: item.modo_veronica || null,
        audioFilename: item.audio_filename || null,
        duracionSeg: item.duracion_seg || null,
        mediaFilename: item.media_filename || null,
        texto: item.texto,
        colorFondo: item.color_fondo,
        fuente: item.fuente,
      },
      greenApiResult: sendRes,
      ...(autoLimpieza ? { autoLimpieza } : {}),
      ...(dryRun ? { mockLog } : {}),
    });
  } catch (err: any) {
    return json(
      { error: err?.message || "Error interno en publicar-estados-whatsapp" },
      500,
    );
  }
});
