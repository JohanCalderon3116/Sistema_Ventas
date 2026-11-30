import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../../context/ChristmasContext";
import { ElfCharacter } from "../../characters/ElfCharacter";
import { SoftCreateRobotCharacter } from "../../characters/SoftCreateRobotCharacter";
import { LivingGiftBox } from "../../characters/objects/LivingHolidayObjects";

/**
 * Full-Rigged Duolingo-grade empty-cart illustration exclusively for Terminal POS
 * when items?.length === 0:
 * Composes our authentic articulated Workshop Elf alongside a sleek 2-tone
 * festive cash register and bouncing gift box!
 */
export function PosChristmasEmptyState() {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive) return null;

  return (
    <EmptyStage aria-hidden="true" data-christmas-pos-empty="true">
      <SceneRow>
        {/* Full-Rigged Articulated Duolingo Workshop Elf */}
        <CharacterCol>
          <ElfCharacter
            state="carryGift"
            animate={shouldAnimate}
            isDark={isDark}
            size={128}
          />
        </CharacterCol>

        {/* Sleek 2-Tone Pixar/Duolingo Festive Cash Register + Animated Receipt */}
        <RegisterSvg
          viewBox="0 0 132 132"
          width="118"
          style={{ height: "auto", overflow: "visible", display: "block" }}
        >
          <ellipse
            cx="66"
            cy="120"
            rx="54"
            ry="6.5"
            fill={isDark ? "#000000" : "#94A3B8"}
            opacity={isDark ? "0.45" : "0.28"}
          />

          {/* Clean Counter Base */}
          <rect
            x="10"
            y="108"
            width="112"
            height="10"
            rx="5"
            fill={isDark ? "#18181B" : "#FFFFFF"}
            stroke={isDark ? "#3F3F46" : "#CBD5E1"}
            strokeWidth="1.5"
          />

          {/* Festive Red Cash Drawer with 2-Tone Gloss */}
          <g transform="translate(66, 108)">
            <rect
              x="-38"
              y="-22"
              width="76"
              height="22"
              rx="6"
              fill="#EF4444"
              stroke="#B91C1C"
              strokeWidth="1.4"
            />
            <rect
              x="-32"
              y="-18"
              width="64"
              height="5"
              rx="2.5"
              fill="#F87171"
              opacity="0.55"
            />
            <circle cx="0" cy="-9" r="3.8" fill="#FDE047" stroke="#B45309" strokeWidth="0.9" />

            {/* Slanted Metallic Keypad Chassis */}
            <path
              d="M-33 -22 L-25 -52 H25 L33 -22 Z"
              fill={isDark ? "#27272A" : "#334155"}
              stroke={isDark ? "#52525B" : "#1E293B"}
              strokeWidth="1.4"
            />
            {/* Glowing SoftCreate & Emerald Keypad Keys */}
            {[
              [-15, -40],
              [-5, -40],
              [5, -40],
              [15, -40],
              [-15, -30],
              [-5, -30],
              [5, -30],
              [15, -30],
            ].map(([bx, by], bi) => (
              <rect
                key={bi}
                x={bx - 3.6}
                y={by - 3}
                width="7.2"
                height="5.5"
                rx="1.6"
                fill={
                  bi === 7 ? "#10B981" : bi === 3 ? "#8B5CF6" : "#94A3B8"
                }
              />
            ))}

            {/* Elevated Display Screen (clear of receipt!) */}
            <rect x="3" y="-66" width="11" height="14" rx="2" fill="#64748B" />
            <rect
              x="-12"
              y="-90"
              width="48"
              height="27"
              rx="6.5"
              fill="#09090F"
              stroke="#FBBF24"
              strokeWidth="1.8"
            />
            <motion.text
              x="12"
              y="-72"
              textAnchor="middle"
              fontFamily="Poppins, sans-serif"
              fontSize="11"
              fontWeight="700"
              fill="#34D399"
              animate={
                shouldAnimate ? { opacity: [0.65, 1, 0.65] } : { opacity: 1 }
              }
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              $ 0.00
            </motion.text>

            {/* Holly & Berries Sprig on Screen Corner */}
            <g transform="translate(34, -88)">
              <ellipse
                cx="-4.5"
                cy="0"
                rx="5.5"
                ry="3"
                fill="#16A34A"
                transform="rotate(-24 -4.5 0)"
              />
              <ellipse
                cx="4.5"
                cy="0"
                rx="5.5"
                ry="3"
                fill="#22C55E"
                transform="rotate(24 4.5 0)"
              />
              <circle cx="0" cy="1.2" r="2.8" fill="#EF4444" />
            </g>

            {/* Floating Holiday Receipt Slip popping cleanly on left side */}
            <g transform="translate(-24, -52)">
              <motion.g
                animate={shouldAnimate ? { y: [0, -5, 0] } : {}}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <path
                  d="M-8 0 V-18 L-4 -14.5 L0 -18 L4 -14.5 L8 -18 V0 Z"
                  fill="#F8FAFC"
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
                <line
                  x1="-4"
                  y1="-10"
                  x2="4"
                  y2="-10"
                  stroke="#8B5CF6"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <line
                  x1="-4"
                  y1="-5"
                  x2="2.5"
                  y2="-5"
                  stroke="#94A3B8"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </motion.g>
            </g>
          </g>

          {/* Twinkling Sparkles above Register */}
          {shouldAnimate && (
            <motion.path
              d="M24 22 L26 27 L31 29 L26 31 L24 36 L22 31 L17 29 L22 27 Z"
              fill="#FDE047"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.75, 1.15, 0.75] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
          )}
        </RegisterSvg>
      </SceneRow>
    </EmptyStage>
  );
}

/**
 * Compact, cheerful SoftCreate Robot companion displayed cleanly in the free
 * space below active POS cart rows when items?.length > 0!
 * - Strictly pointer-events: none, margin-top: auto so it NEVER overlaps
 *   any product row, quantity control, edit icon, delete icon, or total!
 */
export function PosChristmasActiveAccent({ itemCount = 1 }) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive) return null;

  return (
    <ActiveStrip
      aria-hidden="true"
      data-christmas-pos-active="true"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <ActiveCard $isDark={isDark}>
        <RobotWrap>
          <SoftCreateRobotCharacter
            state="checkoutCheer"
            wearingHatAlways
            animate={shouldAnimate}
            isDark={isDark}
            size={64}
          />
        </RobotWrap>
        <ActiveCopy>
          <ActiveTitle $isDark={isDark}>
            ¡Venta navideña en curso!
          </ActiveTitle>
          <ActiveSub $isDark={isDark}>
            {itemCount === 1
              ? "1 producto listo para facturar"
              : `${itemCount} productos listos para facturar`}
          </ActiveSub>
        </ActiveCopy>
        <GiftWrap>
          <LivingGiftBox
            animate={shouldAnimate}
            isDark={isDark}
            size={40}
            boxColor="#8B5CF6"
            ribbonColor="#FDE047"
          />
        </GiftWrap>
      </ActiveCard>
    </ActiveStrip>
  );
}

const EmptyStage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;

const SceneRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 8px;
`;

const CharacterCol = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  margin-bottom: -4px;
`;

const RegisterSvg = styled.svg`
  flex-shrink: 0;
`;

const ActiveStrip = styled(motion.div)`
  margin-top: auto;
  padding: 12px 4px 4px;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
  user-select: none;
  flex-shrink: 0;

  @media print {
    display: none;
  }
`;

const ActiveCard = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 10px;
  border-radius: 14px;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(24, 24, 30, 0.72)" : "rgba(255, 255, 255, 0.85)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(139, 92, 246, 0.25)" : "rgba(139, 92, 246, 0.2)"};
  box-shadow: ${({ $isDark }) =>
    $isDark
      ? "0 6px 20px rgba(0, 0, 0, 0.28)"
      : "0 4px 14px rgba(15, 23, 42, 0.06)"};
`;

const RobotWrap = styled.div`
  flex-shrink: 0;
  margin: -10px 0 -8px;
`;

const GiftWrap = styled.div`
  flex-shrink: 0;
  margin-bottom: -2px;
`;

const ActiveCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  text-align: left;
`;

const ActiveTitle = styled.span`
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 700;
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
`;

const ActiveSub = styled.span`
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 500;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#71717A")};
`;
