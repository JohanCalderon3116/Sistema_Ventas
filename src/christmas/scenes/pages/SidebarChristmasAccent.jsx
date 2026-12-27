import { useEffect, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { useChristmas } from "../../context/ChristmasContext";
import {
  DuolingoEyes,
  VisemeMouth,
} from "../../characters/rig/CharacterPrimitives";
import { RIG_PALETTE } from "../../characters/rig/motionPhysics";
import { useNaturalBlink } from "../../characters/rig/useCharacterRig";

const BULB_COLORS = ["#FDE68A", "#FB7185", "#34D399", "#FBBF24", "#C4B5FD"];

export function SidebarChristmasTop({ expanded = false }) {
  const { isChristmasActive, shouldAnimate, isDark, phaseId } = useChristmas();

  if (!isChristmasActive) return null;

  const positions = expanded ? [14, 32, 50, 68, 86] : [22, 50, 78];

  return (
    <TopTrimWrap aria-hidden="true" data-christmas-sidebar-top="true">
      <svg
        viewBox="0 0 260 14"
        preserveAspectRatio="none"
        width="100%"
        height="11"
        style={{ display: "block" }}
      >
        <path
          d="M0 0 H260 V4 C230 9 205 2 175 7 C145 12 115 3 85 7 C55 11 25 3 0 6 Z"
          fill={
            isDark ? "rgba(226, 232, 240, 0.14)" : "rgba(148, 163, 184, 0.22)"
          }
        />
      </svg>

      {positions.map((pct, i) => {
        const color =
          phaseId === "velitas"
            ? "#FBBF24"
            : BULB_COLORS[i % BULB_COLORS.length];
        return (
          <MicroBulb
            key={pct}
            $color={color}
            $isDark={isDark}
            style={{ left: `${pct}%` }}
            animate={
              shouldAnimate
                ? { opacity: [0.45, 1, 0.45], scale: [0.9, 1.12, 0.9] }
                : { opacity: 0.85 }
            }
            transition={{
              duration: 3.1 + i * 0.4,
              delay: i * 0.45,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      })}
    </TopTrimWrap>
  );
}

export function SidebarChristmasPeek({ expanded = false }) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();
  const isBlinking = useNaturalBlink(shouldAnimate, 29);
  const [peeking, setPeeking] = useState(false);
  const [actorIdx, setActorIdx] = useState(0);

  useEffect(() => {
    if (!isChristmasActive || !shouldAnimate) return undefined;

    let timerId = null;
    let cancelled = false;

    const schedulePeek = (delayMs) => {
      timerId = setTimeout(() => {
        if (cancelled) return;
        setPeeking(true);
        timerId = setTimeout(() => {
          if (cancelled) return;
          setPeeking(false);
          setActorIdx((prev) => (prev + 1) % 2);
          const nextRest = 18000 + Math.round(Math.random() * 8000);
          schedulePeek(nextRest);
        }, 5600);
      }, delayMs);
    };

    schedulePeek(5000);

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [isChristmasActive, shouldAnimate]);

  if (!isChristmasActive) return null;

  const isVisible = shouldAnimate && peeking;

  return (
    <PeekDock
      $expanded={expanded}
      aria-hidden="true"
      data-christmas-sidebar-peek="true"
    >
      <AnimatePresence>
        {isVisible && (
          <PeekActor
            key={`peek-${actorIdx}`}
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: "spring", stiffness: 210, damping: 20 }}
          >
            {actorIdx === 0 ? (
              <svg
                viewBox="0 0 80 54"
                width="60"
                style={{
                  height: "auto",
                  overflow: "visible",
                  display: "block",
                }}
              >
                <path
                  d="M18 28 C22 10 38 4 54 12 L64 4 C60 16 58 22 60 28 Z"
                  fill="#16A34A"
                />
                <circle cx="64" cy="5" r="4" fill="#FBBF24" />
                <path
                  d="M16 26 H62 L58 32 L50 28 L42 32 L34 28 L26 32 L18 28 Z"
                  fill="#EF4444"
                />

                <path
                  d="M19 34 Q8 28 8 36 Q12 42 20 40 Z"
                  fill={RIG_PALETTE.skinLightShade}
                />
                <path
                  d="M61 34 Q72 28 72 36 Q68 42 60 40 Z"
                  fill={RIG_PALETTE.skinLight}
                />

                <rect
                  x="20"
                  y="24"
                  width="40"
                  height="30"
                  rx="15"
                  fill={RIG_PALETTE.skinLight}
                />

                <g transform="translate(40, 36) scale(0.62)">
                  <DuolingoEyes
                    spacing={17}
                    eyeWidth={11}
                    eyeHeight={14.5}
                    pupilRadius={4.0}
                    isBlinking={isBlinking}
                    mood="happy"
                    eyelidColor={RIG_PALETTE.skinLight}
                  />
                </g>
                <ellipse
                  cx="26"
                  cy="42"
                  rx="3.2"
                  ry="2"
                  fill="#FDA4AF"
                  opacity="0.65"
                />
                <ellipse
                  cx="54"
                  cy="42"
                  rx="3.2"
                  ry="2"
                  fill="#FDA4AF"
                  opacity="0.65"
                />
                <g transform="translate(40, 44) scale(0.55)">
                  <VisemeMouth viseme="bigSmile" y={0} />
                </g>

                <circle
                  cx="22"
                  cy="51"
                  r="5"
                  fill={RIG_PALETTE.skinLight}
                  stroke={isDark ? "#27272A" : "#E2E8F0"}
                  strokeWidth="1"
                />
                <circle
                  cx="58"
                  cy="51"
                  r="5"
                  fill={RIG_PALETTE.skinLight}
                  stroke={isDark ? "#27272A" : "#E2E8F0"}
                  strokeWidth="1"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 80 54"
                width="60"
                style={{
                  height: "auto",
                  overflow: "visible",
                  display: "block",
                }}
              >
                <path
                  d="M18 54 C18 24 28 16 40 16 C52 16 62 24 62 54 Z"
                  fill="#1E293B"
                  stroke={isDark ? "#475569" : "#0F172A"}
                  strokeWidth="1.2"
                />

                <path
                  d="M25 54 C25 32 32 26 40 31 C48 26 55 32 55 54 Z"
                  fill="#F8FAFC"
                />

                <path
                  d="M21 24 C23 10 32 6 40 6 C48 6 57 10 59 24 Z"
                  fill="#8B5CF6"
                />
                <rect
                  x="19"
                  y="20"
                  width="42"
                  height="7"
                  rx="3.5"
                  fill="#F8FAFC"
                  stroke="#CBD5E1"
                  strokeWidth="0.8"
                />
                <circle
                  cx="40"
                  cy="4"
                  r="5"
                  fill="#F8FAFC"
                  stroke="#CBD5E1"
                  strokeWidth="0.8"
                />

                <g transform="translate(40, 35) scale(0.58)">
                  <DuolingoEyes
                    spacing={18}
                    eyeWidth={11}
                    eyeHeight={14.5}
                    pupilRadius={4.0}
                    isBlinking={isBlinking}
                    mood="happy"
                    eyelidColor="#F8FAFC"
                  />
                </g>
                <path
                  d="M35 41 Q40 38 45 41 Q40 46 35 41 Z"
                  fill="#F97316"
                  stroke="#C2410C"
                  strokeWidth="0.7"
                />

                <motion.path
                  d="M60 44 C68 38 72 44 66 50 Z"
                  fill="#1E293B"
                  animate={{ rotate: [-12, 16, -12] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </svg>
            )}
          </PeekActor>
        )}
      </AnimatePresence>
    </PeekDock>
  );
}

const TopTrimWrap = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 16px;
  pointer-events: none;
  user-select: none;
  z-index: 2;
  overflow: visible;

  @media print {
    display: none;
  }
`;

const MicroBulb = styled(motion.span)`
  position: absolute;
  top: 4px;
  width: 5px;
  height: 6.5px;
  margin-left: -2.5px;
  border-radius: 50% 50% 50% 50% / 38% 38% 62% 62%;
  background: ${({ $color }) =>
    `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${$color} 72%)`};
  box-shadow: ${({ $color, $isDark }) =>
    $isDark ? `0 0 8px 1.5px ${$color}99` : `0 0 5px 1px ${$color}88`};
`;

const PeekDock = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  width: ${({ $expanded }) => ($expanded ? "260px" : "88px")};
  height: 54px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  pointer-events: none;
  user-select: none;
  overflow: hidden;
  z-index: 22;
  transition: width 0.35s cubic-bezier(0.16, 1, 0.3, 1);

  @media print {
    display: none;
  }
`;

const PeekActor = styled(motion.div)`
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;
