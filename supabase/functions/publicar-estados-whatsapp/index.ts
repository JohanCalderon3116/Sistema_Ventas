// =============================================================================
// Edge Function: publicar-estados-whatsapp
// Publica automáticamente estados promocionales de SoftCreate POS y SoftBook
// vía Green API (sendTextStatus / sendMediaStatus), rotando inteligentemente
// textos, testimonios, imágenes y videos, creando nuevos estados originales
// con IA (Gemini + respaldo Groq) y respetando estrictamente el límite 100/mes.
// =============================================================================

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

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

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
    const ahora = body?.fecha_simulada ? new Date(String(body.fecha_simulada)) : new Date();
    const co = obtenerFechaColombia(ahora);
    const dryRun = Boolean(body?.dry_run || body?.simular);
    const action = String(body?.action || "publicar").trim().toLowerCase();

    // Acción 1: Listar banco + cuota mensual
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
      const enviados = (historial || []).filter((h: any) => h.estado_envio === "enviado");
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

    // Acción 2: Agregar un nuevo estado manual (texto, testimonio, imagen o video)
    if (action === "agregar") {
      const titulo = String(body?.titulo || "").trim();
      const producto = String(body?.producto || "SoftCreate POS").trim();
      const categoria = String(body?.categoria || "promocional_texto").trim();
      const texto = String(body?.texto || "").trim();
      const colorFondo = String(body?.color_fondo || "#111827").trim();
      const fuente = String(body?.fuente || "SANS_SERIF").trim();
      const mediaStoragePath = String(body?.media_storage_path || "").trim();
      let mediaPublicUrl = String(body?.media_public_url || "").trim();
      const mediaFilename = String(body?.media_filename || "").trim();

      if (!titulo) return json({ error: "El campo titulo es obligatorio" }, 400);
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
          prioridad: Number(body?.prioridad || 1),
          activo: true,
        })
        .select("*")
        .single();
      if (insErr) throw insErr;
      return json({ ok: true, created });
    }

    // Acción 3: Generar un estado nuevo con IA (y opcionalmente publicarlo de inmediato)
    if (action === "generar_con_ia" || action === "generar_y_publicar") {
      const publicarAhora =
        action === "generar_y_publicar"
          ? body?.publicar_ahora !== false
          : Boolean(body?.publicar_ahora);

      const [{ data: banco }, { data: historialMes }, { data: testimonios }] =
        await Promise.all([
          supabase.from("whatsapp_estados_banco").select("id, titulo, texto, producto, categoria").order("id", { ascending: true }),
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
        textosRecientes: (historialMes || []).map((h: any) => h.contenido_enviado),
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

      const participants = Array.isArray(body?.participants) ? body.participants : [];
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
        publicadosMesDespues: sendRes.ok && !dryRun ? enviadosMes.length + 1 : enviadosMes.length,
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

    // Acción 4 (default): Publicar siguiente estado (rotación inteligente + auto-creación IA + límite 100/mes)
    if (dbCfg.estados_activos === false && !body?.forzar) {
      return json({ ok: true, skipped: true, reason: "ESTADOS_PAUSADOS_EN_CONFIG" });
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

    // Resolver media_public_url automáticamente para ítems subidos al bucket estados-whatsapp
    const bancoNormalizado = (banco || []).map((item: any) => {
      if ((item.categoria === "imagen" || item.categoria === "video") && !item.media_public_url && item.media_storage_path) {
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

    // Permitir elegir un estado específico por ID si se solicitó
    if (body?.id_estado) {
      const found = bancoNormalizado.find(
        (b: any) => Number(b.id) === Number(body.id_estado),
      );
      if (found) item = found;
    } else if (
      !body?.usar_banco_solo &&
      !dbCfg.ai_paused_by_credit_alert &&
      (Boolean(body?.crear_con_ia) ||
        (!dryRun &&
          (bancoNormalizado.every((b: any) => Number(b.veces_publicado || 0) > 0) ||
            (decision.publicadosMes > 0 && decision.publicadosMes % 3 === 0))))
    ) {
      // Auto-crear un estado fresco con IA periódicamente o cuando el banco ya dio una vuelta completa,
      // con respaldo silencioso al ítem seleccionado del banco si la IA no responde.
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
          textosRecientes: (historialMes || []).map((h: any) => h.contenido_enviado),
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
        // Fallback seguro: publicar el ítem elegido por selectNextWhatsAppStatus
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

    const participants = Array.isArray(body?.participants) ? body.participants : [];
    let sendRes: any;

    if (item.categoria === "imagen" || item.categoria === "video") {
      const fileName =
        item.media_filename ||
        item.media_storage_path?.split("/").pop() ||
        (item.categoria === "video" ? "estado_softcreate.mp4" : "estado_softcreate.jpg");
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

    return json({
      ok: sendRes.ok,
      published: sendRes.ok,
      createdByAi,
      ...(aiProviderUsed ? { providerUsed: aiProviderUsed } : {}),
      simulado: dryRun,
      mesClave: co.mesClave,
      publicadosMesAntes: decision.publicadosMes,
      publicadosMesDespues: sendRes.ok && !dryRun ? decision.publicadosMes + 1 : decision.publicadosMes,
      limiteMensual,
      selected: {
        id: item.id,
        titulo: item.titulo,
        producto: item.producto,
        categoria: item.categoria,
        texto: item.texto,
        colorFondo: item.color_fondo,
        fuente: item.fuente,
      },
      greenApiResult: sendRes,
      ...(dryRun ? { mockLog } : {}),
    });
  } catch (err: any) {
    return json(
      { error: err?.message || "Error interno en publicar-estados-whatsapp" },
      500,
    );
  }
});
