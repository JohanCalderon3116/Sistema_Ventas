import { useEffect, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { useChristmas } from "../context/ChristmasContext";
import { getNextChristmasCountdown } from "../config/christmasCalendar";
import { SPRING_SNAPPY } from "../characters/rig/motionPhysics";

/**
 * 5-Tier Dynamic Urgency Color & Animation Escalation:
 * calm (>4d) -> approaching (2-4d) -> soon (24-48h) -> imminent (6-24h) -> critical (<6h)
 * Keeps SoftCreate neutral white/dark surfaces intact while shifting accents,
 * glowing halos, shimmer progress bar, and clock motion tempo smoothly.
 */
const URGENCY_PALETTES = {
  calm: {
    badge: "Próxima fecha",
    primary: "#8B5CF6",
    secondary: "#38BDF8",
    textDark: "#C4B5FD",
    textLight: "#6D28D9",
    gradient: "linear-gradient(135deg, #8B5CF6 0%, #6366F1 55%, #38BDF8 100%)",
    glow: "rgba(139, 92, 246, 0.24)",
    borderDark: "rgba(139, 92, 246, 0.36)",
    borderLight: "rgba(139, 92, 246, 0.28)",
    pulseSec: 3.2,
    wiggleDeg: 4,
  },
  approaching: {
    badge: "¡Ya casi llega!",
    primary: "#10B981",
    secondary: "#FBBF24",
    textDark: "#6EE7B7",
    textLight: "#047857",
    gradient: "linear-gradient(135deg, #10B981 0%, #14B8A6 55%, #FBBF24 100%)",
    glow: "rgba(16, 185, 129, 0.28)",
    borderDark: "rgba(16, 185, 129, 0.4)",
    borderLight: "rgba(16, 185, 129, 0.3)",
    pulseSec: 2.4,
    wiggleDeg: 6,
  },
  soon: {
    badge: "¡Falta muy poco!",
    primary: "#F59E0B",
    secondary: "#F97316",
    textDark: "#FDE68A",
    textLight: "#B45309",
    gradient: "linear-gradient(135deg, #FBBF24 0%, #F59E0B 50%, #F97316 100%)",
    glow: "rgba(245, 158, 11, 0.34)",
    borderDark: "rgba(245, 158, 11, 0.45)",
    borderLight: "rgba(245, 158, 11, 0.36)",
    pulseSec: 1.75,
    wiggleDeg: 9,
  },
  imminent: {
    badge: "¡Cambio inminente!",
    primary: "#EF4444",
    secondary: "#FB7185",
    textDark: "#FCA5A5",
    textLight: "#B91C1C",
    gradient: "linear-gradient(135deg, #F97316 0%, #EF4444 55%, #FB7185 100%)",
    glow: "rgba(239, 68, 68, 0.4)",
    borderDark: "rgba(239, 68, 68, 0.52)",
    borderLight: "rgba(239, 68, 68, 0.4)",
    pulseSec: 1.2,
    wiggleDeg: 13,
  },
  critical: {
    badge: "¡Recta final!",
    primary: "#DC2626",
    secondary: "#FDE047",
    textDark: "#FEF08A",
    textLight: "#B91C1C",
    gradient:
      "linear-gradient(135deg, #DC2626 0%, #EF4444 45%, #F59E0B 78%, #FDE047 100%)",
    glow: "rgba(220, 38, 38, 0.52)",
    borderDark: "rgba(239, 68, 68, 0.68)",
    borderLight: "rgba(220, 38, 38, 0.52)",
    pulseSec: 0.85,
    wiggleDeg: 17,
  },
};

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

/**
 * Charming Duolingo-style animated holiday alarm clock whose bell chime speed
 * and aura energy escalate as the next Colombian calendar milestone nears.
 */
function HolidayClockEmblem({ palette, urgency, animate, isDark, seconds }) {
  const isUrgent = urgency === "imminent" || urgency === "critical";
  const secAngle = (seconds % 60) * 6;

  return (
    <ClockWrap>
      <svg
        viewBox="0 0 46 46"
        width="38"
        height="38"
        style={{ overflow: "visible", display: "block" }}
      >
        {/* Expanding Urgency Aura Ring */}
        {animate && (
          <motion.circle
            cx="23"
            cy="25"
            r="16"
            fill="none"
            stroke={palette.primary}
            strokeWidth={isUrgent ? "2.2" : "1.4"}
            animate={{
              scale: [0.95, isUrgent ? 1.38 : 1.22, 0.95],
              opacity: [0.55, 0, 0.55],
            }}
            transition={{
              duration: palette.pulseSec,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        )}

        <g transform="translate(23, 25)">
          <motion.g
            animate={
              animate
                ? {
                    rotate: [
                      0,
                      -palette.wiggleDeg,
                      palette.wiggleDeg,
                      -palette.wiggleDeg * 0.6,
                      0,
                    ],
                    scale: isUrgent ? [1, 1.07, 1] : [1, 1.02, 1],
                  }
                : { rotate: 0, scale: 1 }
            }
            transition={{
              duration: palette.pulseSec,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Twin Festive Alarm Bells */}
            <circle
              cx="-11"
              cy="-13"
              r="5.5"
              fill={palette.secondary}
              stroke={palette.primary}
              strokeWidth="1.2"
            />
            <circle
              cx="11"
              cy="-13"
              r="5.5"
              fill={palette.secondary}
              stroke={palette.primary}
              strokeWidth="1.2"
            />
            {/* Top Handle Arch */}
            <path
              d="M-6 -16 Q0 -21 6 -16"
              fill="none"
              stroke={palette.primary}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Little Feet */}
            <line
              x1="-9"
              y1="12"
              x2="-12.5"
              y2="16.5"
              stroke={palette.primary}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line
              x1="9"
              y1="12"
              x2="12.5"
              y2="16.5"
              stroke={palette.primary}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Outer Glossy Clock Case */}
            <circle
              cx="0"
              cy="0"
              r="14.5"
              fill={palette.primary}
            />
            {/* Crisp Clock Dial Face */}
            <circle
              cx="0"
              cy="0"
              r="11.2"
              fill={isDark ? "#14141B" : "#FFFFFF"}
            />
            {/* Hour Markers */}
            <circle cx="0" cy="-8.2" r="1.2" fill={palette.primary} />
            <circle cx="8.2" cy="0" r="1.1" fill={palette.secondary} />
            <circle cx="0" cy="8.2" r="1.1" fill={palette.secondary} />
            <circle cx="-8.2" cy="0" r="1.1" fill={palette.secondary} />
            {/* Fixed Minute Hand */}
            <line
              x1="0"
              y1="0"
              x2="4.8"
              y2="-4.2"
              stroke={isDark ? "#F4F4F5" : "#18181B"}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {/* Live Ticking Second Hand */}
            <g transform={`rotate(${secAngle})`}>
              <line
                x1="0"
                y1="1.5"
                x2="0"
                y2="-7.8"
                stroke={palette.primary}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </g>
            {/* Center Pin */}
            <circle cx="0" cy="0" r="2.2" fill={palette.secondary} />
          </motion.g>
        </g>

        {/* Floating Urgency Sparkle Star */}
        {animate && (
          <motion.path
            d="M40 5 L41.4 8.2 L44.6 9.6 L41.4 11 L40 14.2 L38.6 11 L35.4 9.6 L38.6 8.2 Z"
            fill={palette.secondary}
            animate={{
              opacity: [0.35, 1, 0.35],
              scale: [0.75, 1.2, 0.75],
            }}
            transition={{
              duration: Math.max(0.8, palette.pulseSec * 0.9),
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )}
      </svg>
    </ClockWrap>
  );
}

function FlipDigitTile({
  value,
  label,
  palette,
  isDark,
  animate,
  highlight = false,
  isUrgent = false,
}) {
  const formatted = pad2(value);

  return (
    <TileWrap>
      <DigitBox
        $isDark={isDark}
        $borderColor={isDark ? palette.borderDark : palette.borderLight}
        $glow={palette.glow}
        $highlight={highlight}
        $isUrgent={isUrgent}
        $pulseSec={palette.pulseSec}
        $animate={animate}
      >
        <SplitLine $isDark={isDark} />
        <DigitViewport>
          {animate ? (
            <AnimatePresence mode="popLayout" initial={false}>
              <DigitNum
                key={formatted}
                $isDark={isDark}
                $color={
                  highlight
                    ? isDark
                      ? palette.textDark
                      : palette.textLight
                    : isDark
                      ? "#FAFAFA"
                      : "#111827"
                }
                initial={{ y: 11, opacity: 0, scale: 0.84 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -11, opacity: 0, scale: 0.84 }}
                transition={SPRING_SNAPPY}
              >
                {formatted}
              </DigitNum>
            </AnimatePresence>
          ) : (
            <StaticNum
              $color={
                highlight
                  ? isDark
                    ? palette.textDark
                    : palette.textLight
                  : isDark
                    ? "#FAFAFA"
                    : "#111827"
              }
            >
              {formatted}
            </StaticNum>
          )}
        </DigitViewport>
      </DigitBox>
      <UnitLabel $isDark={isDark}>{label}</UnitLabel>
    </TileWrap>
  );
}

/**
 * Live animated countdown widget for the SoftCreate POS Home page.
 * Counts down in America/Bogota time to the exact next date transition in the
 * Colombia Christmas 2026 calendar, smoothly shifting colors and motion energy
 * as the milestone approaches (calm violet -> emerald -> amber -> crimson).
 * Strictly pointer-events: none; auto-pauses when tab is hidden; 0% footprint off-season.
 */
export function HomeChristmasCountdown() {
  const { calendar, isChristmasActive, shouldAnimate, isPageVisible, isDark } =
    useChristmas();
  const [tickNow, setTickNow] = useState(() => new Date());

  useEffect(() => {
    if (!isChristmasActive || !isPageVisible) return undefined;
    const id = setInterval(() => {
      setTickNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, [isChristmasActive, isPageVisible]);

  if (!isChristmasActive) return null;

  const info = getNextChristmasCountdown(calendar, tickNow);
  if (!info) return null;

  const palette = URGENCY_PALETTES[info.urgency] || URGENCY_PALETTES.calm;
  const isUrgent = info.urgency === "imminent" || info.urgency === "critical";

  return (
    <CountdownCard
      $isDark={isDark}
      $borderColor={isDark ? palette.borderDark : palette.borderLight}
      $glow={palette.glow}
      $isUrgent={isUrgent}
      $pulseSec={palette.pulseSec}
      $animate={shouldAnimate}
      aria-hidden="true"
      data-christmas-countdown={info.target.phaseId}
      data-christmas-urgency={info.urgency}
    >
      <TopRow>
        <ClockAndMeta>
          <HolidayClockEmblem
            palette={palette}
            urgency={info.urgency}
            animate={shouldAnimate}
            isDark={isDark}
            seconds={info.seconds}
          />
          <MetaText>
            <UrgencyRow>
              <UrgencyTag
                $gradient={palette.gradient}
                $animate={shouldAnimate}
                $pulseSec={palette.pulseSec}
                $isUrgent={isUrgent}
              >
                <span className="pulse-dot" />
                <span>{palette.badge}</span>
              </UrgencyTag>
              <DateTag $isDark={isDark}>{info.target.shortDateLabel}</DateTag>
            </UrgencyRow>
            <TargetTitle $isDark={isDark}>
              <span className="prefix">Falta para</span>{" "}
              <strong style={{ color: isDark ? palette.textDark : palette.textLight }}>
                {info.target.label}
              </strong>
            </TargetTitle>
          </MetaText>
        </ClockAndMeta>

        <TilesRow>
          <FlipDigitTile
            value={info.days}
            label="Días"
            palette={palette}
            isDark={isDark}
            animate={shouldAnimate}
          />
          <Colon
            $color={palette.primary}
            $animate={shouldAnimate}
            $pulseSec={palette.pulseSec}
          >
            :
          </Colon>
          <FlipDigitTile
            value={info.hours}
            label="Hrs"
            palette={palette}
            isDark={isDark}
            animate={shouldAnimate}
          />
          <Colon
            $color={palette.primary}
            $animate={shouldAnimate}
            $pulseSec={palette.pulseSec}
          >
            :
          </Colon>
          <FlipDigitTile
            value={info.minutes}
            label="Min"
            palette={palette}
            isDark={isDark}
            animate={shouldAnimate}
          />
          <Colon
            $color={palette.primary}
            $animate={shouldAnimate}
            $pulseSec={palette.pulseSec}
          >
            :
          </Colon>
          <FlipDigitTile
            value={info.seconds}
            label="Seg"
            palette={palette}
            isDark={isDark}
            animate={shouldAnimate}
            highlight
            isUrgent={isUrgent}
          />
        </TilesRow>
      </TopRow>

      {/* Luminous Urgency-Gradient Progress Track */}
      <ProgressWrap>
        <ProgressTrack $isDark={isDark}>
          <ProgressFill
            $gradient={palette.gradient}
            $glow={palette.glow}
            $animate={shouldAnimate}
            style={{ width: `${Math.round(info.progress * 100)}%` }}
          >
            {shouldAnimate && <CometHead $color={palette.secondary} />}
          </ProgressFill>
        </ProgressTrack>
      </ProgressWrap>
    </CountdownCard>
  );
}

const glowPulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 0 0 transparent;
  }
  50% {
    box-shadow: 0 0 18px 1px var(--urgency-glow);
  }
`;

const colonBlink = keyframes`
  0%, 100% { opacity: 0.95; transform: scale(1); }
  50% { opacity: 0.3; transform: scale(0.88); }
`;

const shimmerSlide = keyframes`
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
`;

const beaconPing = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.45); opacity: 0.55; }
`;

const CountdownCard = styled.div`
  --urgency-glow: ${({ $glow }) => $glow};
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 14px 9px;
  border-radius: 14px;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(18, 18, 24, 0.86)" : "rgba(248, 250, 252, 0.92)"};
  border: 1.2px solid ${({ $borderColor }) => $borderColor};
  box-shadow: 0 4px 16px -4px ${({ $glow }) => $glow};
  pointer-events: none;
  user-select: none;
  flex-shrink: 0;
  transition: border-color 0.6s ease, box-shadow 0.6s ease;

  ${({ $animate, $isUrgent, $pulseSec }) =>
    $animate &&
    $isUrgent &&
    css`
      animation: ${glowPulse} ${$pulseSec}s ease-in-out infinite;
    `}

  @media (max-width: 640px) {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
  }
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;

  @media (max-width: 560px) {
    justify-content: center;
    gap: 10px;
  }
`;

const ClockAndMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
`;

const ClockWrap = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const MetaText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
`;

const UrgencyRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const UrgencyTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  background: ${({ $gradient }) => $gradient};
  color: #ffffff;
  font-family: "Poppins", sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);

  .pulse-dot {
    width: 5.5px;
    height: 5.5px;
    border-radius: 50%;
    background: #ffffff;
    ${({ $animate, $pulseSec }) =>
      $animate &&
      css`
        animation: ${beaconPing} ${Math.max(0.75, $pulseSec * 0.7)}s ease-in-out
          infinite;
      `}
  }
`;

const DateTag = styled.span`
  font-family: "Poppins", sans-serif;
  font-size: 10.5px;
  font-weight: 600;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#64748B")};
`;

const TargetTitle = styled.span`
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.25;
  white-space: nowrap;
  color: ${({ $isDark }) => ($isDark ? "#D4D4D8" : "#3F3F46")};

  .prefix {
    opacity: 0.85;
  }

  strong {
    font-weight: 700;
    transition: color 0.5s ease;
  }
`;

const TilesRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 4px;
`;

const TileWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
`;

const DigitBox = styled.div`
  position: relative;
  width: 38px;
  height: 36px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: ${({ $isDark }) => ($isDark ? "#0A0A0F" : "#FFFFFF")};
  border: 1.2px solid
    ${({ $borderColor, $highlight, $isDark }) =>
      $highlight
        ? $borderColor
        : $isDark
          ? "rgba(255, 255, 255, 0.1)"
          : "rgba(15, 23, 42, 0.1)"};
  box-shadow: ${({ $highlight, $glow, $isDark }) =>
    $highlight
      ? `0 2px 10px -2px ${$glow}`
      : $isDark
        ? "inset 0 1px 0 rgba(255,255,255,0.06)"
        : "0 2px 6px rgba(15,23,42,0.05)"};
  transition: border-color 0.5s ease, box-shadow 0.5s ease;

  @media (max-width: 420px) {
    width: 34px;
    height: 33px;
  }
`;

const SplitLine = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(15, 23, 42, 0.06)"};
  pointer-events: none;
`;

const DigitViewport = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const DigitNum = styled(motion.span)`
  font-family: "Poppins", monospace;
  font-variant-numeric: tabular-nums;
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
  color: ${({ $color }) => $color};
  transition: color 0.5s ease;
`;

const StaticNum = styled.span`
  font-family: "Poppins", monospace;
  font-variant-numeric: tabular-nums;
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
  color: ${({ $color }) => $color};
`;

const UnitLabel = styled.span`
  font-family: "Poppins", sans-serif;
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${({ $isDark }) => ($isDark ? "#71717A" : "#64748B")};
`;

const Colon = styled.span`
  font-family: "Poppins", sans-serif;
  font-size: 16px;
  font-weight: 800;
  line-height: 34px;
  color: ${({ $color }) => $color};
  ${({ $animate, $pulseSec }) =>
    $animate &&
    css`
      animation: ${colonBlink} ${Math.max(0.85, Math.min(1.6, $pulseSec))}s
        ease-in-out infinite;
    `}
`;

const ProgressWrap = styled.div`
  width: 100%;
`;

const ProgressTrack = styled.div`
  position: relative;
  width: 100%;
  height: 5px;
  border-radius: 999px;
  overflow: hidden;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.08)"};
`;

const ProgressFill = styled.div`
  position: relative;
  height: 100%;
  border-radius: 999px;
  background: ${({ $gradient }) => $gradient};
  background-size: 200% 100%;
  box-shadow: 0 0 10px ${({ $glow }) => $glow};
  transition: width 0.8s ease, background 0.6s ease;

  ${({ $animate }) =>
    $animate &&
    css`
      animation: ${shimmerSlide} 3.2s linear infinite;
    `}
`;

const CometHead = styled.span`
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 8px 2px ${({ $color }) => $color};
`;
