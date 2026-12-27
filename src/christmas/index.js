export {
  CHRISTMAS_TIMEZONE,
  CHRISTMAS_SEASON_START,
  CHRISTMAS_SEASON_END,
  CHRISTMAS_VERSION_LABEL,
  CHRISTMAS_EDITION_BADGE,
  CHRISTMAS_PHASES,
  CHRISTMAS_PHASE_LIST,
  CHRISTMAS_MILESTONES,
  bogotaMidnightToUtcMs,
  getEffectiveBogotaNowMs,
  getNextChristmasCountdown,
  normalizePreviewKey,
  getBogotaDateParts,
  isIsoDateInChristmasSeason,
  getPhaseForIsoDate,
  resolveChristmasCalendar,
} from "./config/christmasCalendar";

export { useChristmasStore } from "./store/useChristmasStore";
export { ChristmasProvider } from "./context/ChristmasProvider";
export { useChristmas } from "./context/ChristmasContext";
export { ChristmasLogo } from "./components/ChristmasLogo";
export { ChristmasSnow } from "./components/ChristmasSnow";
export { ChristmasSnowMelt } from "./components/ChristmasSnowMelt";
export { ChristmasLoginBadge } from "./components/ChristmasLoginBadge";
export { ChristmasToggle } from "./components/ChristmasToggle";
export { ChristmasDevBar } from "./components/ChristmasDevBar";
export { ChristmasGlobalLayer } from "./components/ChristmasGlobalLayer";
export {
  CHRISTMAS_COLORS,
  isSoftCreateDarkTheme,
} from "./styles/christmasTokens";
export {
  detectPerformanceTier,
  prefersReducedMotionQuery,
  getRouteDecorationProfile,
} from "./utils/christmasPerformance";

export * from "./characters";
export * from "./scenes";
