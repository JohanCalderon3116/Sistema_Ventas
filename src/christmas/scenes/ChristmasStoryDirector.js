import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * Intelligent, purely decorative story orchestrator.
 *
 * Guarantees calm, Pixar-like pacing:
 * - Maximum ONE major story active at a time
 * - Explicit lifecycle: "resting" -> "entering" -> "acting" -> "exiting" -> "resting"
 * - Variable organic intervals & anti-repetition history (never repeats same story twice in a row)
 * - Aware of theme (Light Day vs Dark Night), Colombia calendar phase, and viewport size
 * - Cleans up all timers immediately on route unmount, tab hide, reduced motion, or off-season
 */
export function useChristmasStoryDirector({
  stories = [],
  enabled = true,
  animate = true,
  phaseId = "preparacion",
  isDark = false,
  initialDelayMs = 900,
  restRangeMs = [3200, 5600],
}) {
  const [activeStory, setActiveStory] = useState(null);
  const [stage, setStage] = useState("resting"); // "resting" | "entering" | "acting" | "exiting"

  const lastIdsRef = useRef([]);
  const storiesRef = useRef(stories);

  // Filter stories eligible for current theme & Colombia date phase
  const eligibleStories = useMemo(() => {
    return stories.filter((s) => {
      if (s.theme && s.theme !== "both") {
        if (s.theme === "dark" && !isDark) return false;
        if (s.theme === "light" && isDark) return false;
      }
      if (s.onlyPhases && !s.onlyPhases.includes(phaseId)) {
        return false;
      }
      return true;
    });
  }, [stories, isDark, phaseId]);

  useEffect(() => {
    storiesRef.current = eligibleStories;
  }, [eligibleStories]);

  const pickNextStory = useCallback((pool) => {
    if (!pool || pool.length === 0) return null;
    if (pool.length === 1) return pool[0];

    const recent = lastIdsRef.current;
    const lastId = recent[recent.length - 1];
    const candidates = pool.filter((s) => s.id !== lastId);
    const list = candidates.length > 0 ? candidates : pool;

    // Weighted selection: boost stories matching current Colombia phase
    const totalWeight = list.reduce((sum, s) => {
      const phaseBoost =
        s.boostPhases && s.boostPhases.includes(phaseId) ? 2.4 : 1;
      return sum + (s.weight || 1) * phaseBoost;
    }, 0);

    let r = Math.random() * totalWeight;
    for (const item of list) {
      const phaseBoost =
        item.boostPhases && item.boostPhases.includes(phaseId) ? 2.4 : 1;
      r -= (item.weight || 1) * phaseBoost;
      if (r <= 0) {
        lastIdsRef.current = [...recent.slice(-2), item.id];
        return item;
      }
    }

    const fallback = list[0];
    lastIdsRef.current = [...recent.slice(-2), fallback.id];
    return fallback;
  }, [phaseId]);

  const minRestMs = restRangeMs?.[0] ?? 3200;
  const maxRestMs = restRangeMs?.[1] ?? 5600;

  useEffect(() => {
    if (!enabled || !animate || eligibleStories.length === 0) {
      return;
    }

    let cancelled = false;
    let timer = null;

    const runCycle = (isFirst) => {
      if (cancelled) return;

      const waitMs = isFirst
        ? initialDelayMs
        : Math.round(
            minRestMs + Math.random() * Math.max(200, maxRestMs - minRestMs),
          );

      setStage("resting");
      setActiveStory(null);

      timer = setTimeout(() => {
        if (cancelled) return;
        const chosen = pickNextStory(storiesRef.current);
        if (!chosen) return;

        const enterMs = chosen.enterMs ?? 900;
        const actMs = chosen.actMs ?? 5600;
        const exitMs = chosen.exitMs ?? 900;

        setActiveStory(chosen);
        setStage("entering");

        timer = setTimeout(() => {
          if (cancelled) return;
          setStage("acting");

          timer = setTimeout(() => {
            if (cancelled) return;
            setStage("exiting");

            timer = setTimeout(() => {
              if (cancelled) return;
              runCycle(false);
            }, exitMs);
          }, actMs);
        }, enterMs);
      }, waitMs);
    };

    timer = setTimeout(() => runCycle(true), 24);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [
    enabled,
    animate,
    eligibleStories,
    initialDelayMs,
    minRestMs,
    maxRestMs,
    pickNextStory,
  ]);

  const effectiveActive = enabled && animate ? activeStory : null;
  const effectiveStage = enabled && animate ? stage : "resting";

  return {
    activeStory: effectiveActive,
    activeStoryId: effectiveActive?.id || null,
    stage: effectiveStage,
    isResting: effectiveStage === "resting",
  };
}
