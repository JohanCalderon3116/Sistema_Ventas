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

const TRIP_BEATS = [
  { id: "jog", durationMs: 1100 },
  { id: "stumble", durationMs: 650 },
  { id: "splat", durationMs: 1750 },
  { id: "dizzy", durationMs: 1650 },
  { id: "recover", durationMs: 1550 },
];

const REPAIR_BEATS = [
  { id: "inspect", durationMs: 1650 },
  { id: "tinker", durationMs: 1850 },
  { id: "lit", durationMs: 2600 },
];

const SLEEP_BEATS = [
  { id: "snooze", durationMs: 4200 },
  { id: "stir", durationMs: 1150 },
];

export function ElfCharacter({
  state = "idle",
  animate = true,
  isDark = false,
  size = 158,
  className,
  style,
}) {
  const isBlinking = useNaturalBlink(animate && state !== "sleep", 2);
  const autoGaze = useEyeGaze(
    animate && state !== "sleep" && state !== "trip",
    2.2,
    2,
  );

  const isWalking = state === "walk";
  const isCarrying = state === "carryGift";
  const isTripping = state === "trip";
  const isRepairing = state === "repairLights";
  const isSleeping = state === "sleep";

  const { beat: tripBeat } = useBeatSequence(TRIP_BEATS, isTripping, animate);
  const { beat: repairBeat } = useBeatSequence(
    REPAIR_BEATS,
    isRepairing,
    animate,
  );
  const { beat: sleepBeat } = useBeatSequence(SLEEP_BEATS, isSleeping, animate);

  const lightsOn = isRepairing && repairBeat === "lit";

  const eyeMood = isSleeping
    ? sleepBeat === "stir"
      ? "normal"
      : "sleepy"
    : isTripping
      ? tripBeat === "splat"
        ? "wide"
        : tripBeat === "dizzy"
          ? "dizzy"
          : tripBeat === "recover"
            ? "happy"
            : "normal"
      : lightsOn
        ? "happy"
        : "normal";

  const browMood = isRepairing
    ? repairBeat === "tinker" || repairBeat === "inspect"
      ? "focused"
      : "happy"
    : isTripping && (tripBeat === "stumble" || tripBeat === "splat")
      ? "worried"
      : isCarrying
        ? "focused"
        : "neutral";

  const mouthShape = isSleeping
    ? "sleepy"
    : isTripping
      ? tripBeat === "stumble" || tripBeat === "splat"
        ? "surprised"
        : tripBeat === "dizzy"
          ? "oh"
          : tripBeat === "recover"
            ? "bigSmile"
            : "smile"
      : lightsOn
        ? "bigSmile"
        : isRepairing && repairBeat === "tinker"
          ? "determined"
          : isCarrying
            ? "ee"
            : "smile";

  const gaze =
    isRepairing && !lightsOn
      ? { x: 0, y: 2.2 }
      : isCarrying
        ? { x: 0, y: -1.2 }
        : autoGaze;

  const rootAnim = !animate
    ? { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
    : isWalking
      ? {
          y: [0, -10, 0, -10, 0],
          scaleX: [1.05, 0.94, 1.05, 0.94, 1.05],
          scaleY: [0.95, 1.06, 0.95, 1.06, 0.95],
          rotate: [-5, 5, -5],
        }
      : isCarrying
        ? {
            y: [0, -5, 0, -5, 0],
            rotate: [-5, -1, -5],
            scaleX: [1.03, 0.98, 1.03],
            scaleY: [0.97, 1.02, 0.97],
          }
        : isTripping
          ? tripBeat === "jog"
            ? { x: -8, y: [0, -7, 0], rotate: 4, scaleX: 1, scaleY: 1 }
            : tripBeat === "stumble"
              ? { x: 6, y: -6, rotate: 24, scaleX: 0.94, scaleY: 1.06 }
              : tripBeat === "splat"
                ? { x: 14, y: 20, rotate: 52, scaleX: 1.14, scaleY: 0.84 }
                : tripBeat === "dizzy"
                  ? { x: 10, y: 12, rotate: 16, scaleX: 1.05, scaleY: 0.94 }
                  : { x: 0, y: -6, rotate: 0, scaleX: 0.96, scaleY: 1.05 }
          : isRepairing
            ? repairBeat === "lit"
              ? { y: -8, scaleX: 0.95, scaleY: 1.06, rotate: 0 }
              : {
                  y: 3,
                  scaleX: 1.02,
                  scaleY: 0.98,
                  rotate: repairBeat === "tinker" ? -3 : 2,
                }
            : isSleeping
              ? {
                  y: 12,
                  scaleX: [1.04, 1.08, 1.04],
                  scaleY: [0.95, 0.91, 0.95],
                  rotate: sleepBeat === "stir" ? -2 : 4,
                }
              : {
                  y: [0, -3, 0],
                  scaleX: [1, 1.025, 1],
                  scaleY: [1, 0.98, 1],
                  rotate: 0,
                };

  const rootTrans = isWalking
    ? { duration: 1.18, repeat: Infinity, ease: "easeInOut" }
    : isCarrying
      ? { duration: 1.48, repeat: Infinity, ease: "easeInOut" }
      : isSleeping
        ? { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
        : state === "idle"
          ? { duration: 3.1, repeat: Infinity, ease: "easeInOut" }
          : SPRING_BOUNCY;

  const headAnim = !animate
    ? { rotate: 0, y: 0 }
    : isSleeping
      ? {
          rotate: sleepBeat === "stir" ? 2 : 16,
          y: sleepBeat === "stir" ? 0 : 7,
        }
      : isTripping && tripBeat === "dizzy"
        ? { rotate: [-12, 12, -12], y: 0 }
        : isRepairing && !lightsOn
          ? { rotate: repairBeat === "tinker" ? 8 : -6, y: 3 }
          : isWalking
            ? { rotate: [4, -4, 4], y: [0, -2, 0] }
            : { rotate: [-2, 2, -2], y: 0 };

  const hatTipAnim = !animate
    ? { rotate: 0 }
    : isSleeping
      ? { rotate: 28 }
      : isTripping && (tripBeat === "stumble" || tripBeat === "splat")
        ? { rotate: -38 }
        : isWalking
          ? { rotate: [-16, 18, -16] }
          : lightsOn
            ? { rotate: -22 }
            : { rotate: [-5, 6, -5] };

  const leftArmAnim = !animate
    ? { rotate: 14 }
    : isCarrying
      ? { rotate: -32 }
      : isRepairing
        ? { rotate: repairBeat === "tinker" ? -46 : -36 }
        : isTripping
          ? tripBeat === "stumble" || tripBeat === "splat"
            ? { rotate: 145 }
            : tripBeat === "recover"
              ? { rotate: 118 }
              : { rotate: 20 }
          : isWalking
            ? { rotate: [-36, 36, -36] }
            : isSleeping
              ? { rotate: 6 }
              : { rotate: [12, 18, 12] };

  const rightArmAnim = !animate
    ? { rotate: -14 }
    : isCarrying
      ? { rotate: 32 }
      : isRepairing
        ? { rotate: repairBeat === "tinker" ? 54 : 36 }
        : isTripping
          ? tripBeat === "stumble" || tripBeat === "splat"
            ? { rotate: -145 }
            : tripBeat === "recover"
              ? { rotate: -118 }
              : { rotate: -20 }
          : isWalking
            ? { rotate: [36, -36, 36] }
            : isSleeping
              ? { rotate: -6 }
              : { rotate: [-12, -18, -12] };

  const leftLegAnim = !animate
    ? { rotate: 0 }
    : isWalking
      ? { rotate: [28, -26, 28] }
      : isCarrying
        ? { rotate: [16, -16, 16] }
        : isTripping && tripBeat === "stumble"
          ? { rotate: -32 }
          : { rotate: 0 };

  const rightLegAnim = !animate
    ? { rotate: 0 }
    : isWalking
      ? { rotate: [-28, 26, -28] }
      : isCarrying
        ? { rotate: [-16, 16, -16] }
        : isTripping && tripBeat === "stumble"
          ? { rotate: 38 }
          : { rotate: 0 };

  return (
    <RigWrap
      className={className}
      style={{ width: size, ...style }}
      aria-hidden="true"
      data-character="elf"
      data-state={state}
    >
      <svg
        viewBox="0 0 180 210"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <GroundShadow
          cx={90}
          cy={194}
          rx={isTripping && tripBeat === "splat" ? 42 : 30}
          ry={6.5}
          scale={isTripping && tripBeat === "recover" ? 0.8 : 1}
          isDark={isDark}
        />

        <g transform="translate(90, 188)">
          <motion.g animate={rootAnim} transition={rootTrans}>
            <g transform="translate(-13, -34)">
              <motion.g
                animate={leftLegAnim}
                transition={
                  isWalking
                    ? { duration: 1.18, repeat: Infinity, ease: "easeInOut" }
                    : isCarrying
                      ? { duration: 1.48, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <rect
                  x="-6.5"
                  y="0"
                  width="13"
                  height="24"
                  rx="6"
                  fill={RIG_PALETTE.snowWhite}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="0.7"
                />
                <rect
                  x="-6.5"
                  y="5"
                  width="13"
                  height="4.5"
                  fill={RIG_PALETTE.santaRed}
                />
                <rect
                  x="-6.5"
                  y="14"
                  width="13"
                  height="4.5"
                  fill={RIG_PALETTE.santaRed}
                />

                <path
                  d="M-8 21 H7 Q10 21 10 27 Q10 32 5 32 H-13 Q-20 32 -21 25 Q-22 20 -17 20 Q-14 23 -11 22 Z"
                  fill={RIG_PALETTE.elfGreenDark}
                />
                <circle cx="-19" cy="21" r="2.8" fill={RIG_PALETTE.gold} />
              </motion.g>
            </g>

            <g transform="translate(13, -34)">
              <motion.g
                animate={rightLegAnim}
                transition={
                  isWalking
                    ? { duration: 1.18, repeat: Infinity, ease: "easeInOut" }
                    : isCarrying
                      ? { duration: 1.48, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <rect
                  x="-6.5"
                  y="0"
                  width="13"
                  height="24"
                  rx="6"
                  fill={RIG_PALETTE.snowWhite}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="0.7"
                />
                <rect
                  x="-6.5"
                  y="5"
                  width="13"
                  height="4.5"
                  fill={RIG_PALETTE.santaRed}
                />
                <rect
                  x="-6.5"
                  y="14"
                  width="13"
                  height="4.5"
                  fill={RIG_PALETTE.santaRed}
                />
                <path
                  d="M-7 21 H8 Q11 22 14 20 Q19 20 21 25 Q20 32 13 32 H-5 Q-10 32 -10 27 Q-10 21 -7 21 Z"
                  fill={RIG_PALETTE.elfGreenDark}
                />
                <circle cx="19" cy="21" r="2.8" fill={RIG_PALETTE.gold} />
              </motion.g>
            </g>

            <g transform="translate(-26, -78)">
              <motion.g
                animate={leftArmAnim}
                transition={
                  isWalking
                    ? { duration: 1.18, repeat: Infinity, ease: "easeInOut" }
                    : SPRING_BOUNCY
                }
              >
                <rect
                  x="-7"
                  y="-4"
                  width="14"
                  height="32"
                  rx="7"
                  fill={RIG_PALETTE.elfGreenDark}
                />
                <rect
                  x="-8.5"
                  y="21"
                  width="17"
                  height="6.5"
                  rx="3.2"
                  fill={RIG_PALETTE.santaRed}
                />
                <circle cx="0" cy="32" r="7.2" fill={RIG_PALETTE.skinLight} />
              </motion.g>
            </g>

            <g transform="translate(26, -78)">
              <motion.g
                animate={rightArmAnim}
                transition={
                  isWalking
                    ? { duration: 1.18, repeat: Infinity, ease: "easeInOut" }
                    : SPRING_BOUNCY
                }
              >
                <rect
                  x="-7"
                  y="-4"
                  width="14"
                  height="32"
                  rx="7"
                  fill={RIG_PALETTE.elfGreen}
                />
                <rect
                  x="-8.5"
                  y="21"
                  width="17"
                  height="6.5"
                  rx="3.2"
                  fill={RIG_PALETTE.santaRed}
                />
                <circle cx="0" cy="32" r="7.2" fill={RIG_PALETTE.skinLight} />
              </motion.g>
            </g>

            <g transform="translate(0, -60)">
              <path
                d="M-24 -24 H24 L30 24 L20 18 L10 26 L0 18 L-10 26 L-20 18 L-30 24 Z"
                fill={RIG_PALETTE.elfGreen}
                stroke={RIG_PALETTE.elfGreenDark}
                strokeWidth="1"
                strokeLinejoin="round"
              />

              <path
                d="M-24 -24 H-8 L-12 24 L-20 18 L-30 24 Z"
                fill={RIG_PALETTE.elfGreenDark}
                opacity="0.35"
              />

              <path
                d="M-22 -24 L-12 -12 L0 -19 L12 -12 L22 -24 Z"
                fill={RIG_PALETTE.santaRed}
              />

              <circle cx="0" cy="-9" r="3" fill={RIG_PALETTE.gold} />

              <rect
                x="-26"
                y="1"
                width="52"
                height="10"
                rx="4"
                fill={RIG_PALETTE.woodDark}
              />
              <rect
                x="-8.5"
                y="-1"
                width="17"
                height="14"
                rx="3.5"
                fill={RIG_PALETTE.gold}
                stroke={RIG_PALETTE.goldDark}
                strokeWidth="1.2"
              />
              <rect
                x="-4"
                y="2.8"
                width="8"
                height="6.4"
                rx="1.5"
                fill={RIG_PALETTE.woodDark}
              />
            </g>

            {isCarrying && (
              <g transform="translate(0, -54)">
                <motion.g
                  animate={
                    animate
                      ? { y: [0, -3.5, 0], rotate: [-2.5, 2.5, -2.5] }
                      : {}
                  }
                  transition={{
                    duration: 1.48,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <rect
                    x="-22"
                    y="-16"
                    width="44"
                    height="34"
                    rx="7"
                    fill={RIG_PALETTE.brandPurple}
                    stroke={RIG_PALETTE.brandPurpleDark}
                    strokeWidth="1.2"
                  />
                  <rect
                    x="-24"
                    y="-21"
                    width="48"
                    height="10"
                    rx="4"
                    fill="#A78BFA"
                  />
                  <rect
                    x="-4.5"
                    y="-21"
                    width="9"
                    height="39"
                    fill={RIG_PALETTE.gold}
                  />
                  <rect
                    x="-22"
                    y="-2"
                    width="44"
                    height="7"
                    fill={RIG_PALETTE.gold}
                  />

                  <path
                    d="M0 -21 C-10 -32, -16 -24, -8 -20 Z"
                    fill={RIG_PALETTE.goldBright}
                  />
                  <path
                    d="M0 -21 C10 -32, 16 -24, 8 -20 Z"
                    fill={RIG_PALETTE.goldBright}
                  />
                  <circle cx="0" cy="-21" r="3.5" fill={RIG_PALETTE.goldDark} />

                  <circle
                    cx="-23"
                    cy="0"
                    r="6.8"
                    fill={RIG_PALETTE.skinLight}
                    stroke={RIG_PALETTE.skinLightShade}
                    strokeWidth="1"
                  />
                  <circle
                    cx="23"
                    cy="0"
                    r="6.8"
                    fill={RIG_PALETTE.skinLight}
                    stroke={RIG_PALETTE.skinLightShade}
                    strokeWidth="1"
                  />
                </motion.g>
              </g>
            )}

            {isRepairing && (
              <g transform="translate(0, -48)">
                <path
                  d="M-38 -2 Q0 16 38 -2"
                  fill="none"
                  stroke={isDark ? "#94A3B8" : "#334155"}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                {[
                  { x: -24, y: 6, color: "#EF4444" },
                  { x: -8, y: 11, color: "#FBBF24" },
                  { x: 8, y: 11, color: "#22C55E" },
                  { x: 24, y: 6, color: "#A78BFA" },
                ].map((b, i) => (
                  <g key={i} transform={`translate(${b.x}, ${b.y})`}>
                    <rect
                      x="-2.2"
                      y="-3"
                      width="4.4"
                      height="4"
                      rx="1"
                      fill="#475569"
                    />
                    {lightsOn && (
                      <motion.circle
                        cx="0"
                        cy="4"
                        r="9"
                        fill={b.color}
                        animate={{
                          opacity: [0.18, 0.48, 0.18],
                          scale: [0.9, 1.2, 0.9],
                        }}
                        transition={{
                          duration: 1.2,
                          delay: i * 0.18,
                          repeat: Infinity,
                        }}
                      />
                    )}
                    <ellipse
                      cx="0"
                      cy="4.2"
                      rx="3.6"
                      ry="5"
                      fill={lightsOn ? b.color : "#64748B"}
                      opacity={lightsOn ? 1 : 0.65}
                    />
                  </g>
                ))}
              </g>
            )}

            <g transform="translate(0, -96)">
              <motion.g
                animate={headAnim}
                transition={
                  isTripping && tripBeat === "dizzy"
                    ? { duration: 0.85, repeat: Infinity, ease: "easeInOut" }
                    : isWalking
                      ? { duration: 1.18, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <path
                  d="M-26 -16 Q-42 -24 -43 -15 Q-38 -5 -26 -7 Z"
                  fill={RIG_PALETTE.skinLightShade}
                />
                <path
                  d="M26 -16 Q42 -24 43 -15 Q38 -5 26 -7 Z"
                  fill={RIG_PALETTE.skinLight}
                />

                <rect
                  x="-27"
                  y="-38"
                  width="54"
                  height="48"
                  rx="22"
                  fill={RIG_PALETTE.skinLight}
                />

                <path
                  d="M-20 -34 Q-8 -22 4 -33 Q12 -24 21 -34 Q10 -42 -20 -34 Z"
                  fill="#92400E"
                />

                <ellipse
                  cx="-16"
                  cy="-5"
                  rx="5.5"
                  ry="3.4"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.58"
                />
                <ellipse
                  cx="16"
                  cy="-5"
                  rx="5.5"
                  ry="3.4"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.58"
                />
                <circle
                  cx="-13"
                  cy="-6"
                  r="0.9"
                  fill="#B45309"
                  opacity="0.55"
                />
                <circle
                  cx="-17"
                  cy="-4.5"
                  r="0.9"
                  fill="#B45309"
                  opacity="0.55"
                />
                <circle cx="13" cy="-6" r="0.9" fill="#B45309" opacity="0.55" />
                <circle
                  cx="17"
                  cy="-4.5"
                  r="0.9"
                  fill="#B45309"
                  opacity="0.55"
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
                    eyelidColor={RIG_PALETTE.skinLight}
                  />
                  <ExpressiveBrows
                    spacing={18}
                    y={-11}
                    width={10}
                    color="#78350F"
                    thickness={3}
                    mood={browMood}
                  />
                </g>
                <ellipse
                  cx="0"
                  cy="-7"
                  rx="4.2"
                  ry="3.2"
                  fill={RIG_PALETTE.nosePink}
                />
                <VisemeMouth viseme={mouthShape} y={2} scale={0.88} />

                <g transform="translate(0, -32)">
                  <g transform="translate(6, -16)">
                    <motion.g
                      animate={hatTipAnim}
                      transition={SPRING_SECONDARY}
                    >
                      <path
                        d="M-12 2 C-6 -18, 12 -28, 28 -16 C20 -8, 14 0, 8 4 Z"
                        fill={RIG_PALETTE.elfGreenDark}
                      />

                      <circle
                        cx="29"
                        cy="-15"
                        r="6.2"
                        fill={RIG_PALETTE.gold}
                        stroke={RIG_PALETTE.goldDark}
                        strokeWidth="1.1"
                      />
                      <circle cx="27.2" cy="-17" r="1.8" fill="#FEF9C3" />
                      <line
                        x1="26"
                        y1="-12"
                        x2="32"
                        y2="-13"
                        stroke={RIG_PALETTE.goldDark}
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </motion.g>
                  </g>

                  <path
                    d="M-28 2 C-24 -22, -4 -30, 12 -24 C22 -20, 26 -8, 28 2 Z"
                    fill={RIG_PALETTE.elfGreen}
                  />

                  <path
                    d="M-30 -2 H30 L27 8 L17 2 L8 8 L0 2 L-8 8 L-17 2 L-27 8 Z"
                    fill={RIG_PALETTE.santaRed}
                  />
                </g>

                {isTripping && tripBeat === "dizzy" && (
                  <g transform="translate(0, -48)">
                    <motion.g
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 2.7,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <circle
                        cx="-18"
                        cy="0"
                        r="3.5"
                        fill={RIG_PALETTE.goldBright}
                      />
                      <circle cx="18" cy="0" r="3.5" fill={RIG_PALETTE.gold} />
                      <circle cx="0" cy="-9" r="2.8" fill="#A78BFA" />
                    </motion.g>
                  </g>
                )}

                {isSleeping && sleepBeat === "snooze" && animate && (
                  <g transform="translate(26, -30)">
                    {[0, 1, 2].map((i) => (
                      <motion.text
                        key={i}
                        x={i * 9}
                        y={-i * 11}
                        fill={isDark ? "#C4B5FD" : "#7C3AED"}
                        fontFamily="Poppins, sans-serif"
                        fontWeight="800"
                        fontSize={10 + i * 2.5}
                        animate={{
                          y: [-i * 11, -i * 11 - 14],
                          opacity: [0, 0.95, 0],
                          scale: [0.8, 1.1, 0.9],
                        }}
                        transition={{
                          duration: 2.1,
                          delay: i * 0.55,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                      >
                        Z
                      </motion.text>
                    ))}
                  </g>
                )}
              </motion.g>
            </g>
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
