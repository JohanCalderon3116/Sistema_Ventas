import styled from "styled-components";
import { motion } from "framer-motion";
import {
  DuolingoEyes,
  ExpressiveBrows,
  GroundShadow,
  VisemeMouth,
} from "./rig/CharacterPrimitives";
import {
  RIG_PALETTE,
  SPRING_BOUNCY,
  SPRING_SECONDARY,
  SPRING_SNAPPY,
} from "./rig/motionPhysics";
import {
  useBeatSequence,
  useEyeGaze,
  useNaturalBlink,
} from "./rig/useCharacterRig";

const SOLO_SNOWBALL_BEATS = [
  { id: "crouch", durationMs: 760 },
  { id: "pack", durationMs: 1050 },
  { id: "windup", durationMs: 780 },
  { id: "throw", durationMs: 420 },
  { id: "flight", durationMs: 880 },
  { id: "react", durationMs: 1250 },
  { id: "settle", durationMs: 1050 },
];

const DUO_SNOWBALL_BEATS = [
  { id: "k1_crouch", durationMs: 740 },
  { id: "k1_pack", durationMs: 980 },
  { id: "k1_windup", durationMs: 740 },
  { id: "k1_throw", durationMs: 360 },
  { id: "k1_flight", durationMs: 760 },
  { id: "k1_impact", durationMs: 1200 },
  { id: "rest_mid", durationMs: 880 },

  { id: "k2_crouch", durationMs: 740 },
  { id: "k2_pack", durationMs: 980 },
  { id: "k2_windup", durationMs: 740 },
  { id: "k2_throw", durationMs: 360 },
  { id: "k2_flight", durationMs: 760 },
  { id: "k2_impact", durationMs: 1200 },
  { id: "rest_end", durationMs: 950 },
];

const KID_VARIANTS = {
  1: {
    name: "Mateo",
    skin: RIG_PALETTE.skinLight,
    skinShade: RIG_PALETTE.skinLightShade,
    hair: "#5C3A1B",
    coat: "#EF4444",
    coatDark: "#B91C1C",
    scarf: "#FBBF24",
    scarfDark: "#D97706",
    hat: "#EF4444",
    hatAccent: "#FDE047",
    pants: "#1E293B",
    boots: "#78350F",
    headgear: "beanie",
  },
  2: {
    name: "Sofía",
    skin: RIG_PALETTE.skinWarm,
    skinShade: RIG_PALETTE.skinWarmShade,
    hair: "#312E81",
    coat: "#0EA5E9",
    coatDark: "#0369A1",
    scarf: "#EC4899",
    scarfDark: "#BE185D",
    hat: "#8B5CF6",
    hatAccent: "#F472B6",
    pants: "#334155",
    boots: "#4C1D95",
    headgear: "earmuffs",
  },
};

export function WinterKidCharacter({
  variant = 1,
  state = "idle",
  forcedPhase = null,
  facing = "right",
  animate = true,
  isDark = false,
  size = 152,
  showSoloSnowball = true,
  className,
  style,
}) {
  const palette = KID_VARIANTS[variant] || KID_VARIANTS[1];
  const isBlinking = useNaturalBlink(animate, 5 + variant);
  const autoGaze = useEyeGaze(
    animate && state === "idle" && !forcedPhase,
    2.0,
    5 + variant,
  );

  const isSoloSnowball = !forcedPhase && state === "snowball";
  const { beat: soloBeat } = useBeatSequence(
    SOLO_SNOWBALL_BEATS,
    isSoloSnowball,
    animate,
  );

  const phase = forcedPhase || (isSoloSnowball ? soloBeat : state);

  const isCrouching = phase === "crouch";
  const isPacking = phase === "pack";
  const isWindup = phase === "windup";
  const isThrowing = phase === "throw" || phase === "flight";
  const isReacting = phase === "react" || phase === "celebrate";
  const isHit = phase === "hit";
  const isWaving = phase === "wave";

  const hasSnowballInHand = isPacking || isWindup;

  const eyeMood = isHit ? "wide" : isReacting || isWaving ? "happy" : "normal";

  const browMood = isHit
    ? "worried"
    : isWindup || isPacking
      ? "focused"
      : isReacting || isWaving
        ? "happy"
        : "neutral";

  const mouthShape = isHit
    ? "surprised"
    : isThrowing
      ? "ah"
      : isWindup || isPacking
        ? "determined"
        : isReacting || isWaving
          ? "bigSmile"
          : "smile";

  const gaze =
    isCrouching || isPacking
      ? { x: 1.5, y: 2.4 }
      : isWindup || isThrowing
        ? { x: 2.5, y: -0.4 }
        : autoGaze;

  const rootAnim = !animate
    ? { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
    : isCrouching
      ? { x: 4, y: 18, rotate: 14, scaleX: 1.09, scaleY: 0.87 }
      : isPacking
        ? {
            x: 4,
            y: [16, 13, 16],
            rotate: [12, 8, 12],
            scaleX: [1.08, 1.03, 1.08],
            scaleY: [0.89, 0.94, 0.89],
          }
        : isWindup
          ? { x: -8, y: 2, rotate: -14, scaleX: 0.95, scaleY: 1.05 }
          : isThrowing
            ? { x: 10, y: -4, rotate: 16, scaleX: 0.94, scaleY: 1.07 }
            : isHit
              ? {
                  x: [-10, -4, -10, 0],
                  y: -4,
                  rotate: -18,
                  scaleX: 1.1,
                  scaleY: 0.9,
                }
              : isReacting
                ? {
                    y: [0, -12, 0],
                    scaleX: [1.04, 0.94, 1],
                    scaleY: [0.96, 1.07, 1],
                    rotate: [-3, 4, 0],
                  }
                : {
                    y: [0, -2.5, 0],
                    scaleX: [1, 1.02, 1],
                    scaleY: [1, 0.985, 1],
                    rotate: 0,
                  };

  const rootTrans = isPacking
    ? { duration: 0.34, repeat: Infinity, ease: "easeInOut" }
    : isReacting
      ? { duration: 0.72, repeat: Infinity, ease: "easeInOut" }
      : phase === "idle" || phase === "settle" || isWaving
        ? { duration: 2.9, repeat: Infinity, ease: "easeInOut" }
        : SPRING_BOUNCY;

  const throwArmAnim = !animate
    ? { rotate: 14 }
    : isCrouching
      ? { rotate: -54 }
      : isPacking
        ? { rotate: [-42, -62, -42] }
        : isWindup
          ? { rotate: 132 }
          : isThrowing
            ? { rotate: -102 }
            : isHit
              ? { rotate: 118 }
              : isReacting
                ? { rotate: 136 }
                : isWaving
                  ? { rotate: [120, 152, 114, 150, 120] }
                  : { rotate: [12, 18, 12] };

  const frontArmAnim = !animate
    ? { rotate: -14 }
    : isCrouching
      ? { rotate: 46 }
      : isPacking
        ? { rotate: [42, 62, 42] }
        : isWindup
          ? { rotate: -68 }
          : isThrowing
            ? { rotate: 48 }
            : isHit
              ? { rotate: -120 }
              : isReacting
                ? { rotate: -136 }
                : { rotate: [-12, -18, -12] };

  const headAnim = !animate
    ? { rotate: 0, y: 0 }
    : isCrouching || isPacking
      ? { rotate: 8, y: 3 }
      : isWindup
        ? { rotate: -8, y: -2 }
        : isThrowing
          ? { rotate: 6, y: -2 }
          : isHit
            ? { rotate: -14, y: -3 }
            : isWaving
              ? { rotate: [-5, 5, -5], y: 0 }
              : { rotate: [-1.5, 1.5, -1.5], y: 0 };

  const flipScale = facing === "left" ? -1 : 1;

  return (
    <RigWrap
      className={className}
      style={{ width: size, ...style }}
      aria-hidden="true"
      data-character={`winter-kid-${variant}`}
      data-state={phase}
    >
      <svg
        viewBox="0 0 180 205"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        {showSoloSnowball && (isSoloSnowball || isCrouching || isPacking) && (
          <path
            d="M112 186 Q128 168 148 186 Z"
            fill={RIG_PALETTE.snowWhite}
            stroke={RIG_PALETTE.snowStroke}
            strokeWidth="1"
          />
        )}

        <GroundShadow
          cx={90}
          cy={188}
          rx={30}
          ry={6.5}
          scale={1}
          isDark={isDark}
        />

        {showSoloSnowball &&
          isSoloSnowball &&
          phase === "flight" &&
          animate && (
            <motion.g
              initial={{ x: 112, y: 98, scale: 0.9, opacity: 1 }}
              animate={{
                x: [112, 148, 178],
                y: [98, 66, 94],
                scale: [0.9, 1.05, 0.85],
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 0.58, ease: "easeOut" }}
            >
              <circle
                cx="0"
                cy="0"
                r="9"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="1.2"
              />
            </motion.g>
          )}

        <g transform={`translate(90, 182) scale(${flipScale}, 1)`}>
          <motion.g animate={rootAnim} transition={rootTrans}>
            <g transform="translate(-12, -32)">
              <rect
                x="-7"
                y="0"
                width="14"
                height="22"
                rx="6"
                fill={palette.pants}
              />
              <rect
                x="-9"
                y="18"
                width="20"
                height="12"
                rx="5.5"
                fill={palette.boots}
              />
              <rect
                x="-9"
                y="16"
                width="18"
                height="4.5"
                rx="2"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.6"
              />
            </g>
            <g transform="translate(12, -32)">
              <rect
                x="-7"
                y="0"
                width="14"
                height="22"
                rx="6"
                fill={palette.pants}
              />
              <rect
                x="-9"
                y="18"
                width="20"
                height="12"
                rx="5.5"
                fill={palette.boots}
              />
              <rect
                x="-9"
                y="16"
                width="18"
                height="4.5"
                rx="2"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.6"
              />
            </g>

            <g transform="translate(-25, -74)">
              <motion.g
                animate={throwArmAnim}
                transition={
                  isPacking
                    ? { duration: 0.3, repeat: Infinity, ease: "easeInOut" }
                    : isWaving
                      ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_SNAPPY
                }
              >
                <rect
                  x="-7.5"
                  y="-4"
                  width="15"
                  height="32"
                  rx="7.5"
                  fill={palette.coatDark}
                />
                <circle cx="0" cy="31" r="7.5" fill={palette.scarf} />
                {hasSnowballInHand && (
                  <circle
                    cx="4"
                    cy="34"
                    r="8.5"
                    fill={RIG_PALETTE.snowWhite}
                    stroke={RIG_PALETTE.snowStroke}
                    strokeWidth="1.2"
                  />
                )}
              </motion.g>
            </g>

            <g transform="translate(0, -56)">
              <rect
                x="-27"
                y="-24"
                width="54"
                height="50"
                rx="19"
                fill={palette.coat}
                stroke={palette.coatDark}
                strokeWidth="1"
              />

              <path
                d="M-24 -6 Q0 -2 24 -6 M-25 8 Q0 12 25 8"
                fill="none"
                stroke={palette.coatDark}
                strokeWidth="1.8"
                opacity="0.32"
              />

              <line
                x1="0"
                y1="-22"
                x2="0"
                y2="24"
                stroke={palette.coatDark}
                strokeWidth="2.4"
                opacity="0.55"
              />

              <rect
                x="-28"
                y="20"
                width="56"
                height="8"
                rx="4"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.8"
              />
            </g>

            <g transform="translate(25, -74)">
              <motion.g
                animate={frontArmAnim}
                transition={
                  isPacking
                    ? { duration: 0.3, repeat: Infinity, ease: "easeInOut" }
                    : SPRING_SNAPPY
                }
              >
                <rect
                  x="-7.5"
                  y="-4"
                  width="15"
                  height="32"
                  rx="7.5"
                  fill={palette.coat}
                />
                <circle cx="0" cy="31" r="7.5" fill={palette.scarf} />
              </motion.g>
            </g>

            <g transform="translate(0, -80)">
              <g transform="translate(-18, 2)">
                <motion.g
                  animate={
                    animate
                      ? { rotate: isThrowing ? [18, 34, 18] : [-5, 8, -5] }
                      : { rotate: 0 }
                  }
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <path
                    d="M-6 0 L6 0 L2 24 L-11 22 Z"
                    fill={palette.scarf}
                    stroke={palette.scarfDark}
                    strokeWidth="0.8"
                  />
                </motion.g>
              </g>
              <rect
                x="-25"
                y="-5"
                width="50"
                height="12"
                rx="6"
                fill={palette.scarf}
                stroke={palette.scarfDark}
                strokeWidth="0.8"
              />
            </g>

            <g transform="translate(0, -96)">
              <motion.g animate={headAnim} transition={SPRING_BOUNCY}>
                <circle cx="-26" cy="-12" r="6.2" fill={palette.skinShade} />
                <circle cx="26" cy="-12" r="6.2" fill={palette.skin} />

                <rect
                  x="-26"
                  y="-38"
                  width="52"
                  height="46"
                  rx="22"
                  fill={palette.skin}
                />

                {variant === 1 ? (
                  <path
                    d="M-24 -28 Q-12 -18 0 -29 Q12 -19 24 -28 Q16 -40 -24 -28 Z"
                    fill={palette.hair}
                  />
                ) : (
                  <g>
                    <circle cx="-30" cy="-4" r="9.5" fill={palette.hair} />
                    <circle cx="30" cy="-4" r="9.5" fill={palette.hair} />
                    <path
                      d="M-26 -24 C-26 -42, 26 -42, 26 -24 C14 -30, 4 -22, -4 -28 C-14 -20, -22 -24, -26 -24 Z"
                      fill={palette.hair}
                    />
                  </g>
                )}

                <ellipse
                  cx="-15"
                  cy="-5"
                  rx="5.5"
                  ry="3.4"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.62"
                />
                <ellipse
                  cx="15"
                  cy="-5"
                  rx="5.5"
                  ry="3.4"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.62"
                />

                <g transform="translate(0, -14)">
                  <DuolingoEyes
                    spacing={17}
                    eyeWidth={11}
                    eyeHeight={14.5}
                    pupilRadius={4.0}
                    isBlinking={isBlinking}
                    gaze={gaze}
                    mood={eyeMood}
                    eyelidColor={palette.skin}
                  />
                  <ExpressiveBrows
                    spacing={18}
                    y={-10.5}
                    width={9.5}
                    color={palette.hair}
                    thickness={2.8}
                    mood={browMood}
                  />
                </g>

                <ellipse
                  cx="0"
                  cy="-7"
                  rx="3.8"
                  ry="2.8"
                  fill={RIG_PALETTE.nosePink}
                />
                <VisemeMouth viseme={mouthShape} y={2} scale={0.86} />

                {palette.headgear === "beanie" ? (
                  <g transform="translate(0, -32)">
                    <path
                      d="M-27 4 C-25 -18, -12 -25, 0 -25 C12 -25, 25 -18, 27 4 Z"
                      fill={palette.hat}
                    />
                    <path
                      d="M-23 -3 H23"
                      stroke={palette.hatAccent}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <rect
                      x="-29"
                      y="-1"
                      width="58"
                      height="11"
                      rx="5.5"
                      fill={RIG_PALETTE.snowWhite}
                      stroke={RIG_PALETTE.snowStroke}
                      strokeWidth="0.9"
                    />
                    <motion.circle
                      cx="0"
                      cy="-28"
                      r="8"
                      fill={RIG_PALETTE.snowWhite}
                      stroke={RIG_PALETTE.snowStroke}
                      strokeWidth="0.9"
                      animate={animate ? { y: [0, -2, 0] } : {}}
                      transition={SPRING_SECONDARY}
                    />
                  </g>
                ) : (
                  <g transform="translate(0, -16)">
                    <path
                      d="M-28 2 C-28 -32, 28 -32, 28 2"
                      fill="none"
                      stroke={palette.hat}
                      strokeWidth="5.5"
                      strokeLinecap="round"
                    />

                    <circle
                      cx="-28"
                      cy="4"
                      r="9.5"
                      fill={palette.hatAccent}
                      stroke={palette.hat}
                      strokeWidth="2"
                    />
                    <circle
                      cx="28"
                      cy="4"
                      r="9.5"
                      fill={palette.hatAccent}
                      stroke={palette.hat}
                      strokeWidth="2"
                    />
                  </g>
                )}
              </motion.g>
            </g>

            {isHit && (
              <g transform="translate(8, -72)">
                <motion.g
                  initial={{ scale: 0.2, opacity: 1 }}
                  animate={{ scale: [0.3, 1.35, 1.6], opacity: [1, 0.95, 0] }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="14"
                    fill={RIG_PALETTE.snowWhite}
                    stroke={RIG_PALETTE.snowStroke}
                    strokeWidth="1"
                  />
                  <circle
                    cx="-18"
                    cy="-12"
                    r="5"
                    fill={RIG_PALETTE.snowWhite}
                  />
                  <circle
                    cx="19"
                    cy="-10"
                    r="4.5"
                    fill={RIG_PALETTE.snowWhite}
                  />
                  <circle cx="-14" cy="14" r="4" fill="#BAE6FD" />
                  <circle cx="16" cy="12" r="4.5" fill="#BAE6FD" />
                </motion.g>
              </g>
            )}
          </motion.g>
        </g>
      </svg>
    </RigWrap>
  );
}

export function SnowballFightDuo({ animate = true, isDark = false }) {
  const { beat } = useBeatSequence(DUO_SNOWBALL_BEATS, true, animate);

  const kid1Phase =
    beat === "k1_crouch"
      ? "crouch"
      : beat === "k1_pack"
        ? "pack"
        : beat === "k1_windup"
          ? "windup"
          : beat === "k1_throw"
            ? "throw"
            : beat === "k1_flight"
              ? "flight"
              : beat === "k1_impact"
                ? "react"
                : beat === "k2_impact"
                  ? "hit"
                  : "idle";

  const kid2Phase =
    beat === "k2_crouch"
      ? "crouch"
      : beat === "k2_pack"
        ? "pack"
        : beat === "k2_windup"
          ? "windup"
          : beat === "k2_throw"
            ? "throw"
            : beat === "k2_flight"
              ? "flight"
              : beat === "k2_impact"
                ? "react"
                : beat === "k1_impact"
                  ? "hit"
                  : "idle";

  return (
    <DuoStage aria-hidden="true" data-scene="snowball-fight-duo">
      <svg
        viewBox="0 0 420 200"
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        <path
          d="M16 186 Q95 168 175 184 Q255 194 335 174 Q375 166 404 186 Z"
          fill={isDark ? "#1E293B" : "#E2E8F0"}
          opacity={isDark ? 0.55 : 0.72}
        />

        {beat === "k1_flight" && animate && (
          <motion.g
            key="ball-1-to-2"
            initial={{ x: 122, y: 92, scale: 0.9 }}
            animate={{
              x: [122, 210, 298],
              y: [92, 34, 90],
              scale: [0.9, 1.12, 0.95],
            }}
            transition={{ duration: 0.74, ease: "easeInOut" }}
          >
            <circle
              cx="0"
              cy="0"
              r="9.5"
              fill={RIG_PALETTE.snowWhite}
              stroke={RIG_PALETTE.snowStroke}
              strokeWidth="1.2"
            />
          </motion.g>
        )}

        {beat === "k2_flight" && animate && (
          <motion.g
            key="ball-2-to-1"
            initial={{ x: 298, y: 92, scale: 0.9 }}
            animate={{
              x: [298, 210, 122],
              y: [92, 34, 90],
              scale: [0.9, 1.12, 0.95],
            }}
            transition={{ duration: 0.74, ease: "easeInOut" }}
          >
            <circle
              cx="0"
              cy="0"
              r="9.5"
              fill={RIG_PALETTE.snowWhite}
              stroke={RIG_PALETTE.snowStroke}
              strokeWidth="1.2"
            />
          </motion.g>
        )}
      </svg>

      <KidSlot>
        <WinterKidCharacter
          variant={1}
          forcedPhase={kid1Phase}
          facing="right"
          animate={animate}
          isDark={isDark}
          size={134}
          showSoloSnowball={false}
        />
      </KidSlot>

      <KidSlot>
        <WinterKidCharacter
          variant={2}
          forcedPhase={kid2Phase}
          facing="left"
          animate={animate}
          isDark={isDark}
          size={134}
          showSoloSnowball={false}
        />
      </KidSlot>
    </DuoStage>
  );
}

const RigWrap = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  user-select: none;
`;

const DuoStage = styled.div`
  position: relative;
  width: 100%;
  max-width: 420px;
  height: 196px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 0 18px;
  pointer-events: none;
  user-select: none;
`;

const KidSlot = styled.div`
  position: relative;
  z-index: 2;
`;
