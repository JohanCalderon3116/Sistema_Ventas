import { obtenerFechaColombia } from "./billing_engine.js";

export const MAX_ESTADOS_POR_MES = 100;

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function isVideoVigente(item, nowMs) {
  if (!item || item.activo === false) return false;
  if (item.categoria !== "video") return false;
  const url = String(item.media_public_url || "").trim();
  if (!url) return false;
  const fileName = normalizeText(
    item.media_filename || item.media_storage_path || url,
  );
  if (fileName && !fileName.includes(".mp4")) {
    return false;
  }
  if (item.expira_en) {
    const expMs = Date.parse(item.expira_en);
    if (Number.isFinite(expMs) && expMs <= nowMs) {
      return false;
    }
  }
  return true;
}

function enrichLastHistory(lastRecord, bancoById) {
  if (!lastRecord) return null;
  const linked = bancoById.get(Number(lastRecord.id_estado_banco)) || null;
  return {
    id_estado_banco: Number(lastRecord.id_estado_banco) || null,
    categoria: lastRecord.categoria || linked?.categoria || "",
    producto: lastRecord.producto || linked?.producto || "",
    subtipo_visual: lastRecord.subtipo_visual || linked?.subtipo_visual || "",
    modo_veronica: lastRecord.modo_veronica || linked?.modo_veronica || "",
    audio_filename: lastRecord.audio_filename || linked?.audio_filename || "",
  };
}

function countAvoidedRepeats(item, last1) {
  if (!last1) return 4;
  let avoided = 0;
  if (
    !last1.subtipo_visual ||
    !item.subtipo_visual ||
    normalizeText(item.subtipo_visual) !== normalizeText(last1.subtipo_visual)
  ) {
    avoided += 1;
  }
  if (
    !last1.modo_veronica ||
    !item.modo_veronica ||
    normalizeText(item.modo_veronica) !== normalizeText(last1.modo_veronica)
  ) {
    avoided += 1;
  }
  if (
    !last1.audio_filename ||
    !item.audio_filename ||
    normalizeText(item.audio_filename) !== normalizeText(last1.audio_filename)
  ) {
    avoided += 1;
  }
  if (
    !last1.producto ||
    !item.producto ||
    normalizeText(item.producto) !== normalizeText(last1.producto)
  ) {
    avoided += 1;
  }
  return avoided;
}

export function selectNextWhatsAppStatus({
  banco = [],
  historialMes = [],
  limiteMensual = MAX_ESTADOS_POR_MES,
  ahora = new Date(),
} = {}) {
  const cap = Math.min(
    MAX_ESTADOS_POR_MES,
    Math.max(1, Number(limiteMensual) || MAX_ESTADOS_POR_MES),
  );
  const co = obtenerFechaColombia(ahora);
  const nowMs = ahora.getTime();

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
    if (item.categoria === "video") {
      return isVideoVigente(item, nowMs);
    }
    if (item.categoria === "imagen") {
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

  const videosVigentes = elegibles.filter((item) =>
    isVideoVigente(item, nowMs),
  );
  const basePool = videosVigentes.length > 0 ? videosVigentes : elegibles;

  const bancoById = new Map((banco || []).map((b) => [Number(b.id), b]));
  const ordenReciente = [...enviadosMes].sort(
    (a, b) => Date.parse(b.publicado_at || 0) - Date.parse(a.publicado_at || 0),
  );
  const last1 = enrichLastHistory(ordenReciente[0] || null, bancoById);
  const last2 = enrichLastHistory(ordenReciente[1] || null, bancoById);

  const recentIds = new Set(
    ordenReciente.slice(0, 3).map((r) => Number(r.id_estado_banco)),
  );
  const lastTwoWereText =
    last1 &&
    last2 &&
    ["promocional_texto", "testimonio"].includes(last1.categoria) &&
    ["promocional_texto", "testimonio"].includes(last2.categoria);

  const notRecent3 = basePool.filter((item) => !recentIds.has(Number(item.id)));
  const notLast1 = basePool.filter(
    (item) => Number(item.id) !== Number(last1?.id_estado_banco),
  );

  let pool = notRecent3.length > 0 ? notRecent3 : notLast1;
  if (pool.length === 0) {
    pool = basePool;
  }

  if (last1) {
    const perfectNotRecent = notRecent3.filter(
      (item) => countAvoidedRepeats(item, last1) === 4,
    );
    const perfectNotLast1 = notLast1.filter(
      (item) => countAvoidedRepeats(item, last1) === 4,
    );

    if (perfectNotRecent.length > 0) {
      pool = perfectNotRecent;
    } else if (perfectNotLast1.length > 0) {
      pool = perfectNotLast1;
    } else {
      const candidates = notLast1.length > 0 ? notLast1 : basePool;
      const maxAvoided = Math.max(
        ...candidates.map((item) => countAvoidedRepeats(item, last1)),
      );
      const bestDiversity = candidates.filter(
        (item) => countAvoidedRepeats(item, last1) === maxAvoided,
      );
      if (bestDiversity.length > 0) {
        pool = bestDiversity;
      }
    }
  }

  const scored = pool.map((item) => {
    let score = 0;

    if (item.categoria === "video") {
      score += 320;
    }

    if (!item.ultimo_publicado_en || Number(item.veces_publicado || 0) === 0) {
      score += 180;
    } else {
      const hoursSince = Math.max(
        0,
        (nowMs - Date.parse(item.ultimo_publicado_en)) / (1000 * 60 * 60),
      );
      score += Math.min(140, hoursSince * 1.2);
    }

    score -= Number(item.veces_publicado || 0) * 20;

    if (last1) {
      if (item.categoria !== last1.categoria) {
        score += 55;
      }
      if (
        last1.subtipo_visual &&
        item.subtipo_visual &&
        normalizeText(item.subtipo_visual) !==
          normalizeText(last1.subtipo_visual)
      ) {
        score += 160;
      } else if (last1.subtipo_visual && item.subtipo_visual) {
        score -= 160;
      }

      if (
        last1.modo_veronica &&
        item.modo_veronica &&
        normalizeText(item.modo_veronica) !== normalizeText(last1.modo_veronica)
      ) {
        score += 135;
      } else if (last1.modo_veronica && item.modo_veronica) {
        score -= 135;
      }

      if (
        last1.audio_filename &&
        item.audio_filename &&
        normalizeText(item.audio_filename) !==
          normalizeText(last1.audio_filename)
      ) {
        score += 115;
      } else if (last1.audio_filename && item.audio_filename) {
        score -= 115;
      }

      if (
        last1.producto &&
        item.producto &&
        normalizeText(item.producto) !== normalizeText(last1.producto)
      ) {
        score += 95;
      } else if (last1.producto && item.producto) {
        score -= 95;
      }
    }

    if (
      lastTwoWereText &&
      (item.categoria === "imagen" || item.categoria === "video")
    ) {
      score += 45;
    }

    score += Number(item.prioridad || 1) * 6;

    return { item, score };
  });

  scored.sort(
    (a, b) => b.score - a.score || Number(a.item.id) - Number(b.item.id),
  );
  const winner = scored[0].item;

  return {
    canPublish: true,
    reason: null,
    mesClave: co.mesClave,
    publicadosMes,
    limiteMensual: cap,
    restantesMes: cap - publicadosMes,
    selected: winner,
    prioritizedVideo: videosVigentes.length > 0,
    selectionScore: Math.round(scored[0].score * 10) / 10,
  };
}
