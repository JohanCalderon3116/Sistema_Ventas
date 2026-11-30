import { motion } from "framer-motion";
import styled from "styled-components";
import { RIG_PALETTE, SPRING_BOUNCY, SPRING_SNAPPY } from "./motionPhysics";

/**
 * Duolingo-style oversized pill eyes with animated pupils, specular glints,
 * real blinking eyelids, and expression presets ("normal", "happy", "wide",
 * "sleepy", "dizzy", "wink").
 *
 * Rendered centered around (0, 0) so parent head bone transforms move them cleanly.
 */
export function DuolingoEyes({
  spacing = 15,
  eyeWidth = 12,
  eyeHeight = 16,
  pupilRadius = 4.3,
  isBlinking = false,
  gaze = { x: 0, y: 0 },
  mood = "normal",
  eyelidColor = RIG_PALETTE.skinLight,
}) {
  const leftX = -spacing / 2;
  const rightX = spacing / 2;
  const rx = eyeWidth / 2;
  const ry = eyeHeight / 2;

  if (mood === "happy") {
    // Cheerful curved smiling eyes (classic Duolingo joy)
    return (
      <g>
        <path
          d={`M${leftX - rx * 0.85} 1.5 Q${leftX} ${-ry * 0.85} ${leftX + rx * 0.85} 1.5`}
          fill="none"
          stroke={RIG_PALETTE.pupilDark}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d={`M${rightX - rx * 0.85} 1.5 Q${rightX} ${-ry * 0.85} ${rightX + rx * 0.85} 1.5`}
          fill="none"
          stroke={RIG_PALETTE.pupilDark}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (mood === "sleepy") {
    return (
      <g>
        <path
          d={`M${leftX - rx * 0.85} -1 Q${leftX} ${ry * 0.72} ${leftX + rx * 0.85} -1`}
          fill="none"
          stroke={RIG_PALETTE.pupilDark}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d={`M${rightX - rx * 0.85} -1 Q${rightX} ${ry * 0.72} ${rightX + rx * 0.85} -1`}
          fill="none"
          stroke={RIG_PALETTE.pupilDark}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (mood === "dizzy") {
    return (
      <g stroke={RIG_PALETTE.pupilDark} strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d={`M${leftX - 4} -4 L${leftX + 4} 4 M${leftX + 4} -4 L${leftX - 4} 4`} />
        <path d={`M${rightX - 4} -4 L${rightX + 4} 4 M${rightX + 4} -4 L${rightX - 4} 4`} />
      </g>
    );
  }

  const eyeScaleY = isBlinking ? 0.08 : mood === "wide" ? 1.14 : 1;
  const eyeScaleX = mood === "wide" ? 1.1 : 1;
  const pScale = mood === "wide" ? 0.82 : 1;

  const renderSingleEye = (cx, isRight) => {
    if (mood === "wink" && isRight) {
      return (
        <path
          d={`M${cx - rx * 0.85} 1 Q${cx} ${-ry * 0.68} ${cx + rx * 0.85} 1`}
          fill="none"
          stroke={RIG_PALETTE.pupilDark}
          strokeWidth="3"
          strokeLinecap="round"
        />
      );
    }

    return (
      <g transform={`translate(${cx}, 0)`}>
        <motion.g
          animate={{ scaleX: eyeScaleX, scaleY: eyeScaleY }}
          transition={{ duration: isBlinking ? 0.07 : 0.14, ease: "easeOut" }}
        >
          {/* Crisp Pill Eye White */}
          <rect
            x={-rx}
            y={-ry}
            width={eyeWidth}
            height={eyeHeight}
            rx={rx}
            fill={RIG_PALETTE.eyeWhite}
            stroke={RIG_PALETTE.eyeStroke}
            strokeWidth="0.9"
          />
          {/* Animated Pupil + Crisp Catchlight */}
          <motion.g
            animate={{ x: gaze.x, y: gaze.y, scale: pScale }}
            transition={SPRING_SNAPPY}
          >
            <circle cx={0} cy={0.8} r={pupilRadius} fill={RIG_PALETTE.pupilDark} />
            <circle
              cx={pupilRadius * 0.36}
              cy={-pupilRadius * 0.35}
              r={pupilRadius * 0.36}
              fill="#FFFFFF"
            />
          </motion.g>
          {/* Subtle upper eyelid accent when blinking */}
          {isBlinking && (
            <rect
              x={-rx - 0.5}
              y={-ry - 0.5}
              width={eyeWidth + 1}
              height={eyeHeight + 1}
              rx={rx}
              fill={eyelidColor}
            />
          )}
        </motion.g>
      </g>
    );
  };

  return (
    <g>
      {renderSingleEye(leftX, false)}
      {renderSingleEye(rightX, true)}
    </g>
  );
}

/**
 * Floating expressive eyebrows with smooth spring poses:
 * "neutral", "raised", "happy", "focused", "worried", "talking"
 */
export function ExpressiveBrows({
  spacing = 16,
  y = -11,
  width = 11,
  color = "#4B2E1E",
  thickness = 3.2,
  mood = "neutral",
  talkPulse = false,
}) {
  const half = spacing / 2;

  const poses = {
    neutral: { ly: 0, ry: 0, lRot: -4, rRot: 4 },
    happy: { ly: -2.2, ry: -2.2, lRot: -10, rRot: 10 },
    raised: { ly: -4.2, ry: -4.2, lRot: -12, rRot: 12 },
    focused: { ly: 1.0, ry: 1.0, lRot: 14, rRot: -14 },
    worried: { ly: -1.8, ry: -1.8, lRot: -18, rRot: 18 },
    talking: talkPulse
      ? { ly: -2.8, ry: -1.6, lRot: -9, rRot: 7 }
      : { ly: -0.6, ry: -0.6, lRot: -4, rRot: 4 },
  };

  const p = poses[mood] || poses.neutral;

  return (
    <g transform={`translate(0, ${y})`}>
      <g transform={`translate(${-half}, 0)`}>
        <motion.g
          animate={{ y: p.ly, rotate: p.lRot }}
          transition={SPRING_SNAPPY}
        >
          <path
            d={`M${-width / 2} 0 Q0 -2.4 ${width / 2} 0`}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
          />
        </motion.g>
      </g>
      <g transform={`translate(${half}, 0)`}>
        <motion.g
          animate={{ y: p.ry, rotate: p.rRot }}
          transition={SPRING_SNAPPY}
        >
          <path
            d={`M${-width / 2} 0 Q0 -2.4 ${width / 2} 0`}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
          />
        </motion.g>
      </g>
    </g>
  );
}

/**
 * Duolingo-style modular viseme mouth.
 * Supports lip-sync visemes ("rest", "ah", "oh", "ee", "mbp", "fv")
 * plus expressive emotion shapes ("smile", "bigSmile", "surprised", "sleepy", "determined").
 */
export function VisemeMouth({
  viseme = "smile",
  y = 12,
  scale = 1,
  inkColor = RIG_PALETTE.mouthDark,
}) {
  const renderShape = () => {
    switch (viseme) {
      case "ah":
        return (
          <g>
            <path
              d="M-8.5 -3.5 Q0 -5 8.5 -3.5 Q9 7 0 7.5 Q-9 7 -8.5 -3.5 Z"
              fill={inkColor}
            />
            {/* Upper teeth highlight */}
            <path
              d="M-5.8 -3.2 Q0 -4.2 5.8 -3.2 L5.2 -0.8 Q0 -1.2 -5.2 -0.8 Z"
              fill="#FFFFFF"
            />
            {/* Warm coral tongue */}
            <ellipse cx="0" cy="4.4" rx="4.4" ry="2.2" fill={RIG_PALETTE.tongueCoral} />
          </g>
        );
      case "oh":
        return (
          <g>
            <ellipse cx="0" cy="1.2" rx="4.8" ry="5.6" fill={inkColor} />
            <ellipse cx="0" cy="4.2" rx="2.6" ry="1.6" fill={RIG_PALETTE.tongueCoral} />
          </g>
        );
      case "ee":
        return (
          <g>
            <path
              d="M-9 -2.2 Q0 -3.4 9 -2.2 Q8.2 4.6 0 4.8 Q-8.2 4.6 -9 -2.2 Z"
              fill={inkColor}
            />
            <path
              d="M-6.8 -1.8 Q0 -2.6 6.8 -1.8 L6.2 0.8 Q0 1.2 -6.2 0.8 Z"
              fill="#FFFFFF"
            />
          </g>
        );
      case "mbp":
        return (
          <path
            d="M-6.5 0.5 Q0 2.6 6.5 0.5"
            fill="none"
            stroke={inkColor}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        );
      case "fv":
        return (
          <g>
            <path
              d="M-7.2 -1.4 Q0 -2 7.2 -1.4 Q6.4 3.2 0 3.4 Q-6.4 3.2 -7.2 -1.4 Z"
              fill={inkColor}
            />
            <rect x="-4.8" y="-1.5" width="9.6" height="2.2" rx="1" fill="#FFFFFF" />
          </g>
        );
      case "surprised":
        return (
          <g>
            <ellipse cx="0" cy="1.8" rx="5.5" ry="6.6" fill={inkColor} />
            <ellipse cx="0" cy="5.0" rx="3.0" ry="1.8" fill={RIG_PALETTE.tongueCoral} />
          </g>
        );
      case "bigSmile":
        return (
          <g>
            <path
              d="M-9.5 -2.2 Q0 -3.2 9.5 -2.2 Q9.2 6.8 0 7.4 Q-9.2 6.8 -9.5 -2.2 Z"
              fill={inkColor}
            />
            <path
              d="M-7 -1.9 Q0 -2.6 7 -1.9 L6.4 0.5 Q0 0.8 -6.4 0.5 Z"
              fill="#FFFFFF"
            />
            <ellipse cx="0" cy="4.8" rx="4.4" ry="2.1" fill={RIG_PALETTE.tongueCoral} />
          </g>
        );
      case "sleepy":
        return (
          <ellipse cx="0" cy="1.5" rx="3.4" ry="2.6" fill={inkColor} opacity="0.88" />
        );
      case "determined":
        return (
          <path
            d="M-5.5 1.2 Q0 -0.5 6.2 0.2"
            fill="none"
            stroke={inkColor}
            strokeWidth="2.7"
            strokeLinecap="round"
          />
        );
      case "rest":
      case "smile":
      default:
        return (
          <path
            d="M-7.5 -0.8 Q0 5.8 7.5 -0.8"
            fill="none"
            stroke={inkColor}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <g transform={`translate(0, ${y}) scale(${scale})`}>
      <motion.g
        key={viseme}
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.08, ease: "easeOut" }}
      >
        {renderShape()}
      </motion.g>
    </g>
  );
}

/**
 * Dynamic grounded contact shadow that scales inversely with vertical hop height
 * so characters feel weighted and physically present.
 */
export function GroundShadow({
  cx = 90,
  cy = 186,
  rx = 34,
  ry = 7,
  scale = 1,
  isDark = false,
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <motion.ellipse
        cx={0}
        cy={0}
        rx={rx}
        ry={ry}
        fill={isDark ? "rgba(0, 0, 0, 0.58)" : "rgba(15, 23, 42, 0.16)"}
        animate={{ scaleX: scale, scaleY: scale, opacity: 0.45 + 0.55 * scale }}
        transition={SPRING_BOUNCY}
      />
    </g>
  );
}

/**
 * Purely decorative animated speech bubble (zero sound, zero functional alerts).
 */
export function DecorativeSpeechBubble({
  text,
  visible = true,
  isDark = false,
  accent = "#8B5CF6",
  align = "center",
}) {
  if (!visible || !text) return null;

  return (
    <BubbleMotion
      $isDark={isDark}
      $accent={accent}
      $align={align}
      initial={{ opacity: 0, y: 8, scale: 0.86 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.9 }}
      transition={SPRING_BOUNCY}
      aria-hidden="true"
    >
      <span className="bubble-dot" />
      <span className="bubble-text">{text}</span>
      <span className="bubble-tail" />
    </BubbleMotion>
  );
}

const BubbleMotion = styled(motion.div)`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 230px;
  padding: 7px 12px;
  border-radius: 14px;
  font-family: "Poppins", sans-serif;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.3;
  text-align: left;
  pointer-events: none;
  user-select: none;
  background: ${({ $isDark }) => ($isDark ? "#18181F" : "#FFFFFF")};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  border: 1.5px solid ${({ $accent }) => `${$accent}66`};
  box-shadow: ${({ $isDark }) =>
    $isDark
      ? "0 10px 26px rgba(0, 0, 0, 0.55)"
      : "0 8px 22px rgba(15, 23, 42, 0.12)"};

  .bubble-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ $accent }) => $accent};
    flex-shrink: 0;
  }

  .bubble-tail {
    position: absolute;
    bottom: -6px;
    left: ${({ $align }) =>
      $align === "left" ? "24px" : $align === "right" ? "calc(100% - 30px)" : "50%"};
    transform: translateX(-50%) rotate(45deg);
    width: 10px;
    height: 10px;
    background: ${({ $isDark }) => ($isDark ? "#18181F" : "#FFFFFF")};
    border-right: 1.5px solid ${({ $accent }) => `${$accent}66`};
    border-bottom: 1.5px solid ${({ $accent }) => `${$accent}66`};
  }
`;
