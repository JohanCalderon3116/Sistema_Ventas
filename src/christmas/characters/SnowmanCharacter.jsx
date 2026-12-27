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

const LOSE_NOSE_BEATS = [
  { id: "inhale", durationMs: 820 },
  { id: "sneeze", durationMs: 650 },
  { id: "noseOff", durationMs: 2200 },
  { id: "retrieve", durationMs: 1250 },
  { id: "happy", durationMs: 2050 },
];

const MELT_BEATS = [
  { id: "wobble", durationMs: 1100 },
  { id: "melted", durationMs: 2300 },
  { id: "sparkle", durationMs: 900 },
  { id: "rebuild", durationMs: 2150 },
];

export function SnowmanCharacter({
  state = "idle",
  animate = true,
  isDark = false,
  size = 160,
  className,
  style,
}) {
  const isBlinking = useNaturalBlink(animate, 3);
  const autoGaze = useEyeGaze(animate && state === "idle", 2.0, 3);

  const isWaving = state === "wave";
  const isLosingNose = state === "loseNose";
  const isMelting = state === "meltRebuild";

  const { beat: noseBeat } = useBeatSequence(
    LOSE_NOSE_BEATS,
    isLosingNose,
    animate,
  );
  const { beat: meltBeat } = useBeatSequence(MELT_BEATS, isMelting, animate);

  const isMelted =
    isMelting && (meltBeat === "melted" || meltBeat === "sparkle");

  const eyeMood = isWaving
    ? "happy"
    : isLosingNose
      ? noseBeat === "inhale"
        ? "sleepy"
        : noseBeat === "sneeze" || noseBeat === "noseOff"
          ? "wide"
          : noseBeat === "happy"
            ? "happy"
            : "normal"
      : isMelting
        ? meltBeat === "wobble"
          ? "wide"
          : meltBeat === "rebuild"
            ? "happy"
            : "normal"
        : "normal";

  const browMood =
    (isLosingNose && (noseBeat === "noseOff" || noseBeat === "sneeze")) ||
    (isMelting && meltBeat === "melted")
      ? "worried"
      : isWaving ||
          (isLosingNose && noseBeat === "happy") ||
          (isMelting && meltBeat === "rebuild")
        ? "happy"
        : "neutral";

  const mouthShape = isWaving
    ? "bigSmile"
    : isLosingNose
      ? noseBeat === "sneeze"
        ? "ah"
        : noseBeat === "noseOff"
          ? "surprised"
          : noseBeat === "happy"
            ? "bigSmile"
            : "smile"
      : isMelting
        ? meltBeat === "melted" || meltBeat === "wobble"
          ? "oh"
          : meltBeat === "rebuild"
            ? "bigSmile"
            : "smile"
        : "smile";

  const gaze =
    isLosingNose && noseBeat === "noseOff"
      ? { x: 2.2, y: 2.8 }
      : isLosingNose && noseBeat === "retrieve"
        ? { x: 1.6, y: 1.2 }
        : autoGaze;

  const baseBodyAnim = !animate
    ? { scaleX: 1, scaleY: 1, y: 0 }
    : isMelted
      ? { scaleX: 1.55, scaleY: 0.24, y: 24 }
      : isMelting && meltBeat === "wobble"
        ? { scaleX: [1, 1.08, 0.96, 1.08], scaleY: [1, 0.92, 1.04, 0.92], y: 0 }
        : isMelting && meltBeat === "rebuild"
          ? { scaleX: 1, scaleY: 1, y: 0 }
          : isLosingNose && noseBeat === "inhale"
            ? { scaleX: 1.08, scaleY: 0.91, y: 3 }
            : isLosingNose && noseBeat === "sneeze"
              ? { scaleX: 0.92, scaleY: 1.09, y: -6 }
              : {
                  scaleX: [1, 1.025, 1],
                  scaleY: [1, 0.975, 1],
                  y: 0,
                };

  const headAnim = !animate
    ? { y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
    : isMelted
      ? { y: 66, rotate: 0, scaleX: 1.15, scaleY: 0.62 }
      : isMelting && meltBeat === "wobble"
        ? { y: 4, rotate: [-8, 8, -8], scaleX: 1, scaleY: 1 }
        : isLosingNose && noseBeat === "inhale"
          ? { y: -4, rotate: -10, scaleX: 0.96, scaleY: 1.05 }
          : isLosingNose && noseBeat === "sneeze"
            ? { y: 4, rotate: 14, scaleX: 1.06, scaleY: 0.94 }
            : isLosingNose && noseBeat === "noseOff"
              ? { y: 2, rotate: 8, scaleX: 1, scaleY: 1 }
              : isWaving
                ? { y: [0, -3, 0], rotate: [-4, 4, -4], scaleX: 1, scaleY: 1 }
                : {
                    y: [0, -2, 0],
                    rotate: [-1.5, 1.5, -1.5],
                    scaleX: 1,
                    scaleY: 1,
                  };

  const carrotAnim = !animate
    ? { x: 0, y: 0, rotate: 0 }
    : isLosingNose
      ? noseBeat === "sneeze"
        ? { x: 34, y: 12, rotate: 75 }
        : noseBeat === "noseOff"
          ? { x: 44, y: 84, rotate: 155 }
          : noseBeat === "retrieve"
            ? { x: 18, y: 28, rotate: 38 }
            : { x: 0, y: 0, rotate: 0 }
      : isMelted
        ? { x: 0, y: 2, rotate: 14 }
        : { x: 0, y: 0, rotate: 0 };

  const hatAnim = !animate
    ? { y: 0, rotate: -5 }
    : isWaving
      ? { y: [0, -14, 0], rotate: [-5, 14, -5] }
      : isLosingNose && noseBeat === "sneeze"
        ? { y: -12, rotate: -18 }
        : isMelted
          ? { y: 8, rotate: 6 }
          : { y: [0, -1.5, 0], rotate: -5 };

  const rightArmAnim = !animate
    ? { rotate: 0 }
    : isWaving
      ? { rotate: [-6, -34, -2, -36, -6] }
      : isLosingNose && noseBeat === "retrieve"
        ? { rotate: 42 }
        : isLosingNose && noseBeat === "noseOff"
          ? { rotate: -26 }
          : isMelted
            ? { rotate: 46, y: 42 }
            : { rotate: [-4, 6, -4] };

  const leftArmAnim = !animate
    ? { rotate: 0 }
    : isLosingNose && noseBeat === "noseOff"
      ? { rotate: 26 }
      : isMelted
        ? { rotate: -46, y: 42 }
        : { rotate: [4, -6, 4] };

  return (
    <RigWrap
      className={className}
      style={{ width: size, ...style }}
      aria-hidden="true"
      data-character="snowman"
      data-state={state}
    >
      <svg
        viewBox="0 0 180 210"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <g transform="translate(90, 189)">
          <motion.ellipse
            cx={0}
            cy={0}
            rx={56}
            ry={11}
            fill={isDark ? "#38BDF8" : "#7DD3FC"}
            animate={{
              scaleX: isMelted ? 1.12 : 0.01,
              scaleY: isMelted ? 1 : 0.01,
              opacity: isMelted ? (isDark ? 0.45 : 0.55) : 0,
            }}
            transition={SPRING_BOUNCY}
          />
        </g>

        <GroundShadow
          cx={90}
          cy={193}
          rx={isMelted ? 52 : 40}
          ry={7.5}
          scale={1}
          isDark={isDark}
        />

        <g transform="translate(90, 186)">
          <motion.g
            animate={baseBodyAnim}
            transition={
              state === "idle" || isWaving
                ? { duration: 3.0, repeat: Infinity, ease: "easeInOut" }
                : SPRING_BOUNCY
            }
          >
            <g transform="translate(-36, -56)">
              <motion.g animate={leftArmAnim} transition={SPRING_BOUNCY}>
                <path
                  d="M0 0 L-28 -16 M-18 -10 L-24 -23 M-21 -12 L-32 -9"
                  stroke={RIG_PALETTE.woodBrown}
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </motion.g>
            </g>

            <g transform="translate(36, -56)">
              <motion.g
                animate={rightArmAnim}
                transition={
                  isWaving
                    ? { duration: 1.7, repeat: Infinity, ease: "easeInOut" }
                    : SPRING_BOUNCY
                }
              >
                <path
                  d="M0 0 L28 -16 M18 -10 L24 -23 M21 -12 L32 -9"
                  stroke={RIG_PALETTE.woodBrown}
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </motion.g>
            </g>

            <ellipse
              cx="0"
              cy="-42"
              rx="42"
              ry="40"
              fill={RIG_PALETTE.snowWhite}
              stroke={RIG_PALETTE.snowStroke}
              strokeWidth="1.25"
            />

            <path
              d="M-36 -26 A42 40 0 0 0 36 -26 C20 -12, -20 -12, -36 -26 Z"
              fill={RIG_PALETTE.snowShade}
              opacity="0.85"
            />

            <circle cx="0" cy="-58" r="4.5" fill={RIG_PALETTE.navyDeep} />
            <circle cx="-1.3" cy="-59.5" r="1.2" fill="#94A3B8" />
            <circle cx="0" cy="-42" r="4.8" fill={RIG_PALETTE.navyDeep} />
            <circle cx="-1.3" cy="-43.5" r="1.2" fill="#94A3B8" />
            <circle cx="0" cy="-26" r="4.5" fill={RIG_PALETTE.navyDeep} />
          </motion.g>

          <g transform="translate(0, -102)">
            <motion.g
              animate={headAnim}
              transition={
                isWaving
                  ? { duration: 2.0, repeat: Infinity, ease: "easeInOut" }
                  : state === "idle"
                    ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
                    : SPRING_BOUNCY
              }
            >
              <g transform="translate(0, 22)">
                <g transform="translate(18, 2)">
                  <motion.g
                    animate={animate ? { rotate: [-6, 10, -6] } : { rotate: 0 }}
                    transition={{
                      duration: 3.1,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <path
                      d="M-5 -2 L8 -2 L14 26 L-1 28 Z"
                      fill={RIG_PALETTE.santaRed}
                      stroke={RIG_PALETTE.santaRedDark}
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="0"
                      y1="10"
                      x2="10"
                      y2="9"
                      stroke={RIG_PALETTE.gold}
                      strokeWidth="3.2"
                    />
                    <line
                      x1="1"
                      y1="19"
                      x2="12"
                      y2="18"
                      stroke={RIG_PALETTE.gold}
                      strokeWidth="3.2"
                    />
                  </motion.g>
                </g>
                <rect
                  x="-31"
                  y="-6"
                  width="62"
                  height="14"
                  rx="7"
                  fill={RIG_PALETTE.santaRed}
                  stroke={RIG_PALETTE.santaRedDark}
                  strokeWidth="0.9"
                />
                <rect
                  x="-18"
                  y="-6"
                  width="6"
                  height="14"
                  fill={RIG_PALETTE.gold}
                  opacity="0.9"
                />
                <rect
                  x="8"
                  y="-6"
                  width="6"
                  height="14"
                  fill={RIG_PALETTE.gold}
                  opacity="0.9"
                />
              </g>

              <circle
                cx="0"
                cy="-6"
                r="31"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="1.25"
              />
              <path
                d="M-26 8 A31 31 0 0 0 26 8 C14 16, -14 16, -26 8 Z"
                fill={RIG_PALETTE.snowShade}
                opacity="0.7"
              />

              <ellipse
                cx="-16"
                cy="-2"
                rx="5.5"
                ry="3.4"
                fill={RIG_PALETTE.cheekBlush}
                opacity="0.58"
              />
              <ellipse
                cx="16"
                cy="-2"
                rx="5.5"
                ry="3.4"
                fill={RIG_PALETTE.cheekBlush}
                opacity="0.58"
              />

              <g transform="translate(0, -11)">
                <DuolingoEyes
                  spacing={18}
                  eyeWidth={11}
                  eyeHeight={14.5}
                  pupilRadius={4.0}
                  isBlinking={isBlinking}
                  gaze={gaze}
                  mood={eyeMood}
                  eyelidColor={RIG_PALETTE.snowWhite}
                />
                <ExpressiveBrows
                  spacing={19}
                  y={-11}
                  width={10}
                  color={RIG_PALETTE.navyDeep}
                  thickness={2.6}
                  mood={browMood}
                />
              </g>

              {isLosingNose &&
                (noseBeat === "noseOff" ||
                  noseBeat === "sneeze" ||
                  noseBeat === "retrieve") && (
                  <circle cx="0" cy="-3" r="2.6" fill="#CBD5E1" />
                )}

              <VisemeMouth viseme={mouthShape} y={7} scale={0.9} />

              <g transform="translate(0, -3)">
                <motion.g animate={carrotAnim} transition={SPRING_BOUNCY}>
                  <path
                    d="M-3 -3.5 Q-4.5 0 -3 3.5 L18 0.8 Q20 0 18 -0.8 Z"
                    fill={RIG_PALETTE.carrotOrange}
                    stroke={RIG_PALETTE.carrotDark}
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="3"
                    y1="-2"
                    x2="3"
                    y2="1.5"
                    stroke={RIG_PALETTE.carrotDark}
                    strokeWidth="0.9"
                    opacity="0.55"
                  />
                  <line
                    x1="9"
                    y1="-1.3"
                    x2="9"
                    y2="1.1"
                    stroke={RIG_PALETTE.carrotDark}
                    strokeWidth="0.9"
                    opacity="0.55"
                  />
                </motion.g>
              </g>

              <g transform="translate(0, -33)">
                <motion.g
                  animate={hatAnim}
                  transition={
                    isWaving
                      ? { duration: 2.0, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_SECONDARY
                  }
                >
                  <rect
                    x="-28"
                    y="-2"
                    width="56"
                    height="8"
                    rx="4"
                    fill={RIG_PALETTE.navyDeep}
                  />
                  <rect
                    x="-18"
                    y="-28"
                    width="36"
                    height="28"
                    rx="6"
                    fill={RIG_PALETTE.navyDeep}
                  />
                  <rect
                    x="-18"
                    y="-9"
                    width="36"
                    height="7"
                    fill={RIG_PALETTE.santaRed}
                  />

                  <rect
                    x="-12"
                    y="-24"
                    width="5"
                    height="12"
                    rx="2.5"
                    fill="#475569"
                    opacity="0.65"
                  />

                  <path
                    d="M12 -7 C16 -13, 22 -12, 23 -9 C19 -6, 16 -5, 12 -6 Z"
                    fill={RIG_PALETTE.elfGreen}
                  />
                  <circle cx="11" cy="-6" r="2.8" fill={RIG_PALETTE.gold} />
                </motion.g>
              </g>
            </motion.g>
          </g>

          {isMelting && (meltBeat === "sparkle" || meltBeat === "rebuild") && (
            <motion.g
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 1, 0], scale: [0.6, 1.2, 0.9] }}
              transition={{ duration: 0.85 }}
            >
              <circle cx="-42" cy="-70" r="4" fill="#38BDF8" />
              <circle cx="44" cy="-92" r="4.5" fill="#A78BFA" />
              <circle cx="32" cy="-32" r="3.5" fill="#FDE047" />
              <circle cx="-36" cy="-120" r="3.5" fill="#7DD3FC" />
            </motion.g>
          )}
        </g>
      </svg>
    </RigWrap>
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
