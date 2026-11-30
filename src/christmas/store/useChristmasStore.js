import { create } from "zustand";
import {
  getBogotaDateParts,
  isIsoDateInChristmasSeason,
  normalizePreviewKey,
} from "../config/christmasCalendar";

const PREVIEW_SESSION_KEY = "softcreate_christmas_2026_dev_preview";
const CUSTOM_DATE_SESSION_KEY = "softcreate_christmas_2026_dev_date";

const IS_DEV = Boolean(import.meta.env.DEV);

function readInitialShowcaseFromUrl() {
  if (!IS_DEV || typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const val = params.get("christmasShowcase");
    return val === "1" || val === "true";
  } catch {
    return false;
  }
}

function readInitialDevBarFlag() {
  if (!IS_DEV || typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const val = params.get("christmasDev");
    return val === "1" || val === "true";
  } catch {
    return false;
  }
}

function readInitialPreviewFromEnvironment() {
  // Production builds ALWAYS obey the real America/Bogota clock strictly
  // (Dec 1, 2026 – Jan 6, 2027, auto-restoring on Jan 7, 2027) with zero dev overrides.
  if (!IS_DEV || typeof window === "undefined") {
    return { previewKey: null, customDate: null };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const urlPreview = normalizePreviewKey(params.get("christmasPreview"));
    const urlDate = params.get("christmasDate");
    const validUrlDate =
      urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate.trim())
        ? urlDate.trim()
        : null;

    if (urlPreview) {
      window.sessionStorage.setItem(PREVIEW_SESSION_KEY, urlPreview);
      window.sessionStorage.removeItem(CUSTOM_DATE_SESSION_KEY);
      return { previewKey: urlPreview, customDate: null, isAutoDevPreview: false };
    }

    if (validUrlDate) {
      window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
      window.sessionStorage.setItem(CUSTOM_DATE_SESSION_KEY, validUrlDate);
      return { previewKey: null, customDate: validUrlDate, isAutoDevPreview: false };
    }

    // Clear stale session overrides when visiting a clean URL without query params
    // so the real America/Bogota system clock is always respected accurately.
    window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
    window.sessionStorage.removeItem(CUSTOM_DATE_SESSION_KEY);

    // In DEV mode only: when testing before Dec 1, 2026 (e.g. Nov 30), keep Christmas visuals visible
    // while preserving the REAL PC/Bogota clock for the countdown (isAutoDevPreview: true)!
    const todayIso = getBogotaDateParts(new Date()).isoDate;
    if (!isIsoDateInChristmasSeason(todayIso)) {
      return {
        previewKey: "preparacion",
        customDate: null,
        isAutoDevPreview: true,
      };
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }

  return { previewKey: null, customDate: null, isAutoDevPreview: false };
}

const initialPreview = readInitialPreviewFromEnvironment();
const initialShowcase = readInitialShowcaseFromUrl();
const initialDevBar = readInitialDevBarFlag();

export const useChristmasStore = create((set) => ({
  // Runs automatically across the full holiday season (Dec 1, 2026 – Jan 6, 2027)
  userEnabled: true,
  previewKey: initialPreview.previewKey,
  customDate: initialPreview.customDate,
  isAutoDevPreview: Boolean(initialPreview.isAutoDevPreview),
  // Hidden by default in both DEV and PROD; only shown in DEV with ?christmasDev=1
  showDevBar: initialDevBar,
  showcaseOpen: initialShowcase,
  posActiveSale: false,

  setPosActiveSale: (active) => set({ posActiveSale: Boolean(active) }),
  setShowcaseOpen: (open) => set({ showcaseOpen: Boolean(open) }),
  toggleShowcaseOpen: () => set((s) => ({ showcaseOpen: !s.showcaseOpen })),

  setUserEnabled: () => {},
  toggleUserEnabled: () => {},

  setPreviewKey: (key) => {
    if (!IS_DEV) return;
    const normalized = normalizePreviewKey(key);
    set({
      previewKey: normalized,
      customDate: null,
      isAutoDevPreview: false,
    });
    if (typeof window !== "undefined") {
      try {
        if (normalized) {
          window.sessionStorage.setItem(PREVIEW_SESSION_KEY, normalized);
        } else {
          window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
        }
        window.sessionStorage.removeItem(CUSTOM_DATE_SESSION_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  },

  setCustomDate: (isoDate) => {
    if (!IS_DEV) return;
    const valid =
      typeof isoDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(isoDate.trim())
        ? isoDate.trim()
        : null;
    set({
      previewKey: null,
      customDate: valid,
      isAutoDevPreview: false,
    });
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
        if (valid) {
          window.sessionStorage.setItem(CUSTOM_DATE_SESSION_KEY, valid);
        } else {
          window.sessionStorage.removeItem(CUSTOM_DATE_SESSION_KEY);
        }
      } catch {
        // Ignore storage errors
      }
    }
  },

  syncFromUrlSearch: (search) => {
    if (!IS_DEV || !search) return;
    try {
      const params = new URLSearchParams(search);
      const urlPreview = normalizePreviewKey(params.get("christmasPreview"));
      const urlDate = params.get("christmasDate");
      const validUrlDate =
        urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate.trim())
          ? urlDate.trim()
          : null;
      const urlShowcase = params.get("christmasShowcase");
      const showcaseTriggered = urlShowcase === "1" || urlShowcase === "true";
      const urlDev = params.get("christmasDev");
      const devTriggered = urlDev === "1" || urlDev === "true";

      if (urlPreview) {
        window.sessionStorage.setItem(PREVIEW_SESSION_KEY, urlPreview);
        window.sessionStorage.removeItem(CUSTOM_DATE_SESSION_KEY);
        set((s) => ({
          previewKey: urlPreview,
          customDate: null,
          isAutoDevPreview: false,
          showDevBar: devTriggered ? true : s.showDevBar,
          ...(showcaseTriggered ? { showcaseOpen: true } : {}),
        }));
      } else if (validUrlDate) {
        window.sessionStorage.removeItem(PREVIEW_SESSION_KEY);
        window.sessionStorage.setItem(CUSTOM_DATE_SESSION_KEY, validUrlDate);
        set((s) => ({
          previewKey: null,
          customDate: validUrlDate,
          isAutoDevPreview: false,
          showDevBar: devTriggered ? true : s.showDevBar,
          ...(showcaseTriggered ? { showcaseOpen: true } : {}),
        }));
      } else if (showcaseTriggered || devTriggered) {
        set((s) => ({
          showcaseOpen: showcaseTriggered ? true : s.showcaseOpen,
          showDevBar: devTriggered ? true : s.showDevBar,
        }));
      }
    } catch {
      // Ignore malformed URL params
    }
  },
}));
