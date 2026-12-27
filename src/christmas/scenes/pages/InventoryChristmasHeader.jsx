import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../../context/ChristmasContext";
import {
  DuolingoEyes,
  ExpressiveBrows,
  VisemeMouth,
} from "../../characters/rig/CharacterPrimitives";
import { RIG_PALETTE } from "../../characters/rig/motionPhysics";
import { useNaturalBlink } from "../../characters/rig/useCharacterRig";

export function InventoryWarehouseAccent() {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();
  const isBlinking = useNaturalBlink(shouldAnimate, 21);

  if (!isChristmasActive) return null;

  return (
    <HeaderStage aria-hidden="true" data-christmas-inventory-header="true">
      <svg
        viewBox="0 0 264 68"
        width="220"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <ellipse
          cx="130"
          cy="63"
          rx="112"
          ry="4"
          fill={isDark ? "#000000" : "#94A3B8"}
          opacity={isDark ? "0.42" : "0.22"}
        />

        <g transform="translate(30, 60)">
          <rect
            x="-24"
            y="-50"
            width="48"
            height="50"
            rx="5.5"
            fill={isDark ? "#18181B" : "#F8FAFC"}
            stroke={isDark ? "#52525B" : "#94A3B8"}
            strokeWidth="1.6"
          />
          <line
            x1="-22"
            y1="-26"
            x2="22"
            y2="-26"
            stroke={isDark ? "#52525B" : "#94A3B8"}
            strokeWidth="2.2"
          />

          {[-14, 0, 14].map((lx, i) => (
            <motion.circle
              key={i}
              cx={lx}
              cy="-49"
              r="2.2"
              fill={i === 1 ? "#FDE047" : i === 0 ? "#FB7185" : "#34D399"}
              animate={
                shouldAnimate ? { opacity: [0.35, 1, 0.35] } : { opacity: 0.9 }
              }
              transition={{ duration: 2.2, delay: i * 0.45, repeat: Infinity }}
            />
          ))}

          <rect
            x="-18"
            y="-44"
            width="16"
            height="16"
            rx="2.5"
            fill="#8B5CF6"
            stroke="#6D28D9"
            strokeWidth="0.9"
          />
          <rect x="-11.5" y="-44" width="3" height="16" fill="#FDE047" />
          <rect
            x="2"
            y="-41"
            width="16"
            height="13"
            rx="2.5"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="0.9"
          />
          <rect x="8.5" y="-41" width="3" height="13" fill="#FFFFFF" />
          <rect
            x="-18"
            y="-21"
            width="19"
            height="18"
            rx="2.5"
            fill="#10B981"
            stroke="#047857"
            strokeWidth="0.9"
          />
          <rect x="-10" y="-21" width="3.5" height="18" fill="#FDE047" />
          <rect
            x="4"
            y="-19"
            width="14"
            height="16"
            rx="2.5"
            fill="#EF4444"
            stroke="#B91C1C"
            strokeWidth="0.9"
          />
          <rect x="9.5" y="-19" width="3" height="16" fill="#FFFFFF" />
        </g>

        <motion.g
          animate={shouldAnimate ? { x: [0, 42, 0] } : {}}
          transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform="translate(102, 60)">
            <motion.g
              animate={
                shouldAnimate
                  ? { y: [0, -2.5, 0], rotate: [-1.5, 2.5, -1.5] }
                  : {}
              }
              transition={{
                duration: 1.1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <g transform="translate(-5, -13)">
                <motion.g
                  animate={shouldAnimate ? { rotate: [16, -16, 16] } : {}}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <rect
                    x="-3"
                    y="0"
                    width="6"
                    height="9"
                    rx="2.5"
                    fill="#F8FAFC"
                  />
                  <rect x="-3" y="3" width="6" height="2.4" fill="#EF4444" />
                  <path
                    d="M-4 8 H5 Q7 8 7 12 H-6 Q-8 12 -7 9 Z"
                    fill="#15803D"
                  />
                </motion.g>
              </g>
              <g transform="translate(5, -13)">
                <motion.g
                  animate={shouldAnimate ? { rotate: [-16, 16, -16] } : {}}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <rect
                    x="-3"
                    y="0"
                    width="6"
                    height="9"
                    rx="2.5"
                    fill="#F8FAFC"
                  />
                  <rect x="-3" y="3" width="6" height="2.4" fill="#EF4444" />
                  <path
                    d="M-3 8 H6 Q8 8 9 11 Q8 13 5 13 H-4 Z"
                    fill="#15803D"
                  />
                  <circle cx="9" cy="10" r="1.4" fill="#FBBF24" />
                </motion.g>
              </g>

              <path
                d="M-11 -34 H11 L14 -12 L7 -15 L0 -12 L-7 -15 L-14 -12 Z"
                fill="#16A34A"
                stroke="#15803D"
                strokeWidth="0.9"
              />
              <path
                d="M-10 -34 L-4 -27 L0 -31 L4 -27 L10 -34 Z"
                fill="#EF4444"
              />
              <rect
                x="-12"
                y="-23"
                width="24"
                height="4.5"
                rx="2"
                fill="#78350F"
              />
              <rect
                x="-4"
                y="-24"
                width="8"
                height="6.5"
                rx="1.6"
                fill="#FBBF24"
              />

              <g transform="translate(0, -44)">
                <path
                  d="M-11 -2 Q-19 -6 -19 -1 Q-16 4 -11 2 Z"
                  fill={RIG_PALETTE.skinLightShade}
                />
                <path
                  d="M11 -2 Q19 -6 19 -1 Q16 4 11 2 Z"
                  fill={RIG_PALETTE.skinLight}
                />
                <rect
                  x="-12"
                  y="-14"
                  width="24"
                  height="21"
                  rx="9.5"
                  fill={RIG_PALETTE.skinLight}
                />
                <g transform="translate(1.5, -4.5) scale(0.42)">
                  <DuolingoEyes
                    spacing={17}
                    eyeWidth={11}
                    eyeHeight={14.5}
                    pupilRadius={4.0}
                    isBlinking={isBlinking}
                    gaze={{ x: 2.2, y: 0.4 }}
                    mood="happy"
                    eyelidColor={RIG_PALETTE.skinLight}
                  />
                </g>
                <ellipse
                  cx="-6.5"
                  cy="0"
                  rx="2.4"
                  ry="1.4"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.65"
                />
                <ellipse
                  cx="7.5"
                  cy="0"
                  rx="2.4"
                  ry="1.4"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.65"
                />
                <g transform="translate(1, 2.5) scale(0.4)">
                  <VisemeMouth viseme="bigSmile" y={0} />
                </g>

                <g transform="translate(0, -12)">
                  <motion.g
                    animate={shouldAnimate ? { rotate: [-6, 8, -6] } : {}}
                    transition={{
                      duration: 1.1,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <path
                      d="M-12 2 C-10 -12 2 -17 12 -9 L19 -13 C16 -6 13 -2 12 2 Z"
                      fill="#16A34A"
                    />
                    <circle
                      cx="19.5"
                      cy="-13"
                      r="3"
                      fill="#FBBF24"
                      stroke="#B45309"
                      strokeWidth="0.7"
                    />
                  </motion.g>
                  <path
                    d="M-13 0 H13 L11 4.5 L5 1.5 L0 4.5 L-5 1.5 L-11 4.5 Z"
                    fill="#EF4444"
                  />
                </g>
              </g>

              <path
                d="M8 -28 L25 -26"
                stroke="#15803D"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle
                cx="26"
                cy="-26"
                r="3.8"
                fill={RIG_PALETTE.skinLight}
                stroke={RIG_PALETTE.skinLightShade}
                strokeWidth="0.8"
              />
            </motion.g>
          </g>

          <g transform="translate(154, 60)">
            <path
              d="M-28 -30 H-21 V-10 H28"
              fill="none"
              stroke={isDark ? "#94A3B8" : "#475569"}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="-21"
              y="-12"
              width="50"
              height="4.5"
              rx="2"
              fill="#B45309"
            />

            <motion.g
              animate={shouldAnimate ? { y: [0, -1.5, 0] } : {}}
              transition={{
                duration: 1.1,
                delay: 0.15,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-18"
                y="-31"
                width="21"
                height="19"
                rx="3.5"
                fill="#EF4444"
                stroke="#991B1B"
                strokeWidth="1"
              />
              <rect x="-9.5" y="-31" width="4" height="19" fill="#FDE047" />
              <rect x="-18" y="-23" width="21" height="3.8" fill="#FDE047" />

              <rect
                x="5"
                y="-28"
                width="20"
                height="16"
                rx="3.5"
                fill="#8B5CF6"
                stroke="#6D28D9"
                strokeWidth="1"
              />
              <rect x="13" y="-28" width="4" height="16" fill="#FFFFFF" />
              <rect x="5" y="-21.5" width="20" height="3.5" fill="#FFFFFF" />

              <rect
                x="-8"
                y="-46"
                width="20"
                height="15"
                rx="3.5"
                fill="#10B981"
                stroke="#047857"
                strokeWidth="1"
              />
              <rect x="0" y="-46" width="4" height="15" fill="#FBBF24" />
              <path
                d="M2 -46 C-4 -53 -9 -48 -3 -45 Z M2 -46 C8 -53 13 -48 7 -45 Z"
                fill="#FBBF24"
              />
            </motion.g>

            {[-14, 18].map((wx, wi) => (
              <g key={wi} transform={`translate(${wx}, -5)`}>
                <motion.g
                  animate={shouldAnimate ? { rotate: 360 } : {}}
                  transition={{
                    duration: 2.0,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="6.5"
                    fill="#1E293B"
                    stroke="#64748B"
                    strokeWidth="1.2"
                  />
                  <circle cx="0" cy="0" r="3.6" fill="#FBBF24" />
                  <line
                    x1="-3.2"
                    y1="0"
                    x2="3.2"
                    y2="0"
                    stroke="#78350F"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="0"
                    y1="-3.2"
                    x2="0"
                    y2="3.2"
                    stroke="#78350F"
                    strokeWidth="1.2"
                  />
                </motion.g>
              </g>
            ))}
          </g>
        </motion.g>
      </svg>
      <WarehousePill $isDark={isDark}>Almacén Navideño</WarehousePill>
    </HeaderStage>
  );
}

export function InventoryEmptyWarehouse() {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();
  const isBlinking = useNaturalBlink(shouldAnimate, 22);
  if (!isChristmasActive) return null;

  return (
    <EmptyWarehouseWrap
      aria-hidden="true"
      data-christmas-inventory-empty="true"
    >
      <svg
        viewBox="0 0 260 132"
        width="236"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <ellipse
          cx="130"
          cy="118"
          rx="96"
          ry="7"
          fill={isDark ? "#000000" : "#94A3B8"}
          opacity={isDark ? "0.45" : "0.24"}
        />

        <motion.g
          animate={shouldAnimate ? { x: [-10, 14, -10] } : {}}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <g transform="translate(96, 114)">
            <motion.g
              animate={shouldAnimate ? { y: [0, -3, 0] } : {}}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-12"
                y="-38"
                width="24"
                height="27"
                rx="9"
                fill="#16A34A"
                stroke="#15803D"
                strokeWidth="1"
              />
              <path
                d="M-11 -38 L-4 -30 L0 -34 L4 -30 L11 -38 Z"
                fill="#EF4444"
              />
              <rect x="-12" y="-24" width="24" height="5" fill="#78350F" />
              <rect
                x="-4"
                y="-25"
                width="8"
                height="7"
                rx="1.6"
                fill="#FBBF24"
              />
              <rect
                x="-9"
                y="-11"
                width="7"
                height="11"
                rx="3"
                fill="#EF4444"
              />
              <rect x="2" y="-11" width="7" height="11" rx="3" fill="#EF4444" />

              <g transform="translate(0, -50)">
                <path
                  d="M-12 -2 Q-21 -7 -21 -1 Q-17 4 -12 2 Z"
                  fill={RIG_PALETTE.skinLightShade}
                />
                <path
                  d="M12 -2 Q21 -7 21 -1 Q17 4 12 2 Z"
                  fill={RIG_PALETTE.skinLight}
                />
                <rect
                  x="-14"
                  y="-16"
                  width="28"
                  height="24"
                  rx="11"
                  fill={RIG_PALETTE.skinLight}
                />
                <g transform="translate(1.5, -5) scale(0.5)">
                  <DuolingoEyes
                    spacing={17}
                    eyeWidth={11}
                    eyeHeight={14.5}
                    pupilRadius={4.0}
                    isBlinking={isBlinking}
                    gaze={{ x: 2, y: 0 }}
                    mood="happy"
                    eyelidColor={RIG_PALETTE.skinLight}
                  />
                  <ExpressiveBrows
                    spacing={17}
                    y={-11}
                    width={9}
                    color="#78350F"
                    thickness={2.6}
                    mood="happy"
                  />
                </g>
                <ellipse
                  cx="-8"
                  cy="0"
                  rx="2.8"
                  ry="1.7"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.65"
                />
                <ellipse
                  cx="8"
                  cy="0"
                  rx="2.8"
                  ry="1.7"
                  fill={RIG_PALETTE.cheekBlush}
                  opacity="0.65"
                />
                <g transform="translate(1, 3) scale(0.48)">
                  <VisemeMouth viseme="bigSmile" y={0} />
                </g>
                <path
                  d="M-14 -12 C-11 -28 3 -33 14 -24 L22 -28 C18 -20 15 -16 14 -12 Z"
                  fill="#16A34A"
                />
                <circle cx="22.5" cy="-28" r="3.4" fill="#FBBF24" />
                <path
                  d="M-15 -14 H15 L12 -9 L6 -12 L0 -9 L-6 -12 L-12 -9 Z"
                  fill="#EF4444"
                />
              </g>
              <line
                x1="10"
                y1="-30"
                x2="28"
                y2="-28"
                stroke="#15803D"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="29" cy="-28" r="4.2" fill={RIG_PALETTE.skinLight} />
            </motion.g>
          </g>

          <g transform="translate(154, 114)">
            <path
              d="M-30 -32 H-22 V-11 H32"
              fill="none"
              stroke={isDark ? "#94A3B8" : "#475569"}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="-22"
              y="-13"
              width="54"
              height="5"
              rx="2.2"
              fill="#B45309"
            />
            <rect
              x="-18"
              y="-34"
              width="23"
              height="21"
              rx="4"
              fill="#8B5CF6"
              stroke="#6D28D9"
              strokeWidth="1.1"
            />
            <rect x="-8.5" y="-34" width="4.2" height="21" fill="#FDE047" />
            <rect
              x="7"
              y="-31"
              width="22"
              height="18"
              rx="4"
              fill="#EF4444"
              stroke="#B91C1C"
              strokeWidth="1.1"
            />
            <rect x="16" y="-31" width="4" height="18" fill="#FFFFFF" />
            <rect
              x="-6"
              y="-51"
              width="23"
              height="17"
              rx="4"
              fill="#F59E0B"
              stroke="#B45309"
              strokeWidth="1.1"
            />
            <rect x="3.5" y="-51" width="4" height="17" fill="#EF4444" />
            {[-14, 20].map((wx, wi) => (
              <g key={wi} transform={`translate(${wx}, -5)`}>
                <motion.g
                  animate={shouldAnimate ? { rotate: 360 } : {}}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="7"
                    fill="#1E293B"
                    stroke="#64748B"
                    strokeWidth="1.3"
                  />
                  <circle cx="0" cy="0" r="4" fill="#FBBF24" />
                  <line
                    x1="-3.5"
                    y1="0"
                    x2="3.5"
                    y2="0"
                    stroke="#78350F"
                    strokeWidth="1.2"
                  />
                </motion.g>
              </g>
            ))}
          </g>
        </motion.g>
      </svg>
      <EmptyText $isDark={isDark}>
        Almacén navideño listo — registra tu primer movimiento de inventario
      </EmptyText>
    </EmptyWarehouseWrap>
  );
}

const HeaderStage = styled.div`
  position: absolute;
  left: 16px;
  top: 13px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  pointer-events: none;
  user-select: none;
  z-index: 2;

  @media (max-width: 860px) {
    display: none;
  }

  @media print {
    display: none;
  }
`;

const WarehousePill = styled.span`
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(17, 17, 17, 0.04)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(17, 17, 17, 0.08)"};
`;

const EmptyWarehouseWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 20px 16px;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;

const EmptyText = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
`;
