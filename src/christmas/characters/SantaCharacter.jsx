import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import {
  DecorativeSpeechBubble,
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
  SPRING_SOFT,
} from "./rig/motionPhysics";
import {
  useBeatSequence,
  useEyeGaze,
  useNaturalBlink,
  useVisemeLipSync,
} from "./rig/useCharacterRig";

const DEFAULT_SANTA_PHRASES = [
  "¡Jo, jo, jo! ¡Feliz Navidad!",
  "¡Bienvenido a SoftCreate POS!",
  "¡Los duendes preparan los regalos!",
  "¡Que tengas una excelente jornada!",
  "¡La Navidad está llena de sorpresas!",
];

const SURPRISE_BEATS = [
  { id: "anticipate", durationMs: 260 },
  { id: "pop", durationMs: 1150 },
  { id: "settle", durationMs: 950 },
];

const CLIMB_BEATS = [
  { id: "peekLow", durationMs: 750 },
  { id: "pullUp", durationMs: 950 },
  { id: "lookAround", durationMs: 1200 },
  { id: "settleHigh", durationMs: 900 },
];

/**
 * Articulated Duolingo-style Santa Claus SVG rig.
 * Hierarchical bone architecture:
 *   root -> shadow + legs + torso -> leftArm/rightArm + head -> jawBeard + face + hatTail
 */
export function SantaCharacter({
  state = "idle",
  animate = true,
  isDark = false,
  size = 165,
  phrases = DEFAULT_SANTA_PHRASES,
  showSpeechBubble = true,
  className,
  style,
}) {
  const isBlinking = useNaturalBlink(animate, 1);
  const autoGaze = useEyeGaze(animate && state !== "surprise", 2.0, 1);

  const isTalking = state === "talk";
  const isWalking = state === "walk";
  const isWaving = state === "wave";
  const isSitting = state === "sit";
  const isClimbing = state === "climb";
  const isSurprised = state === "surprise";

  const { viseme, currentPhrase, isSpeakingBurst } = useVisemeLipSync({
    active: isTalking,
    phrases,
    animate,
    syllableMs: 112,
    pauseBetweenMs: 1500,
  });

  const { beat: surpriseBeat } = useBeatSequence(
    SURPRISE_BEATS,
    isSurprised,
    animate,
  );
  const { beat: climbBeat } = useBeatSequence(CLIMB_BEATS, isClimbing, animate);

  const eyeMood = isWaving
    ? "happy"
    : isSurprised && surpriseBeat === "pop"
      ? "wide"
      : "normal";

  const browMood = isTalking
    ? "talking"
    : isSurprised && surpriseBeat === "pop"
      ? "raised"
      : isWaving
        ? "happy"
        : isClimbing && climbBeat === "peekLow"
          ? "raised"
          : "neutral";

  const activeViseme = isTalking
    ? viseme
    : isSurprised && surpriseBeat === "pop"
      ? "surprised"
      : isWaving
        ? "bigSmile"
        : "smile";

  const jawDrop =
    activeViseme === "ah"
      ? 4.2
      : activeViseme === "oh" || activeViseme === "surprised"
        ? 3.4
        : activeViseme === "ee" || activeViseme === "bigSmile"
          ? 2.2
          : 0;

  const gaze = isClimbing
    ? climbBeat === "lookAround"
      ? { x: 2.2, y: 0.4 }
      : { x: 0, y: -1.4 }
    : isSurprised && surpriseBeat === "pop"
      ? { x: 0, y: -0.6 }
      : autoGaze;

  // Root body kinematics (squash & stretch + vertical arc)
  const rootAnim = !animate
    ? { y: 0, scaleX: 1, scaleY: 1, rotate: 0 }
    : isWalking
      ? {
          y: [0, -7, 0, -7, 0],
          scaleX: [1.03, 0.96, 1.03, 0.96, 1.03],
          scaleY: [0.97, 1.04, 0.97, 1.04, 0.97],
          rotate: [-3, 3, -3],
        }
      : isSurprised
        ? surpriseBeat === "anticipate"
          ? { y: 6, scaleX: 1.09, scaleY: 0.89, rotate: -2 }
          : surpriseBeat === "pop"
            ? { y: -15, scaleX: 0.93, scaleY: 1.08, rotate: 2 }
            : { y: 0, scaleX: 1, scaleY: 1, rotate: 0 }
        : isClimbing
          ? climbBeat === "peekLow"
            ? { y: 26, scaleX: 1.03, scaleY: 0.96, rotate: -2 }
            : climbBeat === "pullUp"
              ? { y: 4, scaleX: 0.96, scaleY: 1.05, rotate: 2 }
              : { y: 8, scaleX: 1, scaleY: 1, rotate: 0 }
          : isSitting
            ? { y: 12, scaleX: 1.04, scaleY: 0.96, rotate: [0, 1.5, 0, -1.5, 0] }
            : isTalking
              ? {
                  y: isSpeakingBurst ? -2 : 0,
                  scaleX: isSpeakingBurst ? 0.99 : 1.01,
                  scaleY: isSpeakingBurst ? 1.02 : 0.99,
                  rotate: isSpeakingBurst ? 1.8 : -1,
                }
              : {
                  // Gentle idle breathing
                  y: [0, -2.5, 0],
                  scaleX: [1, 1.02, 1],
                  scaleY: [1, 0.985, 1],
                  rotate: 0,
                };

  const rootTrans = isWalking
    ? { duration: 0.88, repeat: Infinity, ease: "easeInOut" }
    : isSitting
      ? { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
      : state === "idle" || isWaving
        ? { duration: 3.1, repeat: Infinity, ease: "easeInOut" }
        : SPRING_BOUNCY;

  // Head kinematics
  const headAnim = !animate
    ? { rotate: 0, y: 0 }
    : isTalking
      ? {
          rotate: isSpeakingBurst ? [0, -4.5, 3.5, 0] : 0,
          y: isSpeakingBurst ? -2 : 0,
        }
      : isWaving
        ? { rotate: [-5, 6, -5], y: [0, -2, 0] }
        : isWalking
          ? { rotate: [2.5, -2.5, 2.5], y: [0, -2, 0] }
          : isSurprised && surpriseBeat === "pop"
            ? { rotate: -5, y: -4 }
            : isClimbing && climbBeat === "lookAround"
              ? { rotate: 7, y: -2 }
              : { rotate: [-1.5, 1.5, -1.5], y: [0, -1.2, 0] };

  const headTrans = isTalking
    ? { duration: 0.55, ease: "easeInOut" }
    : isWaving
      ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
      : isWalking
        ? { duration: 0.88, repeat: Infinity, ease: "easeInOut" }
        : isSurprised || isClimbing
          ? SPRING_BOUNCY
          : { duration: 3.4, repeat: Infinity, ease: "easeInOut" };

  // Hat tail secondary follow-through
  const hatTailAnim = !animate
    ? { rotate: 0 }
    : isWalking
      ? { rotate: [-12, 14, -12] }
      : isWaving
        ? { rotate: [-8, 12, -8] }
        : isSurprised && surpriseBeat === "pop"
          ? { rotate: -28 }
          : isTalking && isSpeakingBurst
            ? { rotate: -9 }
            : { rotate: [-3, 4, -3] };

  // Arms kinematics
  const leftArmAnim = !animate
    ? { rotate: 12 }
    : isWalking
      ? { rotate: [-28, 30, -28] }
      : isClimbing
        ? { rotate: climbBeat === "pullUp" ? 138 : 124 }
        : isSitting
          ? { rotate: [20, 26, 20] }
          : isSurprised && surpriseBeat === "pop"
            ? { rotate: 132 }
            : isTalking
              ? { rotate: isSpeakingBurst ? 52 : 24 }
              : isWaving
                ? { rotate: 18 }
                : { rotate: [10, 15, 10] };

  const rightArmAnim = !animate
    ? { rotate: -12 }
    : isWaving
      ? { rotate: [-126, -158, -118, -156, -126] }
      : isWalking
        ? { rotate: [30, -28, 30] }
        : isClimbing
          ? { rotate: climbBeat === "pullUp" ? -138 : -124 }
          : isSitting
            ? { rotate: [-20, -26, -20] }
            : isSurprised && surpriseBeat === "pop"
              ? { rotate: -132 }
              : isTalking
                ? { rotate: isSpeakingBurst ? -64 : -26 }
                : { rotate: [-10, -15, -10] };

  // Legs kinematics
  const leftLegAnim = !animate
    ? { rotate: 0, y: 0 }
    : isWalking
      ? { rotate: [22, -22, 22], y: [0, -4, 0] }
      : isSitting
        ? { rotate: [26, -8, 26], y: 6 }
        : isClimbing
          ? { rotate: [10, -10, 10], y: 4 }
          : { rotate: 0, y: 0 };

  const rightLegAnim = !animate
    ? { rotate: 0, y: 0 }
    : isWalking
      ? { rotate: [-22, 22, -22], y: [-4, 0, -4] }
      : isSitting
        ? { rotate: [-8, 26, -8], y: 6 }
        : isClimbing
          ? { rotate: [-10, 10, -10], y: 4 }
          : { rotate: 0, y: 0 };

  const shadowScale =
    isSurprised && surpriseBeat === "pop" ? 0.72 : isClimbing ? 0.55 : 1;

  return (
    <RigWrap
      className={className}
      style={{ width: size, ...style }}
      aria-hidden="true"
      data-character="santa"
      data-state={state}
    >
      <AnimatePresence mode="wait">
        {isTalking && showSpeechBubble && (
          <BubbleSlot key="santa-speech">
            <DecorativeSpeechBubble
              text={currentPhrase}
              visible
              isDark={isDark}
              accent="#EF4444"
            />
          </BubbleSlot>
        )}
      </AnimatePresence>

      <svg
        viewBox="0 0 180 210"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        {/* Optional subtle ledge visual when sitting or climbing */}
        {(isSitting || isClimbing) && (
          <rect
            x="22"
            y={isSitting ? "162" : "150"}
            width="136"
            height="10"
            rx="5"
            fill={isDark ? "#27272F" : "#CBD5E1"}
            opacity="0.7"
          />
        )}

        {/* Ground contact shadow */}
        {!isClimbing && (
          <GroundShadow
            cx={90}
            cy={194}
            rx={38}
            ry={7.5}
            scale={shadowScale}
            isDark={isDark}
          />
        )}

        {/* Root Bone anchored at feet-center (90, 188) */}
        <g transform="translate(90, 188)">
          <motion.g animate={rootAnim} transition={rootTrans}>
            {/* LEFT LEG */}
            <g transform="translate(-17, -30)">
              <motion.g
                animate={leftLegAnim}
                transition={
                  isWalking
                    ? { duration: 0.88, repeat: Infinity, ease: "easeInOut" }
                    : isSitting
                      ? { duration: 1.35, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <rect
                  x="-10"
                  y="-2"
                  width="20"
                  height="22"
                  rx="8"
                  fill={RIG_PALETTE.santaRedDark}
                />
                {/* Fluffy boot cuff */}
                <rect
                  x="-12"
                  y="11"
                  width="24"
                  height="8"
                  rx="4"
                  fill={RIG_PALETTE.snowWhite}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="0.9"
                />
                {/* Chunky rounded boot */}
                <path
                  d="M-12 18 H10 Q14 18 14 24 V27 Q14 31 9 31 H-14 Q-18 31 -18 26 Q-18 18 -12 18 Z"
                  fill={RIG_PALETTE.navyDeep}
                />
                <ellipse cx="-6" cy="22" rx="4" ry="1.8" fill="#475569" opacity="0.6" />
              </motion.g>
            </g>

            {/* RIGHT LEG */}
            <g transform="translate(17, -30)">
              <motion.g
                animate={rightLegAnim}
                transition={
                  isWalking
                    ? { duration: 0.88, repeat: Infinity, ease: "easeInOut" }
                    : isSitting
                      ? { duration: 1.35, repeat: Infinity, ease: "easeInOut" }
                      : SPRING_BOUNCY
                }
              >
                <rect
                  x="-10"
                  y="-2"
                  width="20"
                  height="22"
                  rx="8"
                  fill={RIG_PALETTE.santaRedDark}
                />
                <rect
                  x="-12"
                  y="11"
                  width="24"
                  height="8"
                  rx="4"
                  fill={RIG_PALETTE.snowWhite}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="0.9"
                />
                <path
                  d="M-10 18 H12 Q18 18 18 26 Q18 31 14 31 H-9 Q-14 31 -14 27 V24 Q-14 18 -10 18 Z"
                  fill={RIG_PALETTE.navyDeep}
                />
                <ellipse cx="6" cy="22" rx="4" ry="1.8" fill="#475569" opacity="0.6" />
              </motion.g>
            </g>

            {/* LEFT ARM (behind coat edge, pivots at shoulder) */}
            <g transform="translate(-36, -86)">
              <motion.g
                animate={leftArmAnim}
                transition={
                  isWalking
                    ? { duration: 0.88, repeat: Infinity, ease: "easeInOut" }
                    : isTalking
                      ? SPRING_SNAPPY
                      : isSitting || state === "idle"
                        ? { duration: 3.1, repeat: Infinity, ease: "easeInOut" }
                        : SPRING_BOUNCY
                }
              >
                <rect
                  x="-9"
                  y="-4"
                  width="18"
                  height="38"
                  rx="9"
                  fill={RIG_PALETTE.santaRedDark}
                />
                {/* Fluffy sleeve cuff */}
                <rect
                  x="-11"
                  y="25"
                  width="22"
                  height="9"
                  rx="4.5"
                  fill={RIG_PALETTE.snowWhite}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="0.9"
                />
                {/* Rounded mitten hand */}
                <circle cx="0" cy="39" r="9" fill={RIG_PALETTE.navyDeep} />
                <circle cx="7" cy="36" r="4" fill={RIG_PALETTE.navyDeep} />
              </motion.g>
            </g>

            {/* RIGHT ARM */}
            <g transform="translate(36, -86)">
              <motion.g
                animate={rightArmAnim}
                transition={
                  isWaving
                    ? { duration: 0.95, repeat: Infinity, ease: "easeInOut" }
                    : isWalking
                      ? { duration: 0.88, repeat: Infinity, ease: "easeInOut" }
                      : isTalking
                        ? SPRING_SNAPPY
                        : isSitting || state === "idle"
                          ? { duration: 3.1, repeat: Infinity, ease: "easeInOut" }
                          : SPRING_BOUNCY
                }
              >
                <rect
                  x="-9"
                  y="-4"
                  width="18"
                  height="38"
                  rx="9"
                  fill={RIG_PALETTE.santaRed}
                />
                <rect
                  x="-11"
                  y="25"
                  width="22"
                  height="9"
                  rx="4.5"
                  fill={RIG_PALETTE.snowWhite}
                  stroke={RIG_PALETTE.snowStroke}
                  strokeWidth="0.9"
                />
                <circle cx="0" cy="39" r="9" fill={RIG_PALETTE.navyDeep} />
                <circle cx="-7" cy="36" r="4" fill={RIG_PALETTE.navyDeep} />
              </motion.g>
            </g>

            {/* PLUMP ROUND SANTA TORSO */}
            <g transform="translate(0, -64)">
              {/* Main red coat silhouette */}
              <path
                d="M-36 -28 C-40 -4, -44 16, -38 34 C-22 40, 22 40, 38 34 C44 16, 40 -4, 36 -28 C22 -36, -22 -36, -36 -28 Z"
                fill={RIG_PALETTE.santaRed}
              />
              {/* Clean Duolingo 2-tone left shadow */}
              <path
                d="M-36 -28 C-40 -4, -44 16, -38 34 C-31 36.5, -24 37.5, -18 37.5 C-26 18, -26 -6, -24 -32 C-29 -31, -33 -30, -36 -28 Z"
                fill={RIG_PALETTE.santaRedDark}
                opacity="0.48"
              />
              {/* Center white plush coat trim */}
              <rect
                x="-6.5"
                y="-30"
                width="13"
                height="62"
                rx="6"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.7"
              />
              {/* Leather belt */}
              <rect
                x="-40"
                y="6"
                width="80"
                height="13"
                rx="5"
                fill={RIG_PALETTE.navyDeep}
              />
              {/* Shiny golden buckle */}
              <rect
                x="-12"
                y="3.5"
                width="24"
                height="18"
                rx="5"
                fill={RIG_PALETTE.gold}
                stroke={RIG_PALETTE.goldDark}
                strokeWidth="1.4"
              />
              <rect x="-6.5" y="8" width="13" height="9" rx="2.5" fill={RIG_PALETTE.navyDeep} />
              <rect x="-1.5" y="10.5" width="7" height="3.2" rx="1.5" fill={RIG_PALETTE.goldBright} />

              {/* Fluffy white coat hem */}
              <rect
                x="-42"
                y="28"
                width="84"
                height="13"
                rx="6.5"
                fill={RIG_PALETTE.snowWhite}
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.95"
              />
            </g>

            {/* HEAD + FACE + BEARD + HAT HIERARCHY (pivots at neck 0, -104) */}
            <g transform="translate(0, -104)">
              <motion.g animate={headAnim} transition={headTrans}>
                {/* Rounded ears */}
                <circle cx="-32" cy="-14" r="7.5" fill={RIG_PALETTE.skinLightShade} />
                <circle cx="32" cy="-14" r="7.5" fill={RIG_PALETTE.skinLight} />

                {/* Clean rounded Duolingo head */}
                <rect
                  x="-31"
                  y="-42"
                  width="62"
                  height="54"
                  rx="26"
                  fill={RIG_PALETTE.skinLight}
                />
                {/* Soft lower cheek shading */}
                <path
                  d="M-31 -14 V-12 A26 26 0 0 0 31 -12 V-14 C20 -8, -20 -8, -31 -14 Z"
                  fill={RIG_PALETTE.skinLightShade}
                  opacity="0.35"
                />

                {/* Warm rosy cheeks */}
                <ellipse cx="-18" cy="-8" rx="6.5" ry="4" fill={RIG_PALETTE.cheekBlush} opacity="0.58" />
                <ellipse cx="18" cy="-8" rx="6.5" ry="4" fill={RIG_PALETTE.cheekBlush} opacity="0.58" />

                {/* Articulated Plush Lower Beard (drops smoothly with open visemes!) */}
                <g transform="translate(0, 2)">
                  <motion.g
                    animate={{ y: jawDrop * 0.7, scaleY: 1 + jawDrop * 0.015 }}
                    transition={{ duration: 0.09, ease: "easeOut" }}
                  >
                    <path
                      d="M-32 -8 C-34 10, -24 27, 0 30 C24 27, 34 10, 32 -8 C22 -2, -22 -2, -32 -8 Z"
                      fill={RIG_PALETTE.snowWhite}
                      stroke={RIG_PALETTE.snowStroke}
                      strokeWidth="1.0"
                      strokeLinejoin="round"
                    />
                    {/* Soft cool beard shading */}
                    <path
                      d="M-24 14 C-14 25, 14 25, 24 14 C16 20, -16 20, -24 14 Z"
                      fill={RIG_PALETTE.snowShade}
                    />
                  </motion.g>
                </g>

                {/* Duolingo Eyes + Brows */}
                <g transform="translate(0, -17)">
                  <DuolingoEyes
                    spacing={19}
                    eyeWidth={11.5}
                    eyeHeight={15}
                    pupilRadius={4.1}
                    isBlinking={isBlinking}
                    gaze={gaze}
                    mood={eyeMood}
                    eyelidColor={RIG_PALETTE.skinLight}
                  />
                  <ExpressiveBrows
                    spacing={20}
                    y={-11.5}
                    width={12}
                    color={RIG_PALETTE.snowWhite}
                    thickness={4.2}
                    mood={browMood}
                    talkPulse={isSpeakingBurst}
                  />
                  {/* Subtle contour behind white brows so they pop on Light mode */}
                  <ExpressiveBrows
                    spacing={20}
                    y={-11.5}
                    width={12}
                    color={RIG_PALETTE.snowStroke}
                    thickness={1}
                    mood={browMood}
                    talkPulse={isSpeakingBurst}
                  />
                </g>

                {/* Expressive Viseme Mouth seated right in the beard */}
                <VisemeMouth viseme={activeViseme} y={1} scale={0.95} />

                {/* Fluffy Dual-Lobe Santa Mustache */}
                <g transform="translate(0, -5)">
                  <motion.g
                    animate={{ y: jawDrop * -0.25, scaleX: 1 + jawDrop * 0.012 }}
                    transition={{ duration: 0.09 }}
                  >
                    <path
                      d="M0 0 C-6 -5, -18 -5, -22 2 C-17 7, -6 6, 0 2 C6 6, 17 7, 22 2 C18 -5, 6 -5, 0 0 Z"
                      fill={RIG_PALETTE.snowWhite}
                      stroke={RIG_PALETTE.snowStroke}
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    />
                  </motion.g>
                </g>

                {/* Cute rosy round button nose */}
                <ellipse cx="0" cy="-9" rx="6.2" ry="4.6" fill={RIG_PALETTE.nosePink} />
                <ellipse cx="-1.8" cy="-10.6" rx="2.1" ry="1.2" fill="#FFFFFF" opacity="0.58" />

                {/* SANTA HAT + ARTICULATED SECONDARY POM-POM TAIL */}
                <g transform="translate(0, -34)">
                  {/* Articulated Hat Tail Bone (pivots at crown 12, -16) */}
                  <g transform="translate(14, -14)">
                    <motion.g animate={hatTailAnim} transition={SPRING_SECONDARY}>
                      <path
                        d="M-6 -6 C12 -8, 28 2, 30 22 C24 24, 18 22, 16 14 C13 6, 4 3, -6 4 Z"
                        fill={RIG_PALETTE.santaRedDark}
                      />
                      {/* Plush bouncing pom-pom */}
                      <circle
                        cx="25"
                        cy="24"
                        r="8.5"
                        fill={RIG_PALETTE.snowWhite}
                        stroke={RIG_PALETTE.snowStroke}
                        strokeWidth="1"
                      />
                      <circle cx="23" cy="21" r="2.8" fill="#FFFFFF" />
                    </motion.g>
                  </g>

                  {/* Main Red Hat Crown */}
                  <path
                    d="M-30 2 C-28 -24, -10 -34, 8 -30 C22 -27, 29 -14, 30 2 Z"
                    fill={RIG_PALETTE.santaRed}
                  />
                  {/* Soft hat highlight */}
                  <path
                    d="M-16 -14 C-10 -24, 2 -27, 12 -23"
                    fill="none"
                    stroke={RIG_PALETTE.santaRedHighlight}
                    strokeWidth="4"
                    strokeLinecap="round"
                    opacity="0.65"
                  />

                  {/* Fluffy Scalloped White Fur Brim */}
                  <rect
                    x="-35"
                    y="-6"
                    width="70"
                    height="15"
                    rx="7.5"
                    fill={RIG_PALETTE.snowWhite}
                    stroke={RIG_PALETTE.snowStroke}
                    strokeWidth="1"
                  />
                  {/* Tiny festive holly detail on hat cuff */}
                  <path
                    d="M-24 -5 C-28 -11, -33 -11, -34 -8 C-31 -5, -28 -3, -24 -4 Z"
                    fill={RIG_PALETTE.elfGreen}
                  />
                  <circle cx="-23" cy="-4" r="3" fill={RIG_PALETTE.santaRed} />
                </g>
              </motion.g>
            </g>

            {/* Surprise sparkle burst accents */}
            {isSurprised && surpriseBeat === "pop" && (
              <motion.g
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING_BOUNCY}
              >
                <path
                  d="M-46 -136 L-55 -145 M46 -136 L55 -145 M0 -162 L0 -174"
                  stroke={RIG_PALETTE.gold}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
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
  flex-direction: column;
  align-items: center;
  pointer-events: none;
  user-select: none;
`;

const BubbleSlot = styled.div`
  margin-bottom: 4px;
  z-index: 3;
`;
