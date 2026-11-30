import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../../context/ChristmasContext";
import { SoftCreateRobotCharacter } from "../../characters/SoftCreateRobotCharacter";
import { ElfCharacter } from "../../characters/ElfCharacter";
import { PenguinCharacter } from "../../characters/PenguinCharacter";
import {
  LivingChristmasTree,
  LivingGiftBox,
} from "../../characters/objects/LivingHolidayObjects";

/**
 * Flagship Duolingo-grade SoftCreate Robot Workshop vignette tucked cleanly
 * inside DashboardHeader's GreetingCard (zero overflow clipping, zero layout shift).
 */
export function DashboardWorkshopAccent() {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive) return null;

  return (
    <WorkshopBadge aria-hidden="true" data-christmas-dashboard-accent="true">
      <MiniProp>
        <LivingChristmasTree
          animate={shouldAnimate}
          isDark={isDark}
          size={48}
        />
      </MiniProp>

      <RobotSlot>
        <SoftCreateRobotCharacter
          state="checkoutCheer"
          wearingHatAlways
          animate={shouldAnimate}
          isDark={isDark}
          size={62}
        />
      </RobotSlot>

      <MiniProp>
        <LivingGiftBox
          animate={shouldAnimate}
          isDark={isDark}
          size={36}
          boxColor="#8B5CF6"
          ribbonColor="#FDE047"
        />
      </MiniProp>
    </WorkshopBadge>
  );
}

/**
 * Full-Rigged Duolingo Holiday Workshop empty states for Dashboard cards
 * (Top 5 productos, Top 10 PMV) when no records match the selected date range.
 * Composes our authentic articulated Phase 2 characters alongside sleek 2-tone props.
 */
export function DashboardEmptyHolidayScene({ variant = "top5" }) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive) return null;

  return (
    <EmptyWrap aria-hidden="true" data-christmas-dashboard-empty={variant}>
      {variant === "top5" ? (
        <SceneRow>
          {/* Sleek 2-Tone Glossy Display Pedestal Shelf */}
          <PropSvg
            viewBox="0 0 112 138"
            width="96"
            style={{ height: "auto", overflow: "visible", display: "block" }}
          >
            <ellipse
              cx="56"
              cy="128"
              rx="48"
              ry="6"
              fill={isDark ? "#000000" : "#94A3B8"}
              opacity={isDark ? "0.45" : "0.24"}
            />
            <rect
              x="14"
              y="22"
              width="84"
              height="102"
              rx="13"
              fill={isDark ? "#18181F" : "#FFFFFF"}
              stroke={isDark ? "#3F3F46" : "#CBD5E1"}
              strokeWidth="2"
            />
            {/* Glossy top snow trim on shelf */}
            <path
              d="M17 24 Q34 15 56 22 Q78 15 95 24 Q92 31 82 28 Q70 33 56 28 Q42 33 30 28 Q20 31 17 24 Z"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="0.9"
            />
            <line
              x1="22"
              y1="62"
              x2="90"
              y2="62"
              stroke={isDark ? "#27272A" : "#E2E8F0"}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="22"
              y1="94"
              x2="90"
              y2="94"
              stroke={isDark ? "#27272A" : "#E2E8F0"}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Wrapped holiday product waiting on shelf */}
            <g transform="translate(40, 60)">
              <motion.g
                animate={shouldAnimate ? { y: [0, -2.5, 0] } : {}}
                transition={{
                  duration: 2.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <rect
                  x="-12"
                  y="-22"
                  width="24"
                  height="22"
                  rx="5"
                  fill="#8B5CF6"
                  stroke="#6D28D9"
                  strokeWidth="1.2"
                />
                <rect x="-3" y="-22" width="6" height="22" fill="#FDE047" />
                <rect x="-12" y="-13" width="24" height="5" fill="#FDE047" />
              </motion.g>
            </g>
            {/* Empty dashed slot awaiting top sellers */}
            <rect
              x="60"
              y="38"
              width="24"
              height="20"
              rx="5"
              fill="none"
              stroke={isDark ? "#52525B" : "#94A3B8"}
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <rect
              x="28"
              y="70"
              width="56"
              height="20"
              rx="5.5"
              fill="none"
              stroke={isDark ? "#52525B" : "#94A3B8"}
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            {/* Twinkling star above shelf */}
            {shouldAnimate && (
              <motion.path
                d="M96 10 L98 15 L103 17 L98 19 L96 24 L94 19 L89 17 L94 15 Z"
                fill="#FDE047"
                animate={{ opacity: [0.35, 1, 0.35], scale: [0.8, 1.15, 0.8] }}
                transition={{ duration: 2.2, repeat: Infinity }}
              />
            )}
          </PropSvg>

          {/* FULL-RIGGED Duolingo Workshop Elf carrying gift! */}
          <CharacterSlot>
            <ElfCharacter
              state="carryGift"
              animate={shouldAnimate}
              isDark={isDark}
              size={116}
            />
          </CharacterSlot>
        </SceneRow>
      ) : (
        <SceneRow>
          {/* Sleek Animated 2-Tone Glossy Gift Bar Chart Columns */}
          <PropSvg
            viewBox="0 0 116 132"
            width="104"
            style={{ height: "auto", overflow: "visible", display: "block" }}
          >
            <ellipse
              cx="58"
              cy="122"
              rx="50"
              ry="6"
              fill={isDark ? "#000000" : "#94A3B8"}
              opacity={isDark ? "0.45" : "0.24"}
            />
            {[
              { x: 24, h: 36, c: "#8B5CF6", s: "#6D28D9", r: "#FDE047", d: 0 },
              { x: 56, h: 56, c: "#10B981", s: "#047857", r: "#FEF08A", d: 0.35 },
              { x: 88, h: 78, c: "#EF4444", s: "#B91C1C", r: "#FDE047", d: 0.7 },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x}, 118)`}>
                <motion.g
                  animate={
                    shouldAnimate ? { scaleY: [0.94, 1.06, 0.94] } : {}
                  }
                  transition={{
                    duration: 2.8,
                    delay: b.d,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <rect
                    x="-12"
                    y={-b.h}
                    width="24"
                    height={b.h}
                    rx="6"
                    fill={b.c}
                    stroke={b.s}
                    strokeWidth="1.2"
                  />
                  {/* Glossy highlight & ribbon */}
                  <rect
                    x="-9"
                    y={-b.h + 4}
                    width="5"
                    height={b.h - 8}
                    rx="2.5"
                    fill="#FFFFFF"
                    opacity="0.2"
                  />
                  <rect
                    x="-2.8"
                    y={-b.h}
                    width="5.6"
                    height={b.h}
                    fill={b.r}
                  />
                  {/* Bow atop tallest gift column */}
                  {i === 2 && (
                    <g transform={`translate(0, ${-b.h})`}>
                      <path
                        d="M0 0 C-7 -10 -13 -3 -5 0 Z M0 0 C7 -10 13 -3 5 0 Z"
                        fill="#FDE047"
                      />
                      <circle cx="0" cy="0" r="2.6" fill="#D97706" />
                    </g>
                  )}
                </motion.g>
              </g>
            ))}
            {shouldAnimate && (
              <motion.path
                d="M88 18 L90 23 L95 25 L90 27 L88 32 L86 27 L81 25 L86 23 Z"
                fill="#FDE047"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.75, 1.15, 0.75] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              />
            )}
          </PropSvg>

          {/* FULL-RIGGED Duolingo Winter Penguin Celebrating! */}
          <CharacterSlot>
            <PenguinCharacter
              state="celebrate"
              animate={shouldAnimate}
              isDark={isDark}
              size={116}
            />
          </CharacterSlot>
        </SceneRow>
      )}

      <EmptyCaption $isDark={isDark}>
        {variant === "top5"
          ? "Taller listo — aún sin ventas en este periodo"
          : "Sin productos registrados en el rango actual"}
      </EmptyCaption>
    </EmptyWrap>
  );
}

const WorkshopBadge = styled.div`
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 6px;
  margin: -8px 0 -10px;
  pointer-events: none;
  user-select: none;

  @media (max-width: 900px) {
    display: none;
  }

  @media print {
    display: none;
  }
`;

const RobotSlot = styled.div`
  display: flex;
  align-items: flex-end;
  margin-bottom: -2px;
`;

const MiniProp = styled.div`
  display: flex;
  align-items: flex-end;
  margin-bottom: 2px;
`;

const EmptyWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px 14px 24px;
  text-align: center;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;

const SceneRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 6px;
`;

const PropSvg = styled.svg`
  flex-shrink: 0;
`;

const CharacterSlot = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  margin-bottom: -4px;
`;

const EmptyCaption = styled.span`
  font-size: 12.5px;
  font-weight: 500;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
`;
