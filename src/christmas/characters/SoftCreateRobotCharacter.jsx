import { useId } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { GroundShadow } from "./rig/CharacterPrimitives";
import {
  RIG_PALETTE,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
} from "./rig/motionPhysics";
import {
  useBeatSequence,
  useEyeGaze,
  useNaturalBlink,
} from "./rig/useCharacterRig";

/**
 * 7-beat signature SoftCreate Robot Holiday Story:
 * greet -> spotGift -> shakeBox -> openSurprise -> pullHat -> putOnHat -> celebrateHat
 */
const ROBOT_STORY_BEATS = [
  { id: "greet", durationMs: 1100 },
  { id: "spotGift", durationMs: 1000 },
  { id: "shakeBox", durationMs: 900 },
  { id: "openSurprise", durationMs: 1050 },
  { id: "pullHat", durationMs: 900 },
  { id: "putOnHat", durationMs: 900 },
  { id: "celebrateHat", durationMs: 2100 },
];

/**
 * Original SoftCreate POS Christmas Mascot Robot — Studio Duolingo Edition!
 *
 * Upgraded 2-tone cel-shaded glossy pearl helmet, dynamic OLED visor with
 * expressive eyes (normal, happy arcs, gold stars, curious, winking cheer),
 * illuminated SoftCreate violet circuit core, animated cyan-violet plasma
 * hover thrusters, orbiting holographic antenna star, and plush Santa hat.
 *
 * Supported states:
 * - "giftStory"     : full 7-beat gift unboxing -> equips Santa hat -> celebrates
 * - "wave"          : friendly greeting with happy visor + waving arm + thruster hover
 * - "hoverFly"      : sleek forward-tilted flying cruise with blazing plasma jets
 * - "celebrate"     : energetic joyful hover jump + gold star eyes + orbiting sparkles
 * - "checkoutCheer" : enthusiastic POS/modal helper cheer with glowing star/happy eyes
 * - "peek"          : cute curious lean-in peeking pose for modals & corners
 * - "idle"          : calm floating hover with blinking & subtle gaze
 */
export function SoftCreateRobotCharacter({
  state = "giftStory",
  animate = true,
  isDark = false,
  size = 186,
  wearingHatAlways = false,
  className,
  style,
}) {
  const uid = useId().replace(/:/g, "");
  const isBlinking = useNaturalBlink(animate, 9);
  const autoGaze = useEyeGaze(
    animate && (state === "idle" || state === "peek"),
    2.6,
    9,
  );

  const isWaving = state === "wave";
  const isHoverFly = state === "hoverFly";
  const isCelebrate = state === "celebrate";
  const isCheckoutCheer = state === "checkoutCheer";
  const isPeek = state === "peek";
  const isStory = state === "giftStory";

  const { beat } = useBeatSequence(ROBOT_STORY_BEATS, isStory, animate);

  const showGiftProp = isStory;
  const boxOpen =
    isStory &&
    (beat === "openSurprise" ||
      beat === "pullHat" ||
      beat === "putOnHat" ||
      beat === "celebrateHat");
  const hatOnHead =
    wearingHatAlways ||
    isHoverFly ||
    isCelebrate ||
    isCheckoutCheer ||
    (isStory && (beat === "putOnHat" || beat === "celebrateHat"));
  const hatFloatingOut = isStory && beat === "pullHat";

  // Visor LED Eye expression
  const ledMood = isCelebrate
    ? "star"
    : isCheckoutCheer
      ? "winkCheer"
      : isWaving || isHoverFly
        ? "happy"
        : isPeek
          ? "curious"
          : isStory
            ? beat === "greet" || beat === "celebrateHat"
              ? "happy"
              : beat === "openSurprise"
                ? "star"
                : beat === "spotGift"
                  ? "curious"
                  : "normal"
            : "normal";

  const ledGaze =
    isStory &&
    (beat === "spotGift" || beat === "shakeBox" || beat === "openSurprise")
      ? { x: 3.5, y: 2.2 }
      : isHoverFly
        ? { x: 2.8, y: -0.6 }
        : isPeek
          ? { x: -1.6, y: 1.8 }
          : autoGaze;

  const thrusterBoost =
    isHoverFly || isCelebrate || isCheckoutCheer || (isStory && beat === "openSurprise");

  // Root bounce & squash/stretch
  const rootAnim = !animate
    ? { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
    : isHoverFly
      ? {
          x: 0,
          y: [-3, -12, -3],
          rotate: [7, 11, 7],
          scaleX: [0.98, 1.02, 0.98],
          scaleY: [1.02, 0.98, 1.02],
        }
      : isCelebrate
        ? {
            x: 0,
            y: [0, -14, 0],
            rotate: [-5, 5, -5],
            scaleX: [1.05, 0.93, 1.05],
            scaleY: [0.95, 1.08, 0.95],
          }
        : isCheckoutCheer
          ? {
              x: 0,
              y: [0, -9, 0],
              rotate: [-3, 4, -3],
              scaleX: [1.03, 0.96, 1.03],
              scaleY: [0.97, 1.04, 0.97],
            }
          : isPeek
            ? {
                x: 0,
                y: [0, -5, 0],
                rotate: [-4, 2, -4],
                scaleX: 1,
                scaleY: 1,
              }
            : isStory
              ? beat === "spotGift"
                ? { x: 6, y: 2, rotate: 6, scaleX: 1.03, scaleY: 0.97 }
                : beat === "shakeBox"
                  ? { x: 10, y: 4, rotate: 9, scaleX: 1.06, scaleY: 0.93 }
                  : beat === "openSurprise"
                    ? { x: 2, y: -15, rotate: -6, scaleX: 0.91, scaleY: 1.1 }
                    : beat === "pullHat"
                      ? { x: 6, y: -7, rotate: 4, scaleX: 0.97, scaleY: 1.04 }
                      : beat === "putOnHat"
                        ? { x: 0, y: 6, rotate: 0, scaleX: 1.12, scaleY: 0.88 }
                        : beat === "celebrateHat"
                          ? {
                              x: 0,
                              y: [0, -12, 0],
                              rotate: [-4, 4, -4],
                              scaleX: [1.04, 0.94, 1.04],
                              scaleY: [0.96, 1.06, 0.96],
                            }
                          : {
                              x: 0,
                              y: [0, -5, 0],
                              rotate: 0,
                              scaleX: 1,
                              scaleY: 1,
                            }
              : {
                  x: 0,
                  y: [0, -5.5, 0],
                  scaleX: [1, 1.025, 1],
                  scaleY: [1, 0.98, 1],
                  rotate: 0,
                };

  const rootTrans =
    isHoverFly
      ? { duration: 1.65, repeat: Infinity, ease: "easeInOut" }
      : isCelebrate
        ? { duration: 1.05, repeat: Infinity, ease: "easeInOut" }
        : isCheckoutCheer
          ? { duration: 1.45, repeat: Infinity, ease: "easeInOut" }
          : isPeek
            ? { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
            : isStory && beat === "celebrateHat"
              ? { duration: 0.95, repeat: Infinity, ease: "easeInOut" }
              : !isStory || beat === "greet"
                ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                : SPRING_BOUNCY;

  const leftArmAnim = !animate
    ? { rotate: 16 }
    : isWaving || isCheckoutCheer || (isStory && beat === "greet")
      ? { rotate: [122, 162, 118, 160, 122] }
      : isHoverFly
        ? { rotate: [132, 148, 132] }
        : isCelebrate || (isStory && beat === "celebrateHat")
          ? { rotate: [132, 158, 132] }
          : isStory && beat === "openSurprise"
            ? { rotate: 142 }
            : { rotate: [12, 22, 12] };

  const rightArmAnim = !animate
    ? { rotate: -16 }
    : isHoverFly
      ? { rotate: [-42, -56, -42] }
      : isCelebrate || (isStory && beat === "celebrateHat")
        ? { rotate: [-132, -158, -132] }
        : isCheckoutCheer
          ? { rotate: [-108, -138, -108] }
          : isStory && (beat === "spotGift" || beat === "shakeBox")
            ? { rotate: -58 }
            : isStory && beat === "openSurprise"
              ? { rotate: -140 }
              : isStory && beat === "pullHat"
                ? { rotate: -98 }
                : isStory && beat === "putOnHat"
                  ? { rotate: -146 }
                  : { rotate: [-12, -22, -12] };

  const headAnim = !animate
    ? { rotate: 0, y: 0 }
    : isHoverFly
      ? { rotate: [-5, -1, -5], y: -2 }
      : isCelebrate
        ? { rotate: [-7, 7, -7], y: -3 }
        : isCheckoutCheer
          ? { rotate: [-5, 6, -5], y: -1 }
          : isStory && beat === "spotGift"
            ? { rotate: 10, y: 2 }
            : isStory && beat === "openSurprise"
              ? { rotate: -8, y: -4 }
              : isStory && beat === "putOnHat"
                ? { rotate: 0, y: 4 }
                : isWaving
                  ? { rotate: [-6, 6, -6], y: 0 }
                  : { rotate: [-2.5, 2.5, -2.5], y: 0 };

  const showSparkles =
    animate &&
    (isCelebrate ||
      isCheckoutCheer ||
      isHoverFly ||
      (isStory && beat === "celebrateHat"));

  // Center robot cleanly inside viewBox when no gift prop is rendered!
  const viewBox = showGiftProp ? "0 0 220 208" : "0 0 184 208";
  const robotCenterX = showGiftProp ? 92 : 92;

  return (
    <RigWrap
      className={className}
      style={{ width: size, ...style }}
      aria-hidden="true"
      data-character="softcreate-robot"
      data-state={isStory ? beat : state}
    >
      <svg
        viewBox={viewBox}
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <defs>
          <linearGradient
            id={`scRobotPurple-${uid}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="38%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient
            id={`scHelmetPearl-${uid}`}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient
            id={`scVisorGrad-${uid}`}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#1E1B4B" />
            <stop offset="55%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#05050A" />
          </linearGradient>
          <linearGradient
            id={`scThrusterFlame-${uid}`}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="52%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ground Shadow under Robot (shrinks gracefully when hovering/flying) */}
        <GroundShadow
          cx={robotCenterX}
          cy={192}
          rx={isHoverFly ? 26 : 34}
          ry={isHoverFly ? 5.5 : 7}
          scale={
            isHoverFly
              ? 0.72
              : isStory && beat === "openSurprise"
                ? 0.72
                : 1
          }
          isDark={isDark}
        />

        {/* INTERACTIVE GIFT BOX PROP beside Robot (in giftStory mode) */}
        {showGiftProp && (
          <g transform="translate(168, 180)">
            <ellipse
              cx="0"
              cy="9"
              rx="24"
              ry="5"
              fill={isDark ? "rgba(0,0,0,0.5)" : "rgba(15,23,42,0.14)"}
            />
            <motion.g
              animate={
                beat === "shakeBox" && animate
                  ? {
                      rotate: [-8, 9, -7, 8, 0],
                      scaleX: [1, 1.07, 0.95, 1.05, 1],
                      scaleY: [1, 0.93, 1.06, 0.95, 1],
                    }
                  : beat === "openSurprise"
                    ? { scaleX: 1.08, scaleY: 0.92, rotate: 0 }
                    : { rotate: 0, scaleX: 1, scaleY: 1 }
              }
              transition={
                beat === "shakeBox"
                  ? { duration: 0.45, repeat: Infinity }
                  : SPRING_BOUNCY
              }
            >
              {/* Box Body with 2-tone shine */}
              <rect
                x="-21"
                y="-34"
                width="42"
                height="38"
                rx="7"
                fill={RIG_PALETTE.santaRed}
                stroke={RIG_PALETTE.santaRedDark}
                strokeWidth="1.2"
              />
              <rect
                x="-17"
                y="-31"
                width="9"
                height="32"
                rx="4"
                fill="#FFFFFF"
                opacity="0.14"
              />
              <rect
                x="-4.5"
                y="-34"
                width="9"
                height="38"
                fill={RIG_PALETTE.gold}
              />
              <rect
                x="-21"
                y="-18"
                width="42"
                height="7"
                fill={RIG_PALETTE.gold}
              />

              {/* Articulated Pop-Off Lid */}
              <motion.g
                animate={
                  boxOpen
                    ? { x: 14, y: -30, rotate: 34, opacity: 0.95 }
                    : { x: 0, y: 0, rotate: 0, opacity: 1 }
                }
                transition={SPRING_BOUNCY}
              >
                <rect
                  x="-24"
                  y="-42"
                  width="48"
                  height="11"
                  rx="4.5"
                  fill="#F87171"
                  stroke={RIG_PALETTE.santaRedDark}
                  strokeWidth="1"
                />
                <rect
                  x="-4.5"
                  y="-42"
                  width="9"
                  height="11"
                  fill={RIG_PALETTE.goldBright}
                />
                <path
                  d="M0 -42 C-9 -52, -16 -45, -7 -41 Z"
                  fill={RIG_PALETTE.goldBright}
                />
                <path
                  d="M0 -42 C9 -52, 16 -45, 7 -41 Z"
                  fill={RIG_PALETTE.goldBright}
                />
              </motion.g>

              {/* Surprise Sparkles bursting from box */}
              {beat === "openSurprise" && (
                <motion.g
                  initial={{ opacity: 0, y: -25, scale: 0.3 }}
                  animate={{ opacity: [0, 1, 0], y: -62, scale: 1.25 }}
                  transition={{ duration: 0.75 }}
                >
                  <circle cx="-12" cy="0" r="4" fill={RIG_PALETTE.goldBright} />
                  <circle cx="0" cy="-12" r="5" fill="#A78BFA" />
                  <circle cx="14" cy="-4" r="3.5" fill="#38BDF8" />
                </motion.g>
              )}

              {/* Santa Hat rising smoothly out of the open gift box during pullHat! */}
              {hatFloatingOut && (
                <motion.g
                  initial={{ x: 0, y: -32, scale: 0.45, rotate: -18 }}
                  animate={{ x: -34, y: -102, scale: 0.95, rotate: -8 }}
                  transition={SPRING_BOUNCY}
                >
                  <SantaHatMini />
                </motion.g>
              )}
            </motion.g>
          </g>
        )}

        {/* ROBOT ROOT BONE */}
        <g transform={`translate(${robotCenterX}, 182)`}>
          <motion.g animate={rootAnim} transition={rootTrans}>
            {/* HOVERING THRUSTER BOOTS + ANIMATED CYAN-VIOLET PLASMA JETS */}
            {[-16, 16].map((bx, bi) => (
              <g key={bi} transform={`translate(${bx}, -20)`}>
                {/* Animated plasma hover jet underneath each boot */}
                {animate && (
                  <g transform="translate(0, 15)">
                    <motion.path
                      d={
                        thrusterBoost
                          ? "M-6.5 0 Q0 24 6.5 0 Z"
                          : "M-5 0 Q0 14 5 0 Z"
                      }
                      fill={`url(#scThrusterFlame-${uid})`}
                      animate={{
                        scaleY: thrusterBoost
                          ? [0.85, 1.38, 0.92, 1.28, 0.85]
                          : [0.75, 1.15, 0.75],
                        opacity: thrusterBoost
                          ? [0.75, 1, 0.8, 1, 0.75]
                          : [0.45, 0.85, 0.45],
                      }}
                      transition={{
                        duration: thrusterBoost ? 0.55 : 1.15,
                        delay: bi * 0.12,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                    <motion.ellipse
                      cx="0"
                      cy="2"
                      rx="3.8"
                      ry="2"
                      fill="#E0F2FE"
                      animate={{ opacity: [0.65, 1, 0.65] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                      }}
                    />
                  </g>
                )}
                {/* Sleek 2-Tone Rounded Thruster Boot */}
                <rect
                  x="-9.5"
                  y="0"
                  width="19"
                  height="16"
                  rx="8"
                  fill="#4C1D95"
                  stroke="#3B0764"
                  strokeWidth="0.9"
                />
                <rect
                  x="-6.5"
                  y="2.5"
                  width="6"
                  height="7"
                  rx="3"
                  fill="#7C3AED"
                  opacity="0.7"
                />
                <rect
                  x="-5.5"
                  y="12.5"
                  width="11"
                  height="3.5"
                  rx="1.8"
                  fill="#38BDF8"
                />
              </g>
            ))}

            {/* LEFT CAPSULE ARM */}
            <g transform="translate(-33, -72)">
              <motion.g
                animate={leftArmAnim}
                transition={
                  isWaving ||
                  isCheckoutCheer ||
                  isHoverFly ||
                  isCelebrate ||
                  (isStory && (beat === "greet" || beat === "celebrateHat"))
                    ? { duration: 0.85, repeat: Infinity, ease: "easeInOut" }
                    : SPRING_BOUNCY
                }
              >
                <circle
                  cx="0"
                  cy="0"
                  r="6.2"
                  fill="#DDD6FE"
                  stroke="#7C3AED"
                  strokeWidth="0.9"
                />
                <rect
                  x="-6.8"
                  y="2"
                  width="13.6"
                  height="28"
                  rx="6.8"
                  fill={`url(#scRobotPurple-${uid})`}
                />
                {/* Gloss stripe on arm */}
                <rect
                  x="-4.2"
                  y="5"
                  width="3.2"
                  height="18"
                  rx="1.6"
                  fill="#FFFFFF"
                  opacity="0.24"
                />
                <circle
                  cx="0"
                  cy="31"
                  r="7.8"
                  fill={`url(#scHelmetPearl-${uid})`}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="1"
                />
                <circle cx="-2.2" cy="28.8" r="2.2" fill="#FFFFFF" opacity="0.85" />
              </motion.g>
            </g>

            {/* RIGHT CAPSULE ARM */}
            <g transform="translate(33, -72)">
              <motion.g
                animate={rightArmAnim}
                transition={
                  isCelebrate ||
                  isCheckoutCheer ||
                  isHoverFly ||
                  (isStory && beat === "celebrateHat")
                    ? { duration: 0.85, repeat: Infinity, ease: "easeInOut" }
                    : SPRING_BOUNCY
                }
              >
                <circle
                  cx="0"
                  cy="0"
                  r="6.2"
                  fill="#DDD6FE"
                  stroke="#7C3AED"
                  strokeWidth="0.9"
                />
                <rect
                  x="-6.8"
                  y="2"
                  width="13.6"
                  height="28"
                  rx="6.8"
                  fill={`url(#scRobotPurple-${uid})`}
                />
                <rect
                  x="-4.2"
                  y="5"
                  width="3.2"
                  height="18"
                  rx="1.6"
                  fill="#FFFFFF"
                  opacity="0.24"
                />
                <circle
                  cx="0"
                  cy="31"
                  r="7.8"
                  fill={`url(#scHelmetPearl-${uid})`}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="1"
                />
                <circle cx="-2.2" cy="28.8" r="2.2" fill="#FFFFFF" opacity="0.85" />
              </motion.g>
            </g>

            {/* CHUNKY 2-TONE ROBOT TORSO WITH ILLUMINATED SOFTCREATE CIRCUIT CORE */}
            <g transform="translate(0, -56)">
              <rect
                x="-31"
                y="-26"
                width="62"
                height="52"
                rx="21"
                fill={`url(#scRobotPurple-${uid})`}
                stroke="#5B21B6"
                strokeWidth="1.3"
              />
              {/* Soft specular top-left bevel */}
              <path
                d="M-24 -12 C-24 -21 -14 -23 -4 -23 L-16 -12 Z"
                fill="#FFFFFF"
                opacity="0.22"
              />
              {/* Lower shadow rim */}
              <path
                d="M-23 18 Q0 27 23 18"
                fill="none"
                stroke="#4C1D95"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.35"
              />

              {/* Clean Chest Pearl Plate */}
              <rect
                x="-21"
                y="-15.5"
                width="42"
                height="31"
                rx="11"
                fill={`url(#scHelmetPearl-${uid})`}
                stroke="#C4B5FD"
                strokeWidth="1.1"
              />
              {/* Pulsing SoftCreate Circuit Emblem Core! */}
              <motion.g
                animate={
                  animate
                    ? { opacity: [0.85, 1, 0.85] }
                    : { opacity: 1 }
                }
                transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
              >
                <g
                  transform="translate(-11, -11) scale(0.35)"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="6.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 37V16a7 7 0 0 1 7-7h32a7 7 0 0 1 7 7v32a7 7 0 0 1-7 7H25" />
                  <path d="M7.5 54.5 17 45V35l9-9h11.5" />
                  <circle cx="42" cy="26" r="4.5" fill="#38BDF8" />
                  <path d="M25 55 33.8 46.2" />
                  <circle cx="37" cy="43" r="4.5" fill="#A78BFA" />
                </g>
              </motion.g>

              {/* Crisp 2-Tone Festive Holiday Bowtie at Neck */}
              <path
                d="M0 -24.5 L-10.5 -30.5 L-10.5 -18.5 Z"
                fill={RIG_PALETTE.santaRed}
                stroke={RIG_PALETTE.santaRedDark}
                strokeWidth="0.7"
              />
              <path
                d="M0 -24.5 L10.5 -30.5 L10.5 -18.5 Z"
                fill="#F87171"
                stroke={RIG_PALETTE.santaRedDark}
                strokeWidth="0.7"
              />
              <circle
                cx="0"
                cy="-24.5"
                r="3.4"
                fill={RIG_PALETTE.goldBright}
                stroke="#B45309"
                strokeWidth="0.7"
              />
            </g>

            {/* HEAD + GLOWING OLED VISOR + ANTENNA + PLUSH SANTA HAT */}
            <g transform="translate(0, -104)">
              <motion.g animate={headAnim} transition={SPRING_BOUNCY}>
                {/* Glowing Antenna + Orbiting Sparkle Star */}
                <g transform="translate(0, -34)">
                  <motion.g
                    animate={animate ? { rotate: [-7, 7, -7] } : { rotate: 0 }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <line
                      x1="0"
                      y1="6"
                      x2="0"
                      y2="-13"
                      stroke="#7C3AED"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <motion.circle
                      cx="0"
                      cy="-16"
                      r="6.5"
                      fill="#A78BFA"
                      stroke="#7C3AED"
                      strokeWidth="0.9"
                      animate={animate ? { scale: [1, 1.2, 1] } : {}}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                    <circle cx="-1.8" cy="-17.8" r="2.2" fill="#FFFFFF" />
                  </motion.g>
                </g>

                {/* Sleek 2-Tone Side Ear Pods with Glowing Cyan LED Strip */}
                <rect
                  x="-37"
                  y="-21"
                  width="9"
                  height="22"
                  rx="4.5"
                  fill="#6D28D9"
                />
                <rect
                  x="-35"
                  y="-15"
                  width="3"
                  height="10"
                  rx="1.5"
                  fill="#38BDF8"
                />
                <rect
                  x="28"
                  y="-21"
                  width="9"
                  height="22"
                  rx="4.5"
                  fill="#7C3AED"
                />
                <rect
                  x="32"
                  y="-15"
                  width="3"
                  height="10"
                  rx="1.5"
                  fill="#38BDF8"
                />

                {/* Glossy White-Pearl Rounded Helmet */}
                <rect
                  x="-32"
                  y="-35"
                  width="64"
                  height="49"
                  rx="21"
                  fill={`url(#scHelmetPearl-${uid})`}
                  stroke="#CBD5E1"
                  strokeWidth="1.3"
                />
                {/* Top Violet Crest Accent */}
                <path
                  d="M-15 -35 H15 A6 6 0 0 1 15 -28.5 H-15 A6 6 0 0 1 -15 -35 Z"
                  fill={`url(#scRobotPurple-${uid})`}
                />

                {/* Metallic Rim + Obsidian OLED Glass Face Visor */}
                <rect
                  x="-25.5"
                  y="-25.5"
                  width="51"
                  height="33"
                  rx="13.5"
                  fill="#312E81"
                  opacity="0.32"
                />
                <rect
                  x="-24.5"
                  y="-24.5"
                  width="49"
                  height="31"
                  rx="12.5"
                  fill={`url(#scVisorGrad-${uid})`}
                  stroke="#4C1D95"
                  strokeWidth="1.1"
                />
                {/* Glossy Curved Glass Specular Reflection */}
                <path
                  d="M-19 -21 Q-10 -22.5 -4 -20 L-19 -10 Z"
                  fill="#FFFFFF"
                  opacity="0.14"
                />
                <circle cx="17" cy="-18" r="2.2" fill="#FFFFFF" opacity="0.15" />

                {/* ANIMATED GLOWING LED FACE WITH HOLO-CHEEKS */}
                <motion.g
                  animate={{ x: ledGaze.x, y: ledGaze.y }}
                  transition={SPRING_SNAPPY}
                >
                  {/* Soft Holographic Rosy Cheeks on Visor */}
                  <ellipse
                    cx="-15.5"
                    cy="-4.5"
                    rx="3.4"
                    ry="1.8"
                    fill="#F472B6"
                    opacity="0.45"
                  />
                  <ellipse
                    cx="15.5"
                    cy="-4.5"
                    rx="3.4"
                    ry="1.8"
                    fill="#F472B6"
                    opacity="0.45"
                  />

                  {ledMood === "happy" ? (
                    <g
                      stroke="#38BDF8"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      fill="none"
                    >
                      <path d="M-16 -10.5 Q-10.5 -18.5 -5 -10.5" />
                      <path d="M5 -10.5 Q10.5 -18.5 16 -10.5" />
                      <path
                        d="M-6.5 -2.5 Q0 4 6.5 -2.5"
                        stroke="#C4B5FD"
                        strokeWidth="2.6"
                      />
                    </g>
                  ) : ledMood === "winkCheer" ? (
                    <g>
                      {/* Left joyful arc wink + Right bright LED eye */}
                      <path
                        d="M-16 -10.5 Q-10.5 -17.5 -5 -10.5"
                        stroke="#38BDF8"
                        strokeWidth="3.4"
                        strokeLinecap="round"
                        fill="none"
                      />
                      <rect
                        x="6"
                        y="-17"
                        width="9"
                        height="11.5"
                        rx="4.5"
                        fill="#38BDF8"
                      />
                      <circle cx="9" cy="-13.8" r="2" fill="#E0F2FE" />
                      <path
                        d="M-7 -2.5 Q0 4.5 7 -2.5"
                        fill="none"
                        stroke="#FDE047"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </g>
                  ) : ledMood === "star" ? (
                    <g>
                      <path
                        d="M-10.5 -17.5 L-8.7 -13 L-4.2 -11.2 L-8.7 -9.4 L-10.5 -4.9 L-12.3 -9.4 L-16.8 -11.2 L-12.3 -13 Z"
                        fill="#FDE047"
                      />
                      <path
                        d="M10.5 -17.5 L12.3 -13 L16.8 -11.2 L12.3 -9.4 L10.5 -4.9 L8.7 -9.4 L4.2 -11.2 L8.7 -13 Z"
                        fill="#FDE047"
                      />
                      <path
                        d="M-6 -2.2 Q0 3.8 6 -2.2"
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </g>
                  ) : (
                    <g>
                      {/* Blinking Glossy LED Pill Eyes */}
                      <motion.g
                        animate={{ scaleY: isBlinking ? 0.12 : 1 }}
                        transition={{ duration: 0.08 }}
                      >
                        <rect
                          x="-15"
                          y="-16.8"
                          width="8.8"
                          height={ledMood === "curious" ? "12" : "11"}
                          rx="4.4"
                          fill="#38BDF8"
                        />
                        <circle cx="-12.2" cy="-13.6" r="2" fill="#E0F2FE" />
                      </motion.g>
                      <motion.g
                        animate={{ scaleY: isBlinking ? 0.12 : 1 }}
                        transition={{ duration: 0.08 }}
                      >
                        <rect
                          x="6.2"
                          y="-16.8"
                          width="8.8"
                          height="11"
                          rx="4.4"
                          fill="#38BDF8"
                        />
                        <circle cx="9" cy="-13.6" r="2" fill="#E0F2FE" />
                      </motion.g>
                      <path
                        d="M-5.5 -2 Q0 3 5.5 -2"
                        fill="none"
                        stroke="#C4B5FD"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </g>
                  )}
                </motion.g>

                {/* "?" Curiosity Glint when spotting the gift */}
                {isStory && beat === "spotGift" && (
                  <motion.text
                    x="28"
                    y="-36"
                    fill={RIG_PALETTE.gold}
                    fontFamily="Poppins, sans-serif"
                    fontWeight="800"
                    fontSize="18"
                    initial={{ opacity: 0, y: -26, scale: 0.5 }}
                    animate={{ opacity: 1, y: -38, scale: 1.1 }}
                    transition={SPRING_BOUNCY}
                  >
                    ?
                  </motion.text>
                )}

                {/* EQUIPPED PLUSH SANTA HAT (pivots cleanly at top of helmet y=-35, NEVER covering visor!) */}
                {hatOnHead && (
                  <g transform="translate(0, -35)">
                    <motion.g
                      initial={
                        isStory
                          ? { y: -38, scale: 0.65, rotate: -18 }
                          : { y: 0, scale: 1, rotate: -4 }
                      }
                      animate={{
                        y: isStory && beat === "putOnHat" ? 3 : 0,
                        scaleX: isStory && beat === "putOnHat" ? 1.14 : 1,
                        scaleY: isStory && beat === "putOnHat" ? 0.86 : 1,
                        rotate:
                          isCelebrate ||
                          isHoverFly ||
                          isCheckoutCheer ||
                          (isStory && beat === "celebrateHat")
                            ? [-6, 6, -6]
                            : -4,
                      }}
                      transition={
                        isCelebrate ||
                        isHoverFly ||
                        isCheckoutCheer ||
                        (isStory && beat === "celebrateHat")
                          ? {
                              duration: 0.9,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }
                          : SPRING_BOUNCY
                      }
                    >
                      <SantaHatMini />
                    </motion.g>
                  </g>
                )}
              </motion.g>
            </g>

            {/* Holographic Celebration Sparkles around Robot */}
            {showSparkles && (
              <motion.g
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0.35, 1, 0.35],
                  scale: [0.9, 1.1, 0.9],
                }}
                transition={{ duration: 1.2, repeat: Infinity }}
              >
                <path
                  d="M-47 -128 L-44.8 -121.5 L-38.5 -119.5 L-44.8 -117.5 L-47 -111 L-49.2 -117.5 L-55.5 -119.5 L-49.2 -121.5 Z"
                  fill={RIG_PALETTE.goldBright}
                />
                <path
                  d="M47 -134 L49 -128 L55 -126 L49 -124 L47 -118 L45 -124 L39 -126 L45 -128 Z"
                  fill="#A78BFA"
                />
                <circle cx="-42" cy="-64" r="3" fill="#38BDF8" />
                <circle cx="45" cy="-76" r="2.6" fill="#FDE047" />
              </motion.g>
            )}
          </motion.g>
        </g>
      </svg>
    </RigWrap>
  );
}

function SantaHatMini() {
  return (
    <g>
      {/* Draped Back Tail */}
      <path
        d="M12 -14 C25 -17, 36 -4, 36 12 C30 13.5, 25 10.5, 23 4 C20 -3, 14 -5, 8 -5 Z"
        fill={RIG_PALETTE.santaRedDark}
      />
      {/* Fluffy Pom-Pom with Specular Shine */}
      <circle
        cx="33"
        cy="13"
        r="7.4"
        fill={RIG_PALETTE.snowWhite}
        stroke={RIG_PALETTE.snowStroke}
        strokeWidth="0.95"
      />
      <circle cx="30.8" cy="10.8" r="2.3" fill="#FFFFFF" />
      {/* Plush 2-Tone Main Hat Dome */}
      <path
        d="M-27 2 C-25 -21, -8 -29, 8 -26 C21 -23, 27 -10, 27 2 Z"
        fill={RIG_PALETTE.santaRed}
      />
      <path
        d="M-19 -5 C-15 -17, -4 -22, 6 -21 C-3 -17, -11 -11, -15 -3 Z"
        fill="#F87171"
        opacity="0.55"
      />
      {/* Fluffy White Fur Trim */}
      <rect
        x="-31"
        y="-4"
        width="62"
        height="13.5"
        rx="6.8"
        fill={RIG_PALETTE.snowWhite}
        stroke={RIG_PALETTE.snowStroke}
        strokeWidth="1"
      />
      <rect
        x="-23"
        y="-2"
        width="26"
        height="4"
        rx="2"
        fill="#FFFFFF"
        opacity="0.85"
      />
    </g>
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
