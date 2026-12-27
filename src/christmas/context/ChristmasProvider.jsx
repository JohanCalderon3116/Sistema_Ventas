import { useEffect, useMemo, useState } from "react";
import { useTheme } from "styled-components";
import { useThemeStore } from "../../store/ThemeStore";
import { resolveChristmasCalendar } from "../config/christmasCalendar";
import { useChristmasStore } from "../store/useChristmasStore";
import {
  detectPerformanceTier,
  prefersReducedMotionQuery,
} from "../utils/christmasPerformance";
import { isSoftCreateDarkTheme } from "../styles/christmasTokens";
import { ChristmasContext } from "./ChristmasContext";

const ORIGINAL_FAVICON_SVG = "/SoftCreate POS favicon.svg";
const ORIGINAL_FAVICON_PNG = "/SoftCreate POS favicon.png";
const CHRISTMAS_FAVICON_SVG = "/SoftCreate POS favicon navidad.svg";

export function ChristmasProvider({ children }) {
  const theme = useTheme();
  const storeTheme = useThemeStore((s) => s.theme);

  const userEnabled = useChristmasStore((s) => s.userEnabled);
  const previewKey = useChristmasStore((s) => s.previewKey);
  const customDate = useChristmasStore((s) => s.customDate);
  const isAutoDevPreview = useChristmasStore((s) => s.isAutoDevPreview);
  const showDevBar = useChristmasStore((s) => s.showDevBar);
  const toggleUserEnabled = useChristmasStore((s) => s.toggleUserEnabled);
  const setUserEnabled = useChristmasStore((s) => s.setUserEnabled);
  const setPreviewKey = useChristmasStore((s) => s.setPreviewKey);
  const setCustomDate = useChristmasStore((s) => s.setCustomDate);
  const syncFromUrlSearch = useChristmasStore((s) => s.syncFromUrlSearch);

  const [nowTick, setNowTick] = useState(() => new Date());
  const [reducedMotion, setReducedMotion] = useState(() =>
    prefersReducedMotionQuery(),
  );
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document !== "undefined" ? !document.hidden : true,
  );
  const [performanceTier, setPerformanceTier] = useState(() =>
    detectPerformanceTier(),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    syncFromUrlSearch(window.location.search);

    const onPopState = () => syncFromUrlSearch(window.location.search);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [syncFromUrlSearch]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e) => setReducedMotion(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", handleChange);
      return () => mq.removeEventListener("change", handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => setIsPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = null;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setPerformanceTier(detectPerformanceTier());
      });
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const calendar = useMemo(
    () =>
      resolveChristmasCalendar({
        now: nowTick,
        previewKey,
        customDate,
        isAutoDevPreview,
      }),
    [nowTick, previewKey, customDate, isAutoDevPreview],
  );

  const isDark = isSoftCreateDarkTheme(theme, storeTheme);
  const isChristmasActive = calendar.isSeasonActive && userEnabled;
  const shouldAnimate = isChristmasActive && isPageVisible && !reducedMotion;

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const svgLink = document.querySelector('link[rel="icon"]');
    const altLink = document.querySelector('link[rel="alternate icon"]');

    if (svgLink) {
      svgLink.setAttribute(
        "href",
        isChristmasActive ? CHRISTMAS_FAVICON_SVG : ORIGINAL_FAVICON_SVG,
      );
    }
    if (altLink) {
      altLink.setAttribute(
        "href",
        isChristmasActive ? CHRISTMAS_FAVICON_SVG : ORIGINAL_FAVICON_PNG,
      );
      altLink.setAttribute(
        "type",
        isChristmasActive ? "image/svg+xml" : "image/png",
      );
    }

    return () => {
      if (svgLink) svgLink.setAttribute("href", ORIGINAL_FAVICON_SVG);
      if (altLink) {
        altLink.setAttribute("href", ORIGINAL_FAVICON_PNG);
        altLink.setAttribute("type", "image/png");
      }
    };
  }, [isChristmasActive]);

  const value = useMemo(
    () => ({
      calendar,
      phase: calendar.phase,
      phaseId: calendar.phaseId,
      isSeasonActive: calendar.isSeasonActive,
      isChristmasActive,
      userEnabled,
      shouldAnimate,
      reducedMotion,
      isPageVisible,
      performanceTier,
      isDark,
      showDevBar,
      toggleUserEnabled,
      setUserEnabled,
      setPreviewKey,
      setCustomDate,
    }),
    [
      calendar,
      isChristmasActive,
      userEnabled,
      shouldAnimate,
      reducedMotion,
      isPageVisible,
      performanceTier,
      isDark,
      showDevBar,
      toggleUserEnabled,
      setUserEnabled,
      setPreviewKey,
      setCustomDate,
    ],
  );

  return (
    <ChristmasContext.Provider value={value}>
      {children}
    </ChristmasContext.Provider>
  );
}
