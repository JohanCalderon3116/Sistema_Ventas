import { useEffect, useRef, useState } from "react";

const ZERO_GAZE = { x: 0, y: 0 };

/**
 * Natural asymmetric blinking hook (inspired by Duolingo's 3.5–5.5s rhythm
 * with occasional charming double-blinks).
 * Pauses cleanly when `animate` is false (tab hidden or prefers-reduced-motion).
 */
export function useNaturalBlink(animate = true, seedOffset = 0) {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (!animate) return;

    let timeoutA = null;
    let timeoutB = null;
    let cancelled = false;

    const scheduleNext = (initial = false) => {
      const baseDelay = initial
        ? 900 + ((seedOffset * 733) % 2100)
        : 2400 + Math.random() * 2800;

      timeoutA = setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);

        timeoutB = setTimeout(() => {
          if (cancelled) return;
          setIsBlinking(false);

          // 18% chance of an endearing quick double-blink
          if (Math.random() < 0.18) {
            timeoutA = setTimeout(() => {
              if (cancelled) return;
              setIsBlinking(true);
              timeoutB = setTimeout(() => {
                if (cancelled) return;
                setIsBlinking(false);
                scheduleNext(false);
              }, 115);
            }, 130);
          } else {
            scheduleNext(false);
          }
        }, 125);
      }, baseDelay);
    };

    scheduleNext(true);

    return () => {
      cancelled = true;
      if (timeoutA) clearTimeout(timeoutA);
      if (timeoutB) clearTimeout(timeoutB);
    };
  }, [animate, seedOffset]);

  return animate ? isBlinking : false;
}

/**
 * Subtle organic eye-gaze drift so characters never stare lifelessly ahead.
 * Returns `{ x, y }` pupil offset in SVG pixels.
 */
export function useEyeGaze(animate = true, range = 2.2, seedOffset = 0) {
  const [gaze, setGaze] = useState(ZERO_GAZE);

  useEffect(() => {
    if (!animate) return;

    let timer = null;
    let cancelled = false;

    const pickNext = (first = false) => {
      const wait = first
        ? 1100 + ((seedOffset * 521) % 1600)
        : 1800 + Math.random() * 2600;

      timer = setTimeout(() => {
        if (cancelled) return;
        const roll = Math.random();
        if (roll < 0.4) {
          setGaze(ZERO_GAZE);
        } else {
          const angle = Math.random() * Math.PI * 2;
          const mag = (0.45 + Math.random() * 0.55) * range;
          setGaze({
            x: Number((Math.cos(angle) * mag).toFixed(2)),
            y: Number((Math.sin(angle) * mag * 0.65).toFixed(2)),
          });
        }
        pickNext(false);
      }, wait);
    };

    pickNext(true);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [animate, range, seedOffset]);

  return animate ? gaze : ZERO_GAZE;
}

/**
 * Duolingo-style procedural Viseme lip-sync engine.
 * Maps characters in a spoken Spanish phrase to 6 expressive mouth shapes:
 * "rest", "ah", "oh", "ee", "mbp", "fv"
 */
function charToViseme(ch) {
  if (!ch || /[\s,.!¡?¿—-]/.test(ch)) return "rest";
  const c = ch
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (c === "a") return "ah";
  if (c === "o" || c === "u") return "oh";
  if (c === "e" || c === "i" || c === "y") return "ee";
  if (c === "m" || c === "b" || c === "p") return "mbp";
  return "fv";
}

export function useVisemeLipSync({
  active = false,
  phrases = ["¡Jo, jo, jo! ¡Feliz Navidad!"],
  animate = true,
  syllableMs = 115,
  pauseBetweenMs = 1600,
}) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [viseme, setViseme] = useState("rest");
  const [isSpeakingBurst, setIsSpeakingBurst] = useState(false);
  const phrasesRef = useRef(phrases);

  useEffect(() => {
    phrasesRef.current = phrases;
  }, [phrases]);

  useEffect(() => {
    if (!active || !animate) return;

    let timer = null;
    let cancelled = false;
    let pIdx = 0;
    let cIdx = 0;

    const step = () => {
      if (cancelled) return;
      const list = phrasesRef.current;
      const currentPhrase = list[pIdx % list.length] || "¡Feliz Navidad!";

      if (cIdx < currentPhrase.length) {
        const ch = currentPhrase[cIdx];
        const nextViseme = charToViseme(ch);
        setViseme(nextViseme);
        setIsSpeakingBurst(nextViseme !== "rest");
        cIdx += 1;

        const isPunct = /[!¡?¿.,]/.test(ch);
        const delay = isPunct ? syllableMs * 2.4 : syllableMs;
        timer = setTimeout(step, delay);
      } else {
        setViseme("rest");
        setIsSpeakingBurst(false);
        timer = setTimeout(() => {
          if (cancelled) return;
          pIdx = (pIdx + 1) % list.length;
          cIdx = 0;
          setPhraseIndex(pIdx);
          step();
        }, pauseBetweenMs);
      }
    };

    timer = setTimeout(() => {
      if (!cancelled) {
        setPhraseIndex(0);
        step();
      }
    }, 16);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [active, animate, syllableMs, pauseBetweenMs]);

  const effectiveIdx = active && animate ? phraseIndex : 0;
  const currentPhrase = phrases[effectiveIdx % phrases.length] || phrases[0];

  return {
    viseme: active && animate ? viseme : "rest",
    currentPhrase,
    phraseIndex: effectiveIdx,
    isSpeakingBurst: active && animate ? isSpeakingBurst : false,
  };
}

/**
 * Choreographed multi-beat state-machine step driver.
 */
export function useBeatSequence(beats, active = true, animate = true) {
  const [beatIndex, setBeatIndex] = useState(0);
  const beatsRef = useRef(beats);

  useEffect(() => {
    beatsRef.current = beats;
  }, [beats]);

  useEffect(() => {
    if (!active || !animate || !beats?.length) return;

    let timer = null;
    let cancelled = false;
    let idx = 0;

    const advance = () => {
      const list = beatsRef.current;
      const duration = list[idx]?.durationMs || 800;
      timer = setTimeout(() => {
        if (cancelled) return;
        idx = (idx + 1) % list.length;
        setBeatIndex(idx);
        advance();
      }, duration);
    };

    timer = setTimeout(() => {
      if (!cancelled) {
        setBeatIndex(0);
        advance();
      }
    }, 16);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [active, animate, beats]);

  const safeIndex = active && animate ? beatIndex % Math.max(1, beats.length) : 0;
  const current = beats[safeIndex] || beats[0] || { id: "idle", durationMs: 1000 };
  return {
    beat: current.id,
    beatIndex: safeIndex,
  };
}
