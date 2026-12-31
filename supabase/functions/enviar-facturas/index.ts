import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { SOFTCREATE_LOGO_PNG_BASE64 } from "./logo.ts";
import {
  calcularFacturacionEmpresasCiclo,
  calcularVentanaCiclo20a20,
  construirMensajeWhatsappFacturacion,
  formatCOP,
  formatDateOnly,
  PLANES_SUSCRIPCION,
  sanitizePdfText,
} from "../_shared/billing_engine.js";
import {
  base64ToUint8Array,
  buildFacturaSoftCreatePdf,
  uint8ArrayToBase64,
} from "../_shared/factura_pdf.ts";
import { buildFacturaEmailHtml } from "../_shared/factura_email.js";
import {
  createGreenApiClient,
  resolveGreenApiConfig,
} from "../_shared/greenapi.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

function buildHtmlCorreo({
  emp,
  numeroFactura,
  tipoEvento,
  logoPublicUrl,
  nequiDestino,
  veronicaPhone,
}: {
  emp: any;
  numeroFactura: string;
  tipoEvento: string;
  logoPublicUrl: string;
  nequiDestino: string;
  veronicaPhone: string;
}) {
  return buildFacturaEmailHtml({
    emp,
    numeroFactura,
    tipoEvento,
    logoPublicUrl,
    nequiDestino,
    veronicaPhone,
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    let reqBody: any = {};
    try {
      if (req.method === "POST") {
        reqBody = await req.json();
      }
    } catch {
      reqBody = {};
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseKey);

    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";
    const greenCfg = await resolveGreenApiConfig({
      supabase,
      getEnv: (k: string) => Deno.env.get(k) ?? "",
    });

    if (reqBody?.action === "auditar_resend") {
      const providedTok = String(reqBody?.audit_token || "").trim();
      if (!greenCfg.webhookToken || providedTok !== greenCfg.webhookToken) {
        return new Response(JSON.stringify({ error: "No autorizado" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        });
      }
      if (!resendKey) {
        return new Response(
          JSON.stringify({ error: "RESEND_API_KEY no configurada" }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 500,
          },
        );
      }
      const listRes = await fetch("https://api.resend.com/emails?limit=50", {
        headers: { Authorization: `Bearer ${resendKey}` },
      });
      const listJson = await listRes.json().catch(() => ({}));
      const items = Array.isArray(listJson?.data)
        ? listJson.data.map((e: any) => ({
            id: e.id,
            to: e.to,
            subject: e.subject,
            created_at: e.created_at,
            last_event: e.last_event,
          }))
        : [];
      return new Response(
        JSON.stringify({
          ok: listRes.ok,
          status: listRes.status,
          count: items.length,
          emails: items,
          rawError: listRes.ok ? null : listJson,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        },
      );
    }

    const dryRun = Boolean(reqBody?.dry_run || reqBody?.simular);
    const soloEmpresaId = reqBody?.id_empresa
      ? Number(reqBody.id_empresa)
      : null;
    const omitirCorreo = Boolean(reqBody?.omitir_correo);
    const omitirWhatsapp = Boolean(reqBody?.omitir_whatsapp);
    const forzarEnvio = Boolean(reqBody?.forzar_envio);
    const fechaSimulada = reqBody?.fecha_simulada
      ? new Date(String(reqBody.fecha_simulada))
      : new Date();

    const ventana = calcularVentanaCiclo20a20(fechaSimulada);
    const tipoEvento =
      String(reqBody?.tipo_evento || "").trim() ||
      (ventana.accionDia !== "consulta"
        ? ventana.accionDia
        : "emitir_y_enviar_dia_20");

    let empresasQuery = supabase
      .from("empresa")
      .select("id, nombre, correo, id_fiscal, telefono_celular")
      .not("correo", "is", null);
    if (soloEmpresaId) {
      empresasQuery = empresasQuery.eq("id", soloEmpresaId);
    }

    const [
      resEmpresas,
      resSucursales,
      resSusc,
      resFacturasCiclo,
      resMetricasBd,
    ] = await Promise.all([
      empresasQuery,
      supabase
        .from("sucursales")
        .select(
          "id, id_empresa, caja(id, fecha_creacion), almacenes(id), asignacion_sucursal(id_usuario, usuarios(id, telefono))",
        ),
      supabase.from("empresa_suscripciones").select("*"),
      supabase
        .from("suscripcion_facturas")
        .select("*")
        .eq("periodo_clave", ventana.periodoClave)
        .neq("estado", "anulada"),
      supabase.rpc("obtener_metricas_consumo_bd_ciclo", {
        _fecha_inicio: ventana.periodoInicio,
        _fecha_fin: ventana.periodoFin,
      }),
    ]);

    if (resEmpresas.error) throw resEmpresas.error;
    const metricasBd = !resMetricasBd.error ? resMetricasBd.data : null;

    const empresasRaw = (resEmpresas.data || []).filter((e: any) => {
      if (!e?.correo || !String(e.correo).trim().includes("@")) return false;
      if (!soloEmpresaId && !reqBody?.incluir_genericas) {
        const nom = String(e.nombre || "")
          .trim()
          .toLowerCase();
        const tel = String(e.telefono_celular || "").replace(/\D/g, "");
        if ((nom === "generica" || nom === "genericaaa") && tel.length < 10) {
          return false;
        }
      }
      return true;
    });

    const ventasSinteticas: any[] = [];
    const sucursalesConCierres: any[] = (resSucursales.data || []).map(
      (s: any) => ({
        ...s,
        caja: (Array.isArray(s.caja) ? s.caja : []).map((c: any) => ({
          ...c,
          cierrecaja: [],
        })),
      }),
    );

    const inicioTs = `${ventana.periodoInicio} 00:00:00`;
    const finTs = `${ventana.periodoFin} 23:59:59`;

    for (const emp of empresasRaw) {
      const idEmp = Number(emp.id);
      const sucsEmp = sucursalesConCierres.filter(
        (s: any) => Number(s.id_empresa) === idEmp,
      );
      const cajaIds = sucsEmp.flatMap((s: any) =>
        s.caja.map((c: any) => Number(c.id)),
      );

      const [resVCount, resCCount] = await Promise.all([
        supabase
          .from("ventas")
          .select("id", { count: "exact", head: true })
          .eq("id_empresa", idEmp)
          .neq("estado", "pendiente")
          .gte("fecha", inicioTs)
          .lte("fecha", finTs),
        cajaIds.length > 0
          ? supabase
              .from("cierrecaja")
              .select("id", { count: "exact", head: true })
              .in("id_caja", cajaIds)
              .gte("fechainicio", inicioTs)
              .lte("fechainicio", finTs)
          : Promise.resolve({ count: 0 }),
      ]);

      const vCount = Number(resVCount.count || 0);
      for (let i = 0; i < vCount; i++) {
        ventasSinteticas.push({
          id: i + 1,
          id_empresa: idEmp,
          fecha: `${ventana.periodoFin} 12:00:00`,
          estado: "confirmada",
          monto_total: 0,
        });
      }

      const cCount = Number(resCCount.count || 0);
      if (cCount > 0 && sucsEmp[0]?.caja?.[0]) {
        for (let i = 0; i < cCount; i++) {
          sucsEmp[0].caja[0].cierrecaja.push({
            id: i + 1,
            fechainicio: `${ventana.periodoFin} 12:00:00`,
          });
        }
      }
    }

    const suscripcionesMap = new Map<number, any>();
    for (const s of resSusc.data || []) {
      suscripcionesMap.set(Number(s.id_empresa), s);
    }

    const facturasExistentesMap = new Map<number, any>();
    for (const f of resFacturasCiclo.data || []) {
      facturasExistentesMap.set(Number(f.id_empresa), f);
    }

    let logoPublicUrl = "";
    try {
      const logoBytes = base64ToUint8Array(SOFTCREATE_LOGO_PNG_BASE64);
      const storagePath = "branding/softcreate-logo.png";
      await supabase.storage.from("imagenes").upload(storagePath, logoBytes, {
        contentType: "image/png",
        cacheControl: "3600",
        upsert: true,
      });
      const { data: pubData } = supabase.storage
        .from("imagenes")
        .getPublicUrl(storagePath);
      if (pubData?.publicUrl) logoPublicUrl = pubData.publicUrl;
    } catch {}

    const mockLog: any[] = [];
    const greenClient = createGreenApiClient({
      apiUrl: greenCfg.apiUrl,
      mediaUrl: greenCfg.mediaUrl,
      idInstance: greenCfg.idInstance,
      apiTokenInstance: greenCfg.apiTokenInstance,
      mockMode: dryRun,
      mockLog,
    });

    const empresasCalculadas = calcularFacturacionEmpresasCiclo({
      empresasRaw,
      ventasAll: ventasSinteticas,
      sucursalesAll: sucursalesConCierres,
      suscripcionesMap,
      metricasBd,
      fechaReferencia: fechaSimulada,
    });

    const fechaEmisionStr = formatDateOnly(ventana.fechaHoyColombia);
    const resumen: any[] = [];

    for (const emp of empresasCalculadas) {
      if (emp.cubiertaPorPlanPrepagado && !forzarEnvio) {
        resumen.push({
          id: emp.id,
          empresa: emp.nombre,
          accion: "omitida_plan_prepagado",
          planActual: emp.planActual,
          pagadoHasta: emp.pagadoHasta,
          correoEnviado: false,
          whatsappEnviado: false,
        });
        continue;
      }

      let facturaRow = facturasExistentesMap.get(emp.id) || null;

      if (
        facturaRow &&
        ["pagada", "mes_gratis"].includes(facturaRow.estado) &&
        tipoEvento !== "emitir_y_enviar_dia_20" &&
        !forzarEnvio
      ) {
        resumen.push({
          id: emp.id,
          empresa: emp.nombre,
          numeroFactura: facturaRow.numero_factura,
          estadoFactura: facturaRow.estado,
          accion: "omitida_ya_pagada_o_gratis",
          correoEnviado: false,
          whatsappEnviado: false,
        });
        continue;
      }

      const suscEmp = suscripcionesMap.get(emp.id) || null;
      const tieneProrrogaVigente = Boolean(
        suscEmp?.prorroga_hasta &&
        String(suscEmp.prorroga_hasta).slice(0, 10) >= ventana.fechaHoyColombia,
      );

      if (
        tieneProrrogaVigente &&
        (tipoEvento === "corte_servicio_dia_2" ||
          tipoEvento === "alerta_suspension_dia_2") &&
        !forzarEnvio
      ) {
        resumen.push({
          id: emp.id,
          empresa: emp.nombre,
          accion: "omitida_prorroga_vigente",
          prorrogaHasta: suscEmp.prorroga_hasta,
          correoEnviado: false,
          whatsappEnviado: false,
        });
        continue;
      }

      if (!forzarEnvio && facturaRow) {
        const yaEnviadoHito =
          (tipoEvento === "emitir_y_enviar_dia_20" &&
            Boolean(facturaRow.envio_dia_20_at)) ||
          (tipoEvento === "recordatorio_dia_25" &&
            Boolean(facturaRow.envio_dia_25_at)) ||
          (tipoEvento === "recordatorio_dia_28" &&
            Boolean(facturaRow.envio_dia_28_at)) ||
          (tipoEvento === "aviso_limite_dia_1" &&
            Boolean(facturaRow.aviso_limite_dia_1_at)) ||
          ((tipoEvento === "corte_servicio_dia_2" ||
            tipoEvento === "alerta_suspension_dia_2") &&
            Boolean(facturaRow.aviso_suspension_dia_2_at));

        if (yaEnviadoHito) {
          resumen.push({
            id: emp.id,
            empresa: emp.nombre,
            numeroFactura: facturaRow.numero_factura,
            accion: `omitida_hito_ya_enviado_${tipoEvento}`,
            correoEnviado: false,
            whatsappEnviado: false,
          });
          continue;
        }
      }

      const numeroFactura =
        facturaRow?.numero_factura ||
        `SC-${ventana.periodoClave.replace("-", "")}-${emp.id}`;

      const empFactura = facturaRow
        ? {
            ...emp,
            planFacturado: facturaRow.plan,
            mesFacturado:
              facturaRow.mes_facturado ||
              facturaRow.desglose_json?.mesFacturadoNombre ||
              emp.mesFacturado,
            periodoInicio: facturaRow.periodo_inicio,
            periodoFin: facturaRow.periodo_fin,
            fechaVencimiento: facturaRow.fecha_vencimiento,
            tarifaMensualCalculada: Number(facturaRow.tarifa_mensual_cop),
            descuentoPct: Number(facturaRow.descuento_pct),
            descuentoCop: Number(facturaRow.descuento_cop),
            totalAPagar: Number(facturaRow.saldo_pendiente_cop),
            esMesGratis: Boolean(facturaRow.es_mes_gratis),
            desglose: facturaRow.desglose_json || emp.desglose,
            indiceConsumoPct:
              facturaRow.desglose_json?.indicePct ?? emp.indiceConsumoPct,
          }
        : emp;

      const pdfBytes = await buildFacturaSoftCreatePdf({
        numeroFactura,
        empresaNombre: empFactura.nombre,
        empresaCorreo: empFactura.correo,
        empresaIdFiscal: empFactura.id_fiscal,
        fechaCreacionStr: empFactura.fechaCreacionStr,
        diasAntiguedad: empFactura.diasAntiguedad,
        esMesGratis: empFactura.esMesGratis,
        planKey: empFactura.planFacturado || "mensual",
        mesFacturado: empFactura.mesFacturado,
        periodoInicio: empFactura.periodoInicio,
        periodoFin: empFactura.periodoFin,
        fechaEmision: fechaEmisionStr,
        fechaVencimiento: empFactura.fechaVencimiento,
        tarifaMensualCop: empFactura.tarifaMensualCalculada,
        descuentoPct: empFactura.descuentoPct,
        descuentoCop: empFactura.descuentoCop,
        totalCop: empFactura.totalAPagar,
        desglose: empFactura.desglose,
        pagado: false,
        nequiDestino: greenCfg.nequiDestino,
      });

      const safeNombre = sanitizePdfText(empFactura.nombre)
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .replace(/_+/g, "_");
      const nombreArchivoPdf = `Factura_${numeroFactura}_${safeNombre}.pdf`;
      const storagePath = `facturas/${ventana.periodoClave}/${nombreArchivoPdf}`;

      if (!dryRun) {
        await supabase.from("empresa_suscripciones").upsert(
          {
            id_empresa: emp.id,
            plan_actual: emp.planActual,
            estado: empFactura.esMesGratis
              ? "mes_gratis"
              : tipoEvento === "corte_servicio_dia_2" ||
                  tipoEvento === "alerta_suspension_dia_2"
                ? "alerta_suspension"
                : "pendiente_pago",
            fecha_inicio_servicio: emp.fechaCreacionIso,
            tarifa_mensual_base_cop: empFactura.tarifaMensualCalculada,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id_empresa" },
        );

        try {
          await supabase.storage
            .from("facturas-comprobantes")
            .upload(storagePath, pdfBytes, {
              contentType: "application/pdf",
              upsert: true,
            });
        } catch {}

        if (!facturaRow) {
          const { data: inserted, error: insErr } = await supabase
            .from("suscripcion_facturas")
            .insert({
              numero_factura: numeroFactura,
              id_empresa: emp.id,
              tipo_factura: "ciclo_mensual",
              plan: empFactura.planFacturado || "mensual",
              meses_cubiertos: empFactura.mesesCubiertos || 1,
              periodo_clave: ventana.periodoClave,
              mes_facturado:
                empFactura.mesFacturado || ventana.mesFacturadoNombre,
              periodo_inicio: empFactura.periodoInicio,
              periodo_fin: empFactura.periodoFin,
              fecha_emision: ventana.fechaHoyColombia,
              fecha_vencimiento: empFactura.fechaVencimiento,
              tarifa_mensual_cop: empFactura.tarifaMensualCalculada,
              descuento_pct: empFactura.descuentoPct,
              descuento_cop: empFactura.descuentoCop,
              total_cop: empFactura.totalAPagar,
              saldo_pendiente_cop: empFactura.totalAPagar,
              es_mes_gratis: empFactura.esMesGratis,
              estado: empFactura.esMesGratis ? "mes_gratis" : "pendiente",
              desglose_json: empFactura.desglose,
              pdf_storage_path: storagePath,
            })
            .select("*")
            .single();
          if (!insErr && inserted) facturaRow = inserted;
        }
      }

      let correoEnviado = false;
      const htmlBody = buildHtmlCorreo({
        emp: empFactura,
        numeroFactura,
        tipoEvento,
        logoPublicUrl,
        nequiDestino: greenCfg.nequiDestino,
        veronicaPhone: greenCfg.agentPhone,
      });
      const mesSubj = empFactura.mesFacturado || ventana.mesFacturadoNombre;
      const subject =
        tipoEvento === "corte_servicio_dia_2" ||
        tipoEvento === "alerta_suspension_dia_2"
          ? `⛔ Servicio suspendido día 2 — Mes ${mesSubj} (${numeroFactura}) | ${empFactura.nombre}`
          : tipoEvento === "aviso_limite_dia_1"
            ? `⚠️ Últimas 24 horas: Fecha límite de pago hoy día 1 — Mes ${mesSubj} (${numeroFactura}) | ${empFactura.nombre}`
            : empFactura.esMesGratis
              ? `Factura ${mesSubj} SoftCreate POS — ¡Primer Mes Gratis! ($ 0,00 COP) | ${empFactura.nombre}`
              : `Factura ${mesSubj} SoftCreate POS (${formatCOP(empFactura.totalAPagar, { incluirCentavos: true })} COP) | ${empFactura.nombre}`;

      if (!omitirCorreo && !dryRun && resendKey) {
        const resEmail = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Facturación SoftCreate <facturacion@softcreatepos.com>",
            to: empFactura.correo,
            subject,
            html: htmlBody,
            attachments: [
              {
                filename: nombreArchivoPdf,
                content: uint8ArrayToBase64(pdfBytes),
              },
            ],
          }),
        });
        correoEnviado = resEmail.ok;
      } else if (!omitirCorreo && dryRun) {
        correoEnviado = true;
      }

      const mensajeWhatsapp = construirMensajeWhatsappFacturacion({
        emp: empFactura,
        numeroFactura,
        tipoEvento,
        nequiDestino: greenCfg.nequiDestino,
      });

      let whatsappEnviado = false;
      let whatsappDetalle = empFactura.telefono
        ? "Pendiente"
        : "Sin teléfono registrado";

      if (!omitirWhatsapp && empFactura.telefono) {
        const sendRes = await greenClient.sendFileByUpload({
          toPhone: empFactura.telefono,
          fileBytes: pdfBytes,
          mimeType: "application/pdf",
          fileName: nombreArchivoPdf,
          caption: mensajeWhatsapp,
        });
        if (sendRes.ok) {
          whatsappEnviado = true;
          whatsappDetalle = dryRun
            ? `Simulado a +${empFactura.telefono} (${sendRes.idMessage})`
            : `Enviado vía Green API a +${empFactura.telefono} (${sendRes.idMessage})`;
        } else {
          let fallbackOk = false;
          if (!dryRun) {
            const { data: signed } = await supabase.storage
              .from("facturas-comprobantes")
              .createSignedUrl(storagePath, 900);
            if (signed?.signedUrl) {
              const urlRes = await greenClient.sendFileByUrl({
                toPhone: empFactura.telefono,
                urlFile: signed.signedUrl,
                fileName: nombreArchivoPdf,
                caption: mensajeWhatsapp,
              });
              if (urlRes.ok) {
                fallbackOk = true;
                whatsappEnviado = true;
                whatsappDetalle = `Enviado vía Green API URL a +${empFactura.telefono} (${urlRes.idMessage})`;
              }
            }
          }
          if (!fallbackOk) {
            whatsappDetalle = `Error Green API: ${sendRes.error}`;
          }
        }
      }

      if (!dryRun && facturaRow?.id && (correoEnviado || whatsappEnviado)) {
        const nowIso = new Date().toISOString();
        const patch: Record<string, any> = { updated_at: nowIso };
        if (tipoEvento === "emitir_y_enviar_dia_20")
          patch.envio_dia_20_at = nowIso;
        if (tipoEvento === "recordatorio_dia_25")
          patch.envio_dia_25_at = nowIso;
        if (tipoEvento === "recordatorio_dia_28")
          patch.envio_dia_28_at = nowIso;
        if (tipoEvento === "aviso_limite_dia_1")
          patch.aviso_limite_dia_1_at = nowIso;
        if (
          tipoEvento === "corte_servicio_dia_2" ||
          tipoEvento === "alerta_suspension_dia_2"
        )
          patch.aviso_suspension_dia_2_at = nowIso;

        await supabase
          .from("suscripcion_facturas")
          .update(patch)
          .eq("id", facturaRow.id);
      }

      resumen.push({
        id: emp.id,
        empresa: empFactura.nombre,
        numeroFactura,
        periodo: `${empFactura.periodoInicio} a ${empFactura.periodoFin}`,
        tipoEvento,
        esMesGratis: empFactura.esMesGratis,
        plan: empFactura.planFacturado,
        indiceConsumoPct: empFactura.indiceConsumoPct,
        tarifaMensualCop: empFactura.tarifaMensualCalculada,
        totalAPagar: empFactura.totalAPagar,
        correoEnviado,
        whatsappEnviado,
        whatsappDetalle,
        simulado: dryRun,
        ...(dryRun && reqBody?.incluir_html_preview
          ? { htmlPreview: htmlBody }
          : {}),
      });
    }

    return new Response(
      JSON.stringify({
        ok: true,
        simulado: dryRun,
        ventana,
        tipoEvento,
        totalProcesadas: resumen.length,
        facturas: resumen,
        ...(dryRun ? { mockWhatsappLog: mockLog } : {}),
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: err?.message || "Error interno en enviar-facturas",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
});
