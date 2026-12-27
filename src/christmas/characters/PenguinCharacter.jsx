import styled from "styled-components";
import { motion } from "framer-motion";
import { DuolingoEyes, GroundShadow } from "./rig/CharacterPrimitives";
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

const TRIP_BEATS = [
  { id: "glide", durationMs: 950 },
  { id: "slip", durationMs: 580 },
  { id: "bellySlide", durationMs: 1750 },
  { id: "bounceUp", durationMs: 1450 },
];

const CELEBRATE_BEATS = [
  { id: "crouch", durationMs: 450 },
  { id: "jump", durationMs: 1100 },
  { id: "land", durationMs: 650 },
  { id: "happyRest", durationMs: 1350 },
];

export function PenguinCharacter({
  state = "idle",
  animate = true,
  isDark = false,
  size = 152,
  className,
  style,
}) {
  const isBlinking = useNaturalBlink(animate, 4);
  const autoGaze = useEyeGaze(animate && state === "idle", 2.0, 4);

  const isWaddling = state === "waddle";
  const isSkating = state === "skate";
  const isTripping = state === "trip";
  const isCelebrating = state === "celebrate";

  const { beat: tripBeat } = useBeatSequence(TRIP_BEATS, isTripping, animate);
  const { beat: celBeat } = useBeatSequence(
    CELEBRATE_BEATS,
    isCelebrating,
    animate,
  );

  const eyeMood = isCelebrating
    ? celBeat === "jump" || celBeat === "happyRest"
      ? "happy"
      : "normal"
    : isTripping
      ? tripBeat === "slip"
        ? "wide"
        : tripBeat === "bellySlide"
          ? "dizzy"
          : tripBeat === "bounceUp"
            ? "happy"
            : "normal"
      : isSkating
        ? "happy"
        : "normal";

  const beakOpen =
    (isCelebrating && (celBeat === "jump" || celBeat === "happyRest")) ||
    (isTripping && tripBeat === "slip") ||
    isSkating;

  const rootAnim = !animate
    ? { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
    : isWaddling
      ? {
          rotate: [-10, 10, -10],
          y: [0, -7, 0, -7, 0],
          scaleX: [1.04, 0.96, 1.04, 0.96, 1.04],
          scaleY: [0.96, 1.04, 0.96, 1.04, 0.96],
        }
      : isSkating
        ? {
            x: [-14, 16, -14],
            y: [0, -5, 0, -5, 0],
            rotate: [10, 14, 8, 14, 10],
            scaleX: [1, 1.04, 1],
            scaleY: [1, 0.97, 1],
          }
        : isTripping
          ? tripBeat === "glide"
            ? { x: -12, y: 0, rotate: 8, scaleX: 1, scaleY: 1 }
            : tripBeat === "slip"
              ? { x: -2, y: -12, rotate: -26, scaleX: 0.92, scaleY: 1.08 }
              : tripBeat === "bellySlide"
                ? { x: 18, y: 26, rotate: 74, scaleX: 1.12, scaleY: 0.88 }
                : { x: 0, y: -6, rotate: 0, scaleX: 0.95, scaleY: 1.06 }
          : isCelebrating
            ? celBeat === "crouch"
              ? { y: 8, scaleX: 1.14, scaleY: 0.84, rotate: 0 }
              : celBeat === "jump"
                ? { y: -26, scaleX: 0.9, scaleY: 1.12, rotate: [-4, 4, 0] }
                : celBeat === "land"
                  ? { y: 5, scaleX: 1.1, scaleY: 0.9, rotate: 0 }
                  : { y: 0, scaleX: 1, scaleY: 1, rotate: 0 }
            : {
                y: [0, -2.5, 0],
                scaleX: [1, 1.025, 1],
                scaleY: [1, 0.98, 1],
                rotate: 0,
              };

  const rootTrans = isWaddling
    ? { duration: 1.25, repeat: Infinity, ease: "easeInOut" }
    : isSkating
      ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
      : state === "idle"
        ? { duration: 3.1, repeat: Infinity, ease: "easeInOut" }
        : SPRING_BOUNCY;

  const leftWingAnim = !animate
    ? { rotate: 12 }
    : isWaddling
      ? { rotate: [16, 42, 16] }
      : isSkating
        ? { rotate: [48, 62, 48] }
        : isCelebrating && celBeat === "jump"
          ? { rotate: 138 }
          : isTripping && (tripBeat === "slip" || tripBeat === "bellySlide")
            ? { rotate: 126 }
            : { rotate: [10, 18, 10] };

  const rightWingAnim = !animate
    ? { rotate: -12 }
    : isWaddling
      ? { rotate: [-42, -16, -42] }
      : isSkating
        ? { rotate: [-32, -48, -32] }
        : isCelebrating && celBeat === "jump"
          ? { rotate: -138 }
          : isTripping && (tripBeat === "slip" || tripBeat === "bellySlide")
            ? { rotate: -126 }
            : { rotate: [-10, -18, -10] };

  const leftFootAnim = !animate
    ? { rotate: 0, y: 0 }
    : isWaddling
      ? { rotate: [-18, 14, -18], y: [-5, 0, -5] }
      : isSkating
        ? { rotate: [16, -24, 16], y: [0, -6, 0] }
        : isCelebrating && celBeat === "jump"
          ? { rotate: 22, y: 4 }
          : { rotate: 0, y: 0 };

  const rightFootAnim = !animate
    ? { rotate: 0, y: 0 }
    : isWaddling
      ? { rotate: [14, -18, 14], y: [0, -5, 0] }
      : isSkating
        ? { rotate: [-24, 16, -24], y: [-6, 0, -6] }
        : isCelebrating && celBeat === "jump"
          ? { rotate: -22, y: 4 }
          : { rotate: 0, y: 0 };

  const shadowScale =
    isCelebrating && celBeat === "jump"
      ? 0.62
      : isTripping && tripBeat === "bellySlide"
        ? 1.28
        : 1;

  return (
    <RigWrap
      className={className}
      style={{ width: size, ...style }}
      aria-hidden="true"
      data-character="penguin"
      data-state={state}
    >
      <svg
        viewBox="0 0 180 200"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        {(isSkating || isTripping) && (
          <ellipse
            cx="90"
            cy="185"
            rx="66"
            ry="10"
            fill={isDark ? "#38BDF8" : "#BAE6FD"}
            opacity={isDark ? 0.22 : 0.45}
          />
        )}

        <GroundShadow
          cx={90}
          cy={186}
          rx={36}
          ry={7}
          scale={shadowScale}
          isDark={isDark}
        />

        {isSkating && animate && (
          <motion.g
            animate={{ x: [12, -22], opacity: [0, 0.85, 0] }}
            transition={{ duration: 0.75, repeat: Infinity, ease: "easeOut" }}
          >
            <line
              x1="22"
              y1="110"
              x2="42"
              y2="110"
              stroke="#38BDF8"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line
              x1="16"
              y1="126"
              x2="38"
              y2="126"
              stroke="#A78BFA"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </motion.g>
        )}

        <g transform="translate(90, 180)">
          <motion.g animate={rootAnim} transition={rootTrans}>
            <g transform="translate(-17, -14)">
              <motion.g
                animate={leftFootAnim}
                transition={
                  isWaddling
                    ? { duration: 0.86, repeat: Infinity, ease: "easeInOut" }
                    : isSkating
                      ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <ellipse
                  cx="-2"
                  cy="8"
                  rx="14"
                  ry="7"
                  fill={RIG_PALETTE.carrotOrange}
                  stroke={RIG_PALETTE.carrotDark}
                  strokeWidth="0.9"
                />
                {isSkating && (
                  <g>
                    <line
                      x1="-10"
                      y1="15"
                      x2="10"
                      y2="15"
                      stroke="#E2E8F0"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <line
                      x1="-4"
                      y1="11"
                      x2="-4"
                      y2="15"
                      stroke="#94A3B8"
                      strokeWidth="2"
                    />
                    <line
                      x1="5"
                      y1="11"
                      x2="5"
                      y2="15"
                      stroke="#94A3B8"
                      strokeWidth="2"
                    />
                  </g>
                )}
              </motion.g>
            </g>

            <g transform="translate(17, -14)">
              <motion.g
                animate={rightFootAnim}
                transition={
                  isWaddling
                    ? { duration: 0.86, repeat: Infinity, ease: "easeInOut" }
                    : isSkating
                      ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <ellipse
                  cx="2"
                  cy="8"
                  rx="14"
                  ry="7"
                  fill={RIG_PALETTE.carrotOrange}
                  stroke={RIG_PALETTE.carrotDark}
                  strokeWidth="0.9"
                />
                {isSkating && (
                  <g>
                    <line
                      x1="-10"
                      y1="15"
                      x2="10"
                      y2="15"
                      stroke="#E2E8F0"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <line
                      x1="-5"
                      y1="11"
                      x2="-5"
                      y2="15"
                      stroke="#94A3B8"
                      strokeWidth="2"
                    />
                    <line
                      x1="4"
                      y1="11"
                      x2="4"
                      y2="15"
                      stroke="#94A3B8"
                      strokeWidth="2"
                    />
                  </g>
                )}
              </motion.g>
            </g>

            <g transform="translate(-38, -76)">
              <motion.g
                animate={leftWingAnim}
                transition={
                  isWaddling
                    ? { duration: 0.86, repeat: Infinity, ease: "easeInOut" }
                    : isSkating
                      ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <path
                  d="M2 -6 C-12 6, -14 30, -4 42 C4 44, 11 32, 10 8 Z"
                  fill={RIG_PALETTE.navyDeep}
                  stroke="#475569"
                  strokeWidth="1"
                />
              </motion.g>
            </g>

            <g transform="translate(38, -76)">
              <motion.g
                animate={rightWingAnim}
                transition={
                  isWaddling
                    ? { duration: 0.86, repeat: Infinity, ease: "easeInOut" }
                    : isSkating
                      ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <path
                  d="M-2 -6 C12 6, 14 30, 4 42 C-4 44, -11 32, -10 8 Z"
                  fill={RIG_PALETTE.navyDeep}
                  stroke="#475569"
                  strokeWidth="1"
                />
              </motion.g>
            </g>

            <g transform="translate(0, -68)">
              <path
                d="M-39 8 C-42 -28, -32 -60, 0 -62 C32 -60, 42 -28, 39 8 C37 42, 24 58, 0 58 C-24 58, -37 42, -39 8 Z"
                fill={RIG_PALETTE.navyDeep}
                stroke={isDark ? "#475569" : "#0F172A"}
                strokeWidth="1.4"
              />

              <path
                d="M-32 -18 C-30 -40, -18 -52, -6 -54 C-18 -46, -24 -30, -25 -10 Z"
                fill="#475569"
                opacity="0.48"
              />

              <path
                d="M-28 12 C-30 -10, -24 -30, -12 -34 C-5 -36, -1 -31, 0 -27 C1 -31, 5 -36, 12 -34 C24 -30, 30 -10, 28 12 C27 38, 17 50, 0 50 C-17 50, -27 38, -28 12 Z"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.85"
              />

              <path
                d="M-23 30 C-14 47, 14 47, 23 30 C13 38, -13 38, -23 30 Z"
                fill={RIG_PALETTE.snowShade}
                opacity="0.72"
              />

              <ellipse
                cx="-18"
                cy="-14"
                rx="5.5"
                ry="3.4"
                fill={RIG_PALETTE.cheekBlush}
                opacity="0.62"
              />
              <ellipse
                cx="18"
                cy="-14"
                rx="5.5"
                ry="3.4"
                fill={RIG_PALETTE.cheekBlush}
                opacity="0.62"
              />

              <g transform="translate(0, -24)">
                <DuolingoEyes
                  spacing={19}
                  eyeWidth={11}
                  eyeHeight={14.5}
                  pupilRadius={4.0}
                  isBlinking={isBlinking}
                  gaze={autoGaze}
                  mood={eyeMood}
                  eyelidColor={RIG_PALETTE.snowWhite}
                />
              </g>

              <g transform="translate(0, -13)">
                {beakOpen && (
                  <ellipse
                    cx="0"
                    cy="4"
                    rx="5.5"
                    ry="4.5"
                    fill={RIG_PALETTE.mouthDark}
                  />
                )}
                <path
                  d="M-8 -1 Q0 -6 8 -1 Q5 5 0 6 Q-5 5 -8 -1 Z"
                  fill={RIG_PALETTE.carrotOrange}
                  stroke={RIG_PALETTE.carrotDark}
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="-2"
                  cy="-2"
                  rx="2.5"
                  ry="1.1"
                  fill="#FED7AA"
                  opacity="0.7"
                />
              </g>

              <g transform="translate(0, 0)">
                <g transform="translate(22, 2)">
                  <motion.g
                    animate={
                      animate
                        ? { rotate: isSkating ? [-18, -32, -18] : [-5, 9, -5] }
                        : { rotate: 0 }
                    }
                    transition={{
                      duration: isSkating ? 0.8 : 2.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <path
                      d="M-5 -2 L8 -2 L13 24 L-1 26 Z"
                      fill={RIG_PALETTE.winterBlue}
                      stroke={RIG_PALETTE.winterBlueDark}
                      strokeWidth="0.9"
                    />
                    <line
                      x1="0"
                      y1="10"
                      x2="10"
                      y2="9"
                      stroke={RIG_PALETTE.brandPurpleLight}
                      strokeWidth="3"
                    />
                    <line
                      x1="1"
                      y1="18"
                      x2="11"
                      y2="17"
                      stroke="#FFFFFF"
                      strokeWidth="2.6"
                    />
                  </motion.g>
                </g>
                <rect
                  x="-35"
                  y="-5"
                  width="70"
                  height="13"
                  rx="6.5"
                  fill={RIG_PALETTE.winterBlue}
                  stroke={RIG_PALETTE.winterBlueDark}
                  strokeWidth="0.9"
                />
                <rect
                  x="-16"
                  y="-5"
                  width="7"
                  height="13"
                  fill={RIG_PALETTE.brandPurple}
                  opacity="0.85"
                />
                <rect
                  x="10"
                  y="-5"
                  width="7"
                  height="13"
                  fill="#FFFFFF"
                  opacity="0.9"
                />
              </g>

              <g transform="translate(0, -56)">
                <path
                  d="M-28 8 C-26 -14, -12 -22, 0 -22 C12 -22, 26 -14, 28 8 Z"
                  fill={RIG_PALETTE.brandPurple}
                />
                <path
                  d="M-24 2 H24"
                  stroke={RIG_PALETTE.gold}
                  strokeWidth="3.5"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
                <rect
                  x="-31"
                  y="2"
                  width="62"
                  height="11"
                  rx="5.5"
                  fill={RIG_PALETTE.snowWhite}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="0.9"
                />
                <g transform="translate(0, -24)">
                  <motion.g
                    animate={
                      animate
                        ? {
                            y:
                              isCelebrating && celBeat === "jump"
                                ? -5
                                : [0, -2, 0],
                          }
                        : {}
                    }
                    transition={SPRING_SECONDARY}
                  >
                    <circle
                      cx="0"
                      cy="0"
                      r="8"
                      fill={RIG_PALETTE.snowWhite}
                      stroke={RIG_PALETTE.snowStroke}
                      strokeWidth="0.9"
                    />
                  </motion.g>
                </g>
              </g>
            </g>

            {isCelebrating && celBeat === "jump" && (
              <motion.g
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING_BOUNCY}
              >
                <path
                  d="M-46 -110 L-44 -103 L-37 -101 L-44 -99 L-46 -92 L-48 -99 L-55 -101 L-48 -103 Z"
                  fill={RIG_PALETTE.goldBright}
                />
                <path
                  d="M46 -116 L48 -110 L54 -108 L48 -106 L46 -100 L44 -106 L38 -108 L44 -110 Z"
                  fill="#38BDF8"
                />
                <circle cx="0" cy="-160" r="4" fill="#A78BFA" />
              </motion.g>
            )}
          </motion.g>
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
