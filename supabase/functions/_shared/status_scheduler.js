// =============================================================================
// Motor de Rotación Inteligente y Control Mensual de Estados de WhatsApp
// (Límite estricto Green API: máximo 100 estados por mes calendario).
// Rota entre textos promocionales, testimonios, imágenes y videos sin repetir
// seguido y alternando entre SoftCreate POS y SoftBook.
// =============================================================================

import { obtenerFechaColombia } from "./billing_engine.js";

export const MAX_ESTADOS_POR_MES = 100;

export function selectNextWhatsAppStatus({
  banco = [],
  historialMes = [],
  limiteMensual = MAX_ESTADOS_POR_MES,
  ahora = new Date(),
} = {}) {
  const cap = Math.min(MAX_ESTADOS_POR_MES, Math.max(1, Number(limiteMensual) || MAX_ESTADOS_POR_MES));
  const co = obtenerFechaColombia(ahora);

  const enviadosMes = (historialMes || []).filter(
    (h) => h.mes_clave === co.mesClave && h.estado_envio === "enviado",
  );
  const publicadosMes = enviadosMes.length;

  if (publicadosMes >= cap) {
    return {
      canPublish: false,
      reason: "MONTHLY_LIMIT_REACHED",
      mesClave: co.mesClave,
      publicadosMes,
      limiteMensual: cap,
      restantesMes: 0,
      selected: null,
    };
  }

  const elegibles = (banco || []).filter((item) => {
    if (!item || item.activo === false) return false;
    if (item.categoria === "imagen" || item.categoria === "video") {
      return Boolean(String(item.media_public_url || "").trim());
    }
    return Boolean(String(item.texto || "").trim());
  });

  if (elegibles.length === 0) {
    return {
      canPublish: false,
      reason: "EMPTY_CONTENT_BANK",
      mesClave: co.mesClave,
      publicadosMes,
      limiteMensual: cap,
      restantesMes: cap - publicadosMes,
      selected: null,
    };
  }

  // Historial reciente ordenado del más reciente al más antiguo
  const ordenReciente = [...enviadosMes].sort(
    (a, b) => Date.parse(b.publicado_at || 0) - Date.parse(a.publicado_at || 0),
  );
  const last1 = ordenReciente[0] || null;
  const last2 = ordenReciente[1] || null;
  const recentIds = new Set(ordenReciente.slice(0, 3).map((r) => Number(r.id_estado_banco)));
  const lastTwoWereText =
    last1 &&
    last2 &&
    ["promocional_texto", "testimonio"].includes(last1.categoria) &&
    ["promocional_texto", "testimonio"].includes(last2.categoria);

  const nowMs = ahora.getTime();
  let pool = elegibles.filter((item) => !recentIds.has(Number(item.id)));
  if (pool.length === 0) {
    pool = elegibles.filter((item) => Number(item.id) !== Number(last1?.id_estado_banco));
  }
  if (pool.length === 0) {
    pool = elegibles;
  }

  const scored = pool.map((item) => {
    let score = 0;

    // 1. Nunca publicado tiene máxima frescura
    if (!item.ultimo_publicado_en || Number(item.veces_publicado || 0) === 0) {
      score += 180;
    } else {
      const hoursSince = Math.max(
        0,
        (nowMs - Date.parse(item.ultimo_publicado_en)) / (1000 * 60 * 60),
      );
      score += Math.min(140, hoursSince * 1.2);
    }

    // 2. Balanceo por número de veces publicado
    score -= Number(item.veces_publicado || 0) * 18;

    // 3. Variar categoría (texto vs testimonio vs imagen vs video)
    if (last1 && item.categoria !== last1.categoria) {
      score += 55;
    }
    if (lastTwoWereText && (item.categoria === "imagen" || item.categoria === "video")) {
      score += 45;
    }

    // 4. Alternar producto (SoftCreate POS vs SoftBook vs SoftCreate)
    if (last1 && item.producto !== last1.producto) {
      score += 35;
    }

    // 5. Prioridad editorial
    score += Number(item.prioridad || 1) * 6;

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score || Number(a.item.id) - Number(b.item.id));
  const winner = scored[0].item;

  return {
    canPublish: true,
    reason: null,
    mesClave: co.mesClave,
    publicadosMes,
    limiteMensual: cap,
    restantesMes: cap - publicadosMes,
    selected: winner,
    selectionScore: Math.round(scored[0].score * 10) / 10,
  };
}
