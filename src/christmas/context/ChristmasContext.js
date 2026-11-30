import { createContext, useContext } from "react";
import { resolveChristmasCalendar } from "../config/christmasCalendar";

export const ChristmasContext = createContext(null);

export function useChristmas() {
  const ctx = useContext(ChristmasContext);
  if (!ctx) {
    return {
      calendar: resolveChristmasCalendar(),
      phase: null,
      phaseId: "off",
      isSeasonActive: false,
      isChristmasActive: false,
      userEnabled: false,
      shouldAnimate: false,
      reducedMotion: false,
      isPageVisible: true,
      performanceTier: "medium",
      isDark: false,
      showDevBar: false,
      toggleUserEnabled: () => {},
      setUserEnabled: () => {},
      setPreviewKey: () => {},
      setCustomDate: () => {},
    };
  }
  return ctx;
}
