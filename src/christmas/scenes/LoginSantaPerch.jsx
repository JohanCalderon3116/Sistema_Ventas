import { useEffect, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { useChristmas } from "../context/ChristmasContext";
import { SantaCharacter } from "../characters/SantaCharacter";
import { SPRING_BOUNCY, SPRING_SOFT } from "../characters/rig/motionPhysics";

/**
 * Full Santa-on-Form Choreographed Lifecycle:
 * 1. walkIn   -> Santa walks in from the outer right corner of the form
 * 2. climb    -> Santa grips and clambers up onto the snowy top rim
 * 3. sitWave  -> Santa sits dangling his boots and waves cheerfully
 * 4. talk     -> Santa talks with real Duolingo visemes, head nods, gestures & speech bubble
 * 5. farewell -> Santa waves goodbye and steps gracefully off-stage
 * 6. rest     -> Serene breathing pause before his next visit!
 */
const SANTA_FORM_BEATS = [
  { id: "walkIn", durationMs: 1600 },
  { id: "climb", durationMs: 1850 },
  { id: "sitWave", durationMs: 2100 },
  { id: "talk", durationMs: 6800 },
  { id: "farewell", durationMs: 1700 },
  { id: "rest", durationMs: 7500 },
];

const SANTA_LOGIN_PHRASES = [
  "¡Jo, jo, jo! ¡Feliz Navidad!",
  "¡Bienvenido a SoftCreate POS!",
  "¡Los duendes preparan los regalos!",
  "¡Que tengas una excelente jornada!",
  "¡La Navidad está llena de sorpresas!",
];

/**
 * Anchored cleanly onto the outer top-right rim of the Login form card.
 * Completely pointer-events: none; never alters card height, fields, or buttons.
 */
export function LoginSantaPerch() {
  const { isChristmasActive, calendar, shouldAnimate, isDark, phaseId } =
    useChristmas();
  const seasonYear = calendar?.seasonYear || new Date().getFullYear();
  const [beatIndex, setBeatIndex] = useState(0);

  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    if (!isChristmasActive || !shouldAnimate) return;

    let cancelled = false;
    let timer = null;
    let idx = 0;

    const advance = () => {
      if (cancelled) return;
      const dur = SANTA_FORM_BEATS[idx]?.durationMs || 2000;
      timer = setTimeout(() => {
        if (cancelled) return;
        idx = (idx + 1) % SANTA_FORM_BEATS.length;
        setBeatIndex(idx);
        if (SANTA_FORM_BEATS[idx]?.id === "talk") {
          setPhraseIdx((p) => p + 1);
        }
        advance();
      }, dur);
    };

    timer = setTimeout(() => {
      if (cancelled) return;
      idx = 0;
      setBeatIndex(0);
      advance();
    }, 350);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [isChristmasActive, shouldAnimate]);

  if (!isChristmasActive) return null;

  // Under prefers-reduced-motion, keep Santa calmly sitting & smiling on the card rim
  const beat = shouldAnimate
    ? SANTA_FORM_BEATS[beatIndex]?.id || "sitWave"
    : "sitWave";

  const santaState =
    beat === "walkIn"
      ? "walk"
      : beat === "climb"
        ? "climb"
        : beat === "sitWave" || beat === "farewell"
          ? "wave"
          : beat === "talk"
            ? "talk"
            : "sit";

  const motionTarget =
    beat === "walkIn"
      ? { x: [64, 18], y: 18, opacity: [0, 1], scale: 0.94 }
      : beat === "climb"
        ? { x: 8, y: [24, 4], opacity: 1, scale: 0.98 }
        : beat === "sitWave"
          ? { x: 0, y: 0, opacity: 1, scale: 1 }
          : beat === "talk"
            ? { x: 0, y: 0, opacity: 1, scale: 1 }
            : beat === "farewell"
              ? { x: 56, y: 14, opacity: 0, scale: 0.9 }
              : { x: 64, y: 20, opacity: 0, scale: 0.88 };

  const phrases =
    phaseId === "velitas"
      ? [
          "¡Feliz Día de las Velitas!",
          "¡Que la luz ilumine tu negocio!",
          "¡Bienvenido a SoftCreate POS!",
        ]
      : phaseId === "novenas"
        ? [
            "¡Llegaron las Novenas de Aguinaldos!",
            "¡Buñuelos, natilla y buenas ventas!",
            "¡Bienvenido a SoftCreate POS!",
          ]
        : phaseId === "findeano" || phaseId === "anonuevo"
          ? [
              `¡Feliz Año Nuevo ${seasonYear + 1}!`,
              "¡Éxitos y prosperidad en SoftCreate POS!",
            ]
          : phaseId === "reyes"
            ? [
                "¡Los Reyes Magos ya vienen en camino!",
                "¡Feliz cierre de Navidad en SoftCreate POS!",
              ]
            : SANTA_LOGIN_PHRASES;

  const activePhrase = phrases[phraseIdx % phrases.length] || phrases[0];

  return (
    <PerchAnchor aria-hidden="true" data-christmas-santa-perch={beat}>
      {/* Side-aligned decorative speech bubble (never clips top viewport or garland!) */}
      <AnimatePresence mode="wait">
        {beat === "talk" && (
          <SideBubble
            key={activePhrase}
            $isDark={isDark}
            initial={{ opacity: 0, x: 12, scale: 0.86 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 8, scale: 0.9 }}
            transition={SPRING_BOUNCY}
          >
            <span className="dot" />
            <span>{activePhrase}</span>
            <span className="tail" />
          </SideBubble>
        )}
      </AnimatePresence>

      <motion.div
        animate={motionTarget}
        transition={
          beat === "walkIn"
            ? { duration: 1.4, ease: "easeOut" }
            : beat === "farewell"
              ? { duration: 1.2, ease: "easeInOut" }
              : beat === "climb"
                ? SPRING_SOFT
                : SPRING_BOUNCY
        }
      >
        <SantaCharacter
          state={santaState}
          animate={shouldAnimate}
          isDark={isDark}
          size={78}
          phrases={phrases}
          showSpeechBubble={false}
        />
      </motion.div>
    </PerchAnchor>
  );
}

const PerchAnchor = styled.div`
  position: absolute;
  top: -74px;
  right: 16px;
  z-index: 10;
  pointer-events: none;
  user-select: none;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;

  /* On narrow mobile screens, anchor Santa cleanly on the top-left of the card
     so he never collides with the fixed top-right theme toggle button! */
  @media (max-width: 640px) {
    top: -66px;
    left: 12px;
    right: auto;
    flex-direction: row-reverse;
    transform: scale(0.84);
    transform-origin: bottom left;

    .tail {
      left: -6px;
      right: auto;
      border-top: none;
      border-right: none;
      border-bottom: 1.5px solid rgba(239, 68, 68, 0.45);
      border-left: 1.5px solid rgba(239, 68, 68, 0.45);
    }
  }

  @media print {
    display: none;
  }
`;

const SideBubble = styled(motion.div)`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 214px;
  padding: 6px 11px;
  border-radius: 13px;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  text-align: left;
  margin-bottom: 10px;
  background: ${({ $isDark }) => ($isDark ? "#18181F" : "#FFFFFF")};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  border: 1.5px solid rgba(239, 68, 68, 0.45);
  box-shadow: ${({ $isDark }) =>
    $isDark
      ? "0 10px 24px rgba(0, 0, 0, 0.58)"
      : "0 8px 20px rgba(15, 23, 42, 0.12)"};

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #ef4444;
    flex-shrink: 0;
  }

  .tail {
    position: absolute;
    right: -6px;
    top: 50%;
    transform: translateY(-50%) rotate(45deg);
    width: 10px;
    height: 10px;
    background: ${({ $isDark }) => ($isDark ? "#18181F" : "#FFFFFF")};
    border-top: 1.5px solid rgba(239, 68, 68, 0.45);
    border-right: 1.5px solid rgba(239, 68, 68, 0.45);
  }
`;
