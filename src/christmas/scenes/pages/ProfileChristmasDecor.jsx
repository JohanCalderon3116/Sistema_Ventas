import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../../context/ChristmasContext";
import {
  DuolingoEyes,
  VisemeMouth,
} from "../../characters/rig/CharacterPrimitives";
import { RIG_PALETTE } from "../../characters/rig/motionPhysics";
import { useNaturalBlink } from "../../characters/rig/useCharacterRig";

export function ProfileAvatarHolidayFrame() {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive) return null;

  return (
    <AvatarFrameOverlay aria-hidden="true" data-christmas-profile-frame="true">
      <svg
        viewBox="0 0 116 116"
        width="112"
        height="112"
        style={{ overflow: "visible", display: "block" }}
      >
        <path
          d="M 74 12 H 26 Q 12 12 12 26 V 90 Q 12 104 26 104 H 90 Q 104 104 104 90 V 46"
          fill="none"
          stroke={isDark ? "#22C55E" : "#16A34A"}
          strokeWidth="2.2"
          strokeDasharray="6 4"
          strokeLinecap="round"
          opacity="0.72"
        />

        <g transform="translate(17, 17) rotate(-42)">
          <ellipse cx="-6.5" cy="0" rx="7" ry="3.2" fill="#16A34A" />
          <ellipse cx="6.5" cy="0" rx="7" ry="3.2" fill="#22C55E" />
          <circle cx="0" cy="2" r="2.7" fill="#EF4444" />
          <circle cx="-3.4" cy="-1.4" r="2.1" fill="#EF4444" />
        </g>

        <g transform="translate(99, 99) rotate(138)">
          <ellipse cx="-6" cy="0" rx="6.5" ry="3" fill="#16A34A" />
          <ellipse cx="6" cy="0" rx="6.5" ry="3" fill="#22C55E" />
          <circle cx="0" cy="1.8" r="2.5" fill="#EF4444" />
        </g>

        {[
          { x: 12, y: 60, d: 0 },
          { x: 58, y: 104, d: 0.7 },
          { x: 104, y: 66, d: 1.4 },
        ].map((s, i) => (
          <motion.circle
            key={i}
            cx={s.x}
            cy={s.y}
            r="2.4"
            fill="#FDE047"
            animate={
              shouldAnimate
                ? { opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }
                : { opacity: 0.85 }
            }
            transition={{
              duration: 2.4,
              delay: s.d,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </svg>
    </AvatarFrameOverlay>
  );
}

export function ProfilePeekingCharacter() {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();
  const isBlinking = useNaturalBlink(shouldAnimate, 27);

  if (!isChristmasActive) return null;

  return (
    <PeekerWrap aria-hidden="true" data-christmas-profile-peeker="true">
      <motion.div
        animate={shouldAnimate ? { y: [0, -3.5, 0], rotate: [-2, 3, -2] } : {}}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg
          viewBox="0 0 86 62"
          width="76"
          style={{ height: "auto", overflow: "visible", display: "block" }}
        >
          <path
            d="M18 32 C22 10 40 4 56 14 L68 5 C63 18 60 25 62 32 Z"
            fill="#16A34A"
          />
          <circle cx="68" cy="6" r="4.2" fill="#FBBF24" />
          <path
            d="M16 30 H64 L60 36 L52 32 L42 36 L32 32 L24 36 L16 30 Z"
            fill="#EF4444"
          />
          <path
            d="M20 38 Q9 32 9 40 Q13 46 21 44 Z"
            fill={RIG_PALETTE.skinLightShade}
          />
          <path
            d="M62 38 Q73 32 73 40 Q69 46 61 44 Z"
            fill={RIG_PALETTE.skinLight}
          />
          <rect
            x="20"
            y="28"
            width="42"
            height="32"
            rx="16"
            fill={RIG_PALETTE.skinLight}
          />
          <g transform="translate(41, 41) scale(0.68)">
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
            cx="27"
            cy="47"
            rx="3.4"
            ry="2"
            fill="#FDA4AF"
            opacity="0.65"
          />
          <ellipse
            cx="55"
            cy="47"
            rx="3.4"
            ry="2"
            fill="#FDA4AF"
            opacity="0.65"
          />
          <g transform="translate(41, 49) scale(0.58)">
            <VisemeMouth viseme="bigSmile" y={0} />
          </g>
          <circle
            cx="22"
            cy="58"
            r="5.5"
            fill={RIG_PALETTE.skinLight}
            stroke={isDark ? "#27272A" : "#E2E8F0"}
            strokeWidth="1.2"
          />
          <circle
            cx="60"
            cy="58"
            r="5.5"
            fill={RIG_PALETTE.skinLight}
            stroke={isDark ? "#27272A" : "#E2E8F0"}
            strokeWidth="1.2"
          />
        </svg>
      </motion.div>
    </PeekerWrap>
  );
}

const AvatarFrameOverlay = styled.div`
  position: absolute;
  top: 40px;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  user-select: none;
  z-index: 3;

  @media print {
    display: none;
  }
`;

const PeekerWrap = styled.div`
  position: absolute;
  top: -48px;
  right: 22px;
  pointer-events: none;
  user-select: none;
  z-index: 4;

  @media (max-width: 480px) {
    right: 12px;
    transform: scale(0.84);
    transform-origin: bottom right;
  }

  @media print {
    display: none;
  }
`;
