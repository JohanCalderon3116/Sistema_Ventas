export const CHRISTMAS_TIMEZONE = "America/Bogota";

export const CHRISTMAS_SEASON_START = "2026-12-01";
export const CHRISTMAS_SEASON_END = "2026-12-31";

export const CHRISTMAS_VERSION_LABEL = "SoftCreate POS v3.1.2.10 — Navidad";
export const CHRISTMAS_EDITION_BADGE = "Navidad";

export const CHRISTMAS_PHASES = {
  preparacion: {
    id: "preparacion",
    label: "Preparación navideña",
    shortLabel: "Preparación",
    dateRangeLabel: "1–6 dic",
    sampleDate: "2026-12-03",
    accent: "#8B5CF6",
    snowMood: "crisp",
    isNovena: false,
    description: "Duendes preparando luces, árboles y regalos.",
  },
  velitas: {
    id: "velitas",
    label: "Día de Velitas",
    shortLabel: "Velitas",
    dateRangeLabel: "7–8 dic",
    sampleDate: "2026-12-07",
    accent: "#F59E0B",
    snowMood: "velitas",
    isNovena: false,
    description: "Faroles, velitas encendidas y luz cálida colombiana.",
  },
  taller: {
    id: "taller",
    label: "Taller navideño",
    shortLabel: "Taller",
    dateRangeLabel: "9–15 dic",
    sampleDate: "2026-12-12",
    accent: "#EF4444",
    snowMood: "crisp",
    isNovena: false,
    description: "Fabricación de juguetes y empaque de regalos.",
  },
  novenas: {
    id: "novenas",
    label: "Novenas de Aguinaldos",
    shortLabel: "Novenas",
    dateRangeLabel: "16–24 dic",
    sampleDate: "2026-12-19",
    accent: "#F59E0B",
    snowMood: "warm",
    isNovena: true,
    description: "Pesebre, villancicos, natilla y buñuelos.",
  },
  nochebuena: {
    id: "nochebuena",
    label: "Nochebuena y Niño Dios",
    shortLabel: "Nochebuena",
    dateRangeLabel: "24 dic",
    sampleDate: "2026-12-24",
    accent: "#DC2626",
    snowMood: "magical",
    isNovena: true,
    description: "Última novena, trineo de Santa y tradiciones del Niño Dios.",
  },
  navidad: {
    id: "navidad",
    label: "Navidad",
    shortLabel: "Navidad",
    dateRangeLabel: "25 dic",
    sampleDate: "2026-12-25",
    accent: "#10B981",
    snowMood: "festive",
    isNovena: false,
    description: "Celebración navideña, regalos y alegría compartida.",
  },
  inocentes: {
    id: "inocentes",
    label: "Día de los Inocentes",
    shortLabel: "Inocentes",
    dateRangeLabel: "28 dic",
    sampleDate: "2026-12-28",
    accent: "#EC4899",
    snowMood: "playful",
    isNovena: false,
    description: "Pequeñas sorpresas visuales divertidas.",
  },
  findeano: {
    id: "findeano",
    label: "Fin de Año",
    shortLabel: "Fin de Año",
    dateRangeLabel: "31 dic",
    sampleDate: "2026-12-31",
    accent: "#FBBF24",
    snowMood: "sparkle",
    isNovena: false,
    description: "Cuenta regresiva, relojes y destellos de celebración.",
  },
  anonuevo: {
    id: "anonuevo",
    label: "Año Nuevo 2027",
    shortLabel: "Año Nuevo",
    dateRangeLabel: "1 ene",
    sampleDate: "2027-01-01",
    accent: "#A78BFA",
    snowMood: "sparkle",
    isNovena: false,
    description: "Bienvenida visual al 2027.",
  },
  reyes: {
    id: "reyes",
    label: "Reyes Magos",
    shortLabel: "Reyes Magos",
    dateRangeLabel: "2–6 ene",
    sampleDate: "2027-01-06",
    accent: "#6366F1",
    snowMood: "starlight",
    isNovena: false,
    description: "Melchor, Gaspar y Baltasar siguiendo la estrella.",
  },
};

export const CHRISTMAS_PHASE_LIST = Object.values(CHRISTMAS_PHASES);

/**
 * Chronological America/Bogota (UTC-5) calendar transition milestones for any
 * December season (Dec 1 – Dec 31), ending cleanly at Jan 1 00:00 (off).
 */
export function getChristmasMilestonesForYear(year = 2026) {
  const y = Number(year) || 2026;
  const nextYear = y + 1;
  return [
    {
      isoDate: `${y}-12-01`,
      phaseId: "preparacion",
      label: "Preparación navideña",
      shortDateLabel: "1 dic",
    },
    {
      isoDate: `${y}-12-07`,
      phaseId: "velitas",
      label: "Día de Velitas",
      shortDateLabel: "7 dic",
    },
    {
      isoDate: `${y}-12-09`,
      phaseId: "taller",
      label: "Taller navideño",
      shortDateLabel: "9 dic",
    },
    {
      isoDate: `${y}-12-16`,
      phaseId: "novenas",
      label: "Novenas de Aguinaldos",
      shortDateLabel: "16 dic",
    },
    {
      isoDate: `${y}-12-24`,
      phaseId: "nochebuena",
      label: "Nochebuena y Niño Dios",
      shortDateLabel: "24 dic",
    },
    {
      isoDate: `${y}-12-25`,
      phaseId: "navidad",
      label: `Navidad ${y}`,
      shortDateLabel: "25 dic",
    },
    {
      isoDate: `${y}-12-28`,
      phaseId: "inocentes",
      label: "Día de los Inocentes",
      shortDateLabel: "28 dic",
    },
    {
      isoDate: `${y}-12-31`,
      phaseId: "findeano",
      label: "Fin de Año",
      shortDateLabel: "31 dic",
    },
    {
      isoDate: `${nextYear}-01-01`,
      phaseId: "off",
      label: `Año Nuevo ${nextYear}`,
      shortDateLabel: "1 ene",
    },
  ];
}

export const CHRISTMAS_MILESTONES = getChristmasMilestonesForYear(2026);

/**
 * Converts a YYYY-MM-DD date string at Bogota midnight (00:00:00-05:00)
 * into a UTC epoch timestamp in milliseconds. Colombia has no DST (always UTC-5).
 */
export function bogotaMidnightToUtcMs(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y, m - 1, d, 5, 0, 0, 0);
}

/**
 * Computes the live Bogota effective timestamp (ms) honoring preview dates/phases
 * while keeping real Bogota HH:MM:SS ticking smoothly every second.
 */
export function getEffectiveBogotaNowMs(calendar, now = new Date()) {
  if (
    !calendar?.isPreviewMode ||
    calendar?.isAutoDevPreview ||
    !calendar?.effectiveIsoDate
  ) {
    return now.getTime();
  }
  const bogotaMidnightOfEffective = bogotaMidnightToUtcMs(
    calendar.effectiveIsoDate,
  );
  // Extract exact real elapsed milliseconds since real Bogota midnight
  const realParts = getBogotaDateParts(now);
  const realBogotaMidnight = bogotaMidnightToUtcMs(realParts.isoDate);
  const elapsedTodayMs = Math.max(
    0,
    Math.min(86400000 - 1000, now.getTime() - realBogotaMidnight),
  );
  return bogotaMidnightOfEffective + elapsedTodayMs;
}

/**
 * Resolves the next Colombia Christmas calendar transition, remaining
 * days/hours/minutes/seconds, normalized progress within the current span,
 * and dynamic urgency level (calm -> approaching -> soon -> imminent -> critical).
 */
export function getNextChristmasCountdown(calendar, now = new Date()) {
  if (!calendar?.isSeasonActive) return null;

  const currentMs = getEffectiveBogotaNowMs(calendar, now);
  const seasonYear =
    calendar?.seasonYear ||
    Number((calendar?.effectiveIsoDate || "").slice(0, 4)) ||
    getBogotaDateParts(now).year;
  const milestones = getChristmasMilestonesForYear(seasonYear);

  let nextIdx = milestones.findIndex(
    (m) => bogotaMidnightToUtcMs(m.isoDate) > currentMs,
  );

  if (nextIdx === -1) return null;

  const target = milestones[nextIdx];
  const prev = nextIdx > 0 ? milestones[nextIdx - 1] : milestones[0];

  const targetMs = bogotaMidnightToUtcMs(target.isoDate);
  const prevMs = bogotaMidnightToUtcMs(prev.isoDate);
  const msLeft = Math.max(0, targetMs - currentMs);
  const totalSpanMs = Math.max(86400000, targetMs - prevMs);
  const progress = Math.max(
    0.04,
    Math.min(1, 1 - msLeft / totalSpanMs),
  );

  const totalSeconds = Math.floor(msLeft / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hoursLeft = msLeft / 3600000;
  let urgency = "calm";
  if (hoursLeft <= 6) {
    urgency = "critical";
  } else if (hoursLeft <= 24) {
    urgency = "imminent";
  } else if (hoursLeft <= 48) {
    urgency = "soon";
  } else if (hoursLeft <= 96) {
    urgency = "approaching";
  }

  return {
    target,
    previous: prev,
    msLeft,
    totalSeconds,
    days,
    hours,
    minutes,
    seconds,
    progress,
    urgency,
    hoursLeft,
  };
}

const PREVIEW_ALIASES = {
  preparacion: "preparacion",
  prep: "preparacion",
  velitas: "velitas",
  "dia-velitas": "velitas",
  taller: "taller",
  novenas: "novenas",
  novena: "novenas",
  nochebuena: "nochebuena",
  "noche-buena": "nochebuena",
  ninodios: "nochebuena",
  "nino-dios": "nochebuena",
  navidad: "navidad",
  christmas: "navidad",
  inocentes: "inocentes",
  "dia-inocentes": "inocentes",
  findeano: "findeano",
  "fin-de-ano": "findeano",
  "fin-ano": "findeano",
  anonuevo: "anonuevo",
  "ano-nuevo": "anonuevo",
  newyear: "anonuevo",
  reyes: "reyes",
  "reyes-magos": "reyes",
  off: "off",
  false: "off",
  none: "off",
  "0": "off",
  real: "real",
  auto: "real",
};

export function normalizePreviewKey(rawValue) {
  if (!rawValue || typeof rawValue !== "string") return null;
  const cleaned = rawValue
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return PREVIEW_ALIASES[cleaned] || null;
}

/**
 * Extracts year, month, day, hour, minute in America/Bogota reliably,
 * regardless of the user's browser or OS timezone.
 */
export function getBogotaDateParts(date = new Date()) {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: CHRISTMAS_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const map = {};
    for (const part of parts) {
      if (part.type !== "literal") {
        map[part.type] = part.value;
      }
    }
    const year = Number(map.year);
    const month = Number(map.month);
    const day = Number(map.day);
    const hour = Number(map.hour === "24" ? 0 : map.hour);
    const minute = Number(map.minute);
    const isoDate = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return { year, month, day, hour, minute, isoDate };
  } catch {
    // Fallback to UTC-5 (Colombia does not observe DST)
    const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
    const bogota = new Date(utcMs - 5 * 3600000);
    const year = bogota.getFullYear();
    const month = bogota.getMonth() + 1;
    const day = bogota.getDate();
    const hour = bogota.getHours();
    const minute = bogota.getMinutes();
    const isoDate = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return { year, month, day, hour, minute, isoDate };
  }
}

/**
 * Checks whether an ISO date (YYYY-MM-DD) is inside the recurring
 * December 1 – December 31 Christmas season window (auto-off on Jan 1).
 */
export function isIsoDateInChristmasSeason(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const [, monthStr, dayStr] = isoDate.split("-");
  const month = Number(monthStr);
  const day = Number(dayStr);
  return month === 12 && day >= 1 && day <= 31;
}

/**
 * Resolves an ISO date inside December (Dec 1 – Dec 31) of any year to its
 * Colombia Christmas phase. Returns null from Jan 1 through Nov 30.
 */
export function getPhaseForIsoDate(isoDate) {
  if (!isIsoDateInChristmasSeason(isoDate)) {
    return null;
  }

  const [, monthStr, dayStr] = isoDate.split("-");
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month === 12) {
    if (day >= 1 && day <= 6) return CHRISTMAS_PHASES.preparacion;
    if (day >= 7 && day <= 8) return CHRISTMAS_PHASES.velitas;
    if (day >= 9 && day <= 15) return CHRISTMAS_PHASES.taller;
    if (day >= 16 && day <= 23) return CHRISTMAS_PHASES.novenas;
    if (day === 24) return CHRISTMAS_PHASES.nochebuena;
    if (day === 28) return CHRISTMAS_PHASES.inocentes;
    if (day === 31) return CHRISTMAS_PHASES.findeano;
    // Dec 25 (primary Christmas), Dec 26-27, Dec 29-30 stay festive under Navidad
    return CHRISTMAS_PHASES.navidad;
  }

  return null;
}

/**
 * Computes full calendar state for the Christmas edition.
 * Never mutates the system clock or operational dates.
 */
export function resolveChristmasCalendar({
  now = new Date(),
  previewKey = null,
  customDate = null,
  isAutoDevPreview = false,
} = {}) {
  const realParts = getBogotaDateParts(now);
  const realPhase = getPhaseForIsoDate(realParts.isoDate);
  const isRealSeasonActive = Boolean(realPhase);

  const normalizedKey = normalizePreviewKey(previewKey);

  // Explicit off-season preview
  if (normalizedKey === "off") {
    return {
      isSeasonActive: false,
      isPreviewMode: true,
      isAutoDevPreview: false,
      previewKey: "off",
      phase: null,
      phaseId: "off",
      seasonYear: realParts.year,
      effectiveIsoDate: `${realParts.year + 1}-01-01`,
      realIsoDate: realParts.isoDate,
      realBogotaTime: `${String(realParts.hour).padStart(2, "0")}:${String(realParts.minute).padStart(2, "0")}`,
      isRealSeasonActive,
      timezone: CHRISTMAS_TIMEZONE,
    };
  }

  // Explicit phase preview (DEV)
  if (normalizedKey && normalizedKey !== "real" && CHRISTMAS_PHASES[normalizedKey]) {
    const phase = CHRISTMAS_PHASES[normalizedKey];
    const sampleDate = `${realParts.year}-${phase.sampleDate.slice(5)}`;
    return {
      isSeasonActive: true,
      isPreviewMode: true,
      isAutoDevPreview: Boolean(isAutoDevPreview),
      previewKey: normalizedKey,
      phase,
      phaseId: phase.id,
      seasonYear: realParts.year,
      effectiveIsoDate: isAutoDevPreview ? realParts.isoDate : sampleDate,
      realIsoDate: realParts.isoDate,
      realBogotaTime: `${String(realParts.hour).padStart(2, "0")}:${String(realParts.minute).padStart(2, "0")}`,
      isRealSeasonActive,
      timezone: CHRISTMAS_TIMEZONE,
    };
  }

  // Optional exact ISO date preview (?christmasDate=YYYY-MM-DD)
  if (customDate && /^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
    const datePhase = getPhaseForIsoDate(customDate);
    const customYear = Number(customDate.slice(0, 4)) || realParts.year;
    return {
      isSeasonActive: Boolean(datePhase),
      isPreviewMode: true,
      isAutoDevPreview: false,
      previewKey: datePhase ? datePhase.id : "off",
      phase: datePhase,
      phaseId: datePhase ? datePhase.id : "off",
      seasonYear: customYear,
      effectiveIsoDate: customDate,
      realIsoDate: realParts.isoDate,
      realBogotaTime: `${String(realParts.hour).padStart(2, "0")}:${String(realParts.minute).padStart(2, "0")}`,
      isRealSeasonActive,
      timezone: CHRISTMAS_TIMEZONE,
    };
  }

  // Real America/Bogota calendar resolution (Dec 1 – Dec 31 every year; off Jan 1)
  return {
    isSeasonActive: isRealSeasonActive,
    isPreviewMode: false,
    isAutoDevPreview: false,
    previewKey: "real",
    phase: realPhase,
    phaseId: realPhase ? realPhase.id : "off",
    seasonYear: realParts.year,
    effectiveIsoDate: realParts.isoDate,
    realIsoDate: realParts.isoDate,
    realBogotaTime: `${String(realParts.hour).padStart(2, "0")}:${String(realParts.minute).padStart(2, "0")}`,
    isRealSeasonActive,
    timezone: CHRISTMAS_TIMEZONE,
  };
}
