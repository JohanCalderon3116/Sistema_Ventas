import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../context/ChristmasContext";
import { RIG_PALETTE } from "../characters/rig/motionPhysics";
import { SantaCharacter } from "../characters/SantaCharacter";
import { ElfCharacter } from "../characters/ElfCharacter";
import { PenguinCharacter } from "../characters/PenguinCharacter";
import { SnowmanCharacter } from "../characters/SnowmanCharacter";
import { LivingGiftBox } from "../characters/objects/LivingHolidayObjects";

export function ProfileRoleMiniVignette({ role }) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive || !role) return null;

  return (
    <MiniWrap
      $isDark={isDark}
      aria-hidden="true"
      data-christmas-role-mini={role}
    >
      {role === "superadmin" && (
        <svg
          viewBox="0 0 64 44"
          width="60"
          style={{ height: "auto", overflow: "visible" }}
        >
          <motion.g
            animate={
              shouldAnimate ? { y: [0, -1.5, 0], rotate: [-2, 2, -2] } : {}
            }
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect
              x="6"
              y="14"
              width="16"
              height="22"
              rx="3"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="1.2"
            />
            <line
              x1="9"
              y1="20"
              x2="19"
              y2="20"
              stroke="#D97706"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="9"
              y1="25"
              x2="17"
              y2="25"
              stroke="#D97706"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="9"
              y1="30"
              x2="18"
              y2="30"
              stroke="#16A34A"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </motion.g>

          <g transform="translate(31, 25)">
            <motion.g
              animate={shouldAnimate ? { y: [0, -2, 0] } : {}}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <circle cx="0" cy="-2" r="9" fill={RIG_PALETTE.skinLight} />
              <path
                d="M-9 0 C-9 8, 9 8, 9 0 Z"
                fill="#FFFFFF"
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.7"
              />
              <circle cx="-3" cy="-4" r="1.4" fill={RIG_PALETTE.pupilDark} />
              <circle cx="3" cy="-4" r="1.4" fill={RIG_PALETTE.pupilDark} />
              <circle cx="0" cy="-1.5" r="1.8" fill={RIG_PALETTE.nosePink} />

              <path
                d="M-9 -8 C-7 -18, 7 -18, 9 -8 Z"
                fill={RIG_PALETTE.santaRed}
              />
              <rect
                x="-10"
                y="-10"
                width="20"
                height="4"
                rx="2"
                fill="#FFFFFF"
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.6"
              />
              <circle
                cx="10"
                cy="-12"
                r="2.6"
                fill="#FFFFFF"
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.6"
              />
              <rect
                x="-9"
                y="6"
                width="18"
                height="10"
                rx="5"
                fill={RIG_PALETTE.santaRed}
              />
              <rect
                x="-9"
                y="10"
                width="18"
                height="3"
                fill={RIG_PALETTE.navyDeep}
              />
              <rect
                x="-2.5"
                y="9.5"
                width="5"
                height="4"
                rx="1"
                fill={RIG_PALETTE.gold}
              />
            </motion.g>
          </g>

          <g transform="translate(52, 29)">
            <motion.g
              animate={shouldAnimate ? { x: [0, -2.5, 0] } : {}}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-8"
                y="-2"
                width="11"
                height="11"
                rx="2.5"
                fill="#8B5CF6"
              />
              <rect x="-3.5" y="-2" width="2.2" height="11" fill="#FDE047" />
              <rect x="-8" y="2.5" width="11" height="2.2" fill="#FDE047" />
              <circle cx="2" cy="-7" r="5.5" fill={RIG_PALETTE.skinLight} />
              <path d="M-3 -10 L3 -19 L8 -10 Z" fill={RIG_PALETTE.elfGreen} />
              <circle cx="3" cy="-19" r="2" fill={RIG_PALETTE.gold} />
            </motion.g>
          </g>
        </svg>
      )}

      {role === "empleado" && (
        <svg
          viewBox="0 0 64 44"
          width="60"
          style={{ height: "auto", overflow: "visible" }}
        >
          <rect
            x="4"
            y="34"
            width="56"
            height="5"
            rx="2.5"
            fill={RIG_PALETTE.woodBrown}
          />

          <g transform="translate(18, 22)">
            <motion.g
              animate={
                shouldAnimate ? { y: [0, -2.5, 0], rotate: [-3, 3, -3] } : {}
              }
              transition={{
                duration: 1.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-7"
                y="2"
                width="14"
                height="10"
                rx="4"
                fill={RIG_PALETTE.elfGreen}
              />
              <circle cx="0" cy="-4" r="7" fill={RIG_PALETTE.skinLight} />
              <circle cx="-2.4" cy="-5" r="1.2" fill={RIG_PALETTE.pupilDark} />
              <circle cx="2.4" cy="-5" r="1.2" fill={RIG_PALETTE.pupilDark} />
              <path d="M-7 -9 L1 -20 L8 -9 Z" fill={RIG_PALETTE.elfGreen} />
              <rect
                x="-8"
                y="-10"
                width="16"
                height="3"
                rx="1.5"
                fill={RIG_PALETTE.santaRed}
              />
              <circle cx="1" cy="-20" r="2.2" fill={RIG_PALETTE.gold} />
            </motion.g>
          </g>

          <g transform="translate(34, 26)">
            <motion.g
              animate={
                shouldAnimate ? { y: [0, -3.5, 0], rotate: [-4, 4, -4] } : {}
              }
              transition={{
                duration: 1.6,
                delay: 0.25,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-7"
                y="-5"
                width="14"
                height="13"
                rx="2.5"
                fill="#EF4444"
              />
              <rect x="-1.5" y="-5" width="3" height="13" fill="#FDE047" />
              <rect x="-7" y="0.5" width="14" height="2.6" fill="#FDE047" />
              <circle cx="0" cy="-6" r="2.4" fill="#FDE047" />
            </motion.g>
          </g>

          <g transform="translate(50, 22)">
            <motion.g
              animate={
                shouldAnimate ? { y: [-2, 0.5, -2], rotate: [3, -3, 3] } : {}
              }
              transition={{
                duration: 1.4,
                delay: 0.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-6.5"
                y="2"
                width="13"
                height="10"
                rx="4"
                fill="#15803D"
              />
              <circle cx="0" cy="-4" r="6.5" fill={RIG_PALETTE.skinWarm} />
              <circle cx="-2.2" cy="-5" r="1.1" fill={RIG_PALETTE.pupilDark} />
              <circle cx="2.2" cy="-5" r="1.1" fill={RIG_PALETTE.pupilDark} />
              <path d="M-7 -9 L-1 -19 L7 -9 Z" fill="#16A34A" />
              <circle cx="-1" cy="-19" r="2" fill={RIG_PALETTE.gold} />
            </motion.g>
          </g>
        </svg>
      )}

      {role === "invitado" && (
        <svg
          viewBox="0 0 64 44"
          width="60"
          style={{ height: "auto", overflow: "visible" }}
        >
          <ellipse
            cx="32"
            cy="39"
            rx="28"
            ry="4"
            fill={isDark ? "#38BDF8" : "#BAE6FD"}
            opacity="0.45"
          />

          <g transform="translate(20, 26)">
            <motion.g
              animate={
                shouldAnimate ? { x: [-4, 4, -4], rotate: [-7, 9, -7] } : {}
              }
              transition={{
                duration: 1.9,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <ellipse
                cx="0"
                cy="0"
                rx="9.5"
                ry="11"
                fill={RIG_PALETTE.navyDeep}
                stroke={isDark ? "#475569" : "none"}
                strokeWidth="0.8"
              />
              <ellipse cx="0" cy="2" rx="6.5" ry="8" fill="#FFFFFF" />
              <circle
                cx="-2.6"
                cy="-3.5"
                r="1.3"
                fill={RIG_PALETTE.pupilDark}
              />
              <circle cx="2.6" cy="-3.5" r="1.3" fill={RIG_PALETTE.pupilDark} />
              <path
                d="M-2.2 -1 L2.2 -1 L0 1.8 Z"
                fill={RIG_PALETTE.carrotOrange}
              />
              <rect
                x="-8"
                y="1"
                width="16"
                height="3.2"
                rx="1.6"
                fill="#38BDF8"
              />
              <path d="M-7 -9 C-5 -16, 5 -16, 7 -9 Z" fill="#8B5CF6" />
              <circle cx="0" cy="-15.5" r="2.2" fill="#FFFFFF" />
            </motion.g>
          </g>

          <g transform="translate(46, 26)">
            <motion.g
              animate={shouldAnimate ? { y: [0, -2, 0] } : {}}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <circle
                cx="0"
                cy="5"
                r="8"
                fill="#FFFFFF"
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.9"
              />
              <circle
                cx="0"
                cy="-5"
                r="6"
                fill="#FFFFFF"
                stroke={RIG_PALETTE.snowStroke}
                strokeWidth="0.9"
              />
              <rect
                x="-7"
                y="-1"
                width="14"
                height="3"
                rx="1.5"
                fill={RIG_PALETTE.santaRed}
              />
              <circle cx="-2" cy="-6" r="1.1" fill={RIG_PALETTE.pupilDark} />
              <circle cx="2" cy="-6" r="1.1" fill={RIG_PALETTE.pupilDark} />
              <path
                d="M0 -4.5 L5.5 -4 L0 -3 Z"
                fill={RIG_PALETTE.carrotOrange}
              />
              <rect
                x="-5"
                y="-15"
                width="10"
                height="5.5"
                rx="1.5"
                fill={RIG_PALETTE.navyDeep}
              />
              <rect
                x="-7"
                y="-10.5"
                width="14"
                height="2"
                rx="1"
                fill={RIG_PALETTE.navyDeep}
              />
              <motion.line
                x1="6"
                y1="2"
                x2="13"
                y2="-4"
                stroke={RIG_PALETTE.woodBrown}
                strokeWidth="1.8"
                strokeLinecap="round"
                animate={shouldAnimate ? { rotate: [0, -18, 0] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
            </motion.g>
          </g>
        </svg>
      )}
    </MiniWrap>
  );
}

export function ProfilePanelRoleStage({ role }) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive || !role) return null;

  return (
    <PanelStage
      $isDark={isDark}
      aria-hidden="true"
      data-christmas-panel-role={role}
    >
      {role === "superadmin" && (
        <StageRow>
          <SantaCharacter
            state="wave"
            animate={shouldAnimate}
            isDark={isDark}
            size={76}
            showSpeechBubble={false}
          />
          <ElfCharacter
            state="carryGift"
            animate={shouldAnimate}
            isDark={isDark}
            size={68}
          />
        </StageRow>
      )}

      {role === "empleado" && (
        <StageRow>
          <ElfCharacter
            state="repairLights"
            animate={shouldAnimate}
            isDark={isDark}
            size={72}
          />
          <LivingGiftBox
            animate={shouldAnimate}
            isDark={isDark}
            size={54}
            boxColor="#8B5CF6"
            ribbonColor="#FDE047"
          />
          <ElfCharacter
            state="carryGift"
            animate={shouldAnimate}
            isDark={isDark}
            size={68}
          />
        </StageRow>
      )}

      {role === "invitado" && (
        <StageRow>
          <PenguinCharacter
            state="skate"
            animate={shouldAnimate}
            isDark={isDark}
            size={74}
          />
          <SnowmanCharacter
            state="wave"
            animate={shouldAnimate}
            isDark={isDark}
            size={74}
          />
        </StageRow>
      )}
    </PanelStage>
  );
}

const MiniWrap = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 62px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 10px;
  pointer-events: none;
  user-select: none;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.035)" : "rgba(17, 17, 17, 0.03)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(17, 17, 17, 0.06)"};

  @media (max-width: 380px) {
    display: none;
  }
`;

const PanelStage = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 6px 10px 4px;
  border-radius: 12px;
  pointer-events: none;
  user-select: none;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(17, 17, 17, 0.03)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(17, 17, 17, 0.07)"};
`;

const StageRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 8px;
`;
