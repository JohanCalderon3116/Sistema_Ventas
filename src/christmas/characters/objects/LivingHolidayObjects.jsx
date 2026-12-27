import styled from "styled-components";
import { motion } from "framer-motion";
import { RIG_PALETTE, SPRING_BOUNCY } from "../rig/motionPhysics";
import { useBeatSequence } from "../rig/useCharacterRig";

export function LivingChristmasTree({
  animate = true,
  size = 128,
  isDark = false,
}) {
  const lights = [
    { cx: 60, cy: 52, color: "#EF4444", d: 0 },
    { cx: 48, cy: 76, color: "#FBBF24", d: 0.25 },
    { cx: 72, cy: 78, color: "#A78BFA", d: 0.5 },
    { cx: 40, cy: 106, color: "#38BDF8", d: 0.75 },
    { cx: 60, cy: 102, color: "#EF4444", d: 1.0 },
    { cx: 80, cy: 108, color: "#FDE047", d: 1.25 },
  ];

  return (
    <ObjWrap
      style={{ width: size }}
      aria-hidden="true"
      data-object="christmas-tree"
    >
      <svg
        viewBox="0 0 120 145"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <ellipse
          cx="60"
          cy="136"
          rx="32"
          ry="6"
          fill={isDark ? "rgba(0,0,0,0.5)" : "rgba(15,23,42,0.14)"}
        />

        <rect
          x="51"
          y="114"
          width="18"
          height="22"
          rx="4"
          fill={RIG_PALETTE.woodBrown}
        />

        <g transform="translate(60, 118)">
          <motion.g
            animate={animate ? { rotate: [-1.4, 1.4, -1.4] } : {}}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <path
              d="M0 -42 L42 2 Q45 8 36 8 H-36 Q-45 8 -42 2 Z"
              fill="#15803D"
            />
            <path
              d="M0 -42 L14 8 H-36 Q-45 8 -42 2 Z"
              fill="#166534"
              opacity="0.32"
            />
          </motion.g>
        </g>

        <g transform="translate(60, 90)">
          <motion.g
            animate={animate ? { rotate: [-2.1, 2.1, -2.1] } : {}}
            transition={{
              duration: 3.4,
              delay: 0.25,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <path
              d="M0 -36 L34 2 Q37 8 28 8 H-28 Q-37 8 -34 2 Z"
              fill="#16A34A"
            />
          </motion.g>
        </g>

        <g transform="translate(60, 62)">
          <motion.g
            animate={animate ? { rotate: [-2.8, 2.8, -2.8] } : {}}
            transition={{
              duration: 3.4,
              delay: 0.45,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <path
              d="M0 -32 L24 2 Q27 7 20 7 H-20 Q-27 7 -24 2 Z"
              fill="#22C55E"
            />

            <motion.path
              d="M0 -44 L3.5 -35 L13 -34 L5.5 -28 L8 -19 L0 -24 L-8 -19 L-5.5 -28 L-13 -34 L-3.5 -35 Z"
              fill={RIG_PALETTE.goldBright}
              stroke={RIG_PALETTE.goldDark}
              strokeWidth="1"
              animate={animate ? { scale: [0.92, 1.12, 0.92] } : {}}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </motion.g>
        </g>

        {lights.map((l, idx) => (
          <g key={idx} transform={`translate(${l.cx}, ${l.cy})`}>
            {animate && (
              <motion.circle
                cx="0"
                cy="0"
                r="8.5"
                fill={l.color}
                animate={{ opacity: [0.1, 0.55, 0.1], scale: [0.7, 1.25, 0.7] }}
                transition={{ duration: 1.6, delay: l.d, repeat: Infinity }}
              />
            )}
            <motion.circle
              cx="0"
              cy="0"
              r="4.2"
              fill={l.color}
              animate={
                animate ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.95 }
              }
              transition={{ duration: 1.6, delay: l.d, repeat: Infinity }}
            />
          </g>
        ))}
      </svg>
    </ObjWrap>
  );
}

const GIFT_BEATS = [
  { id: "rest", durationMs: 1100 },
  { id: "wiggle", durationMs: 750 },
  { id: "open", durationMs: 1150 },
  { id: "close", durationMs: 650 },
];

export function LivingGiftBox({
  animate = true,
  size = 112,
  boxColor = "#EF4444",
  ribbonColor = "#FBBF24",
  isDark = false,
}) {
  const { beat } = useBeatSequence(GIFT_BEATS, true, animate);
  const isOpen = beat === "open";
  const isWiggling = beat === "wiggle";

  return (
    <ObjWrap style={{ width: size }} aria-hidden="true" data-object="gift-box">
      <svg
        viewBox="0 0 120 125"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <ellipse
          cx="60"
          cy="114"
          rx="32"
          ry="6"
          fill={isDark ? "rgba(0,0,0,0.5)" : "rgba(15,23,42,0.14)"}
        />

        <g transform="translate(60, 108)">
          <motion.g
            animate={
              !animate
                ? {}
                : isWiggling
                  ? {
                      rotate: [-7, 7, -6, 6, 0],
                      scaleX: [1, 1.07, 0.95, 1.05, 1],
                      scaleY: [1, 0.93, 1.06, 0.95, 1],
                    }
                  : isOpen
                    ? { scaleX: 1.06, scaleY: 0.93, rotate: 0 }
                    : { rotate: 0, scaleX: 1, scaleY: 1 }
            }
            transition={
              isWiggling ? { duration: 0.45, repeat: Infinity } : SPRING_BOUNCY
            }
          >
            <rect
              x="-28"
              y="-44"
              width="56"
              height="44"
              rx="8"
              fill={boxColor}
              stroke="#0F172A"
              strokeOpacity="0.2"
              strokeWidth="1.2"
            />
            <rect x="-6" y="-44" width="12" height="44" fill={ribbonColor} />
            <rect x="-28" y="-26" width="56" height="9" fill={ribbonColor} />

            {isOpen && (
              <motion.g
                initial={{ y: -38, scale: 0.3, opacity: 0 }}
                animate={{ y: -74, scale: 1.15, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.05, ease: "easeOut" }}
              >
                <path
                  d="M0 -14 L3.5 -3.5 L14 0 L3.5 3.5 L0 14 L-3.5 3.5 L-14 0 L-3.5 -3.5 Z"
                  fill="#FDE047"
                />
                <circle cx="-18" cy="4" r="4.5" fill="#A78BFA" />
                <circle cx="19" cy="2" r="4" fill="#38BDF8" />
                <circle cx="10" cy="-14" r="3.5" fill="#4ADE80" />
              </motion.g>
            )}

            <motion.g
              animate={
                isOpen
                  ? { x: 16, y: -30, rotate: 32 }
                  : { x: 0, y: 0, rotate: 0 }
              }
              transition={SPRING_BOUNCY}
            >
              <rect
                x="-32"
                y="-56"
                width="64"
                height="14"
                rx="5"
                fill={boxColor}
                stroke="#0F172A"
                strokeOpacity="0.18"
                strokeWidth="1.2"
              />
              <rect x="-6" y="-56" width="12" height="14" fill={ribbonColor} />
              <path d="M0 -56 C-12 -72, -22 -60, -9 -54 Z" fill={ribbonColor} />
              <path d="M0 -56 C12 -72, 22 -60, 9 -54 Z" fill={ribbonColor} />
              <circle cx="0" cy="-56" r="4.5" fill="#FEF08A" />
            </motion.g>
          </motion.g>
        </g>
      </svg>
    </ObjWrap>
  );
}

export function LivingChristmasTrain({
  animate = true,
  size = 185,
  isDark = false,
}) {
  return (
    <ObjWrap
      style={{ width: size }}
      aria-hidden="true"
      data-object="christmas-train"
    >
      <svg
        viewBox="0 0 210 115"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <line
          x1="10"
          y1="104"
          x2="200"
          y2="104"
          stroke={isDark ? "#334155" : "#CBD5E1"}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {animate &&
          [0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={158}
              cy={34}
              r={7 + i * 2}
              fill={RIG_PALETTE.snowWhite}
              stroke={RIG_PALETTE.snowStroke}
              strokeWidth="0.9"
              animate={{
                x: [0, -14 - i * 8, -32 - i * 10],
                y: [0, -16 - i * 5, -34 - i * 6],
                scale: [0.45, 1.15, 1.5],
                opacity: [0, 0.88, 0],
              }}
              transition={{
                duration: 1.85,
                delay: i * 0.6,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}

        <motion.g
          animate={animate ? { y: [0, -2.5, 0] } : {}}
          transition={{ duration: 0.42, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="86"
            y="84"
            width="16"
            height="5"
            rx="2.5"
            fill={RIG_PALETTE.gold}
          />

          <g transform="translate(18, 52)">
            <rect x="8" y="-12" width="22" height="22" rx="4" fill="#8B5CF6" />
            <rect x="17" y="-12" width="4" height="22" fill="#FDE047" />
            <rect x="34" y="-18" width="24" height="28" rx="4" fill="#10B981" />
            <rect x="44" y="-18" width="4" height="28" fill="#EF4444" />

            <rect
              x="0"
              y="6"
              width="70"
              height="28"
              rx="7"
              fill="#15803D"
              stroke="#052E16"
              strokeWidth="1"
            />
            <rect x="0" y="16" width="70" height="5" fill={RIG_PALETTE.gold} />
          </g>

          <g transform="translate(100, 36)">
            <path d="M52 10 L48 -6 H68 L64 10 Z" fill={RIG_PALETTE.navyDeep} />
            <rect
              x="46"
              y="-8"
              width="24"
              height="5"
              rx="2.5"
              fill={RIG_PALETTE.gold}
            />

            <rect
              x="28"
              y="14"
              width="48"
              height="32"
              rx="10"
              fill={RIG_PALETTE.santaRed}
              stroke="#7F1D1D"
              strokeWidth="1"
            />
            <rect
              x="34"
              y="24"
              width="38"
              height="5"
              rx="2"
              fill={RIG_PALETTE.gold}
            />

            <circle cx="76" cy="28" r="5" fill="#FEF08A" />

            <path d="M74 44 L88 54 H72 Z" fill={RIG_PALETTE.goldDark} />

            <rect
              x="0"
              y="0"
              width="36"
              height="48"
              rx="7"
              fill="#DC2626"
              stroke="#7F1D1D"
              strokeWidth="1"
            />
            <rect
              x="-4"
              y="-4"
              width="44"
              height="9"
              rx="4.5"
              fill={RIG_PALETTE.elfGreen}
            />

            <rect x="8" y="10" width="20" height="16" rx="4" fill="#FEF08A" />
          </g>

          {[34, 72, 118, 158].map((wx, idx) => {
            const radius = idx === 2 ? 12 : 9.5;
            return (
              <g
                key={wx}
                transform={`translate(${wx}, ${idx === 2 ? 91 : 94})`}
              >
                <motion.g
                  animate={animate ? { rotate: 360 } : {}}
                  transition={{
                    duration: 1.15,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r={radius}
                    fill={RIG_PALETTE.navyDeep}
                    stroke={RIG_PALETTE.gold}
                    strokeWidth="2.5"
                  />
                  <line
                    x1={-radius + 2}
                    y1="0"
                    x2={radius - 2}
                    y2="0"
                    stroke={RIG_PALETTE.gold}
                    strokeWidth="1.8"
                  />
                  <line
                    x1="0"
                    y1={-radius + 2}
                    x2="0"
                    y2={radius - 2}
                    stroke={RIG_PALETTE.gold}
                    strokeWidth="1.8"
                  />
                  <circle cx="0" cy="0" r="3" fill="#EF4444" />
                </motion.g>
              </g>
            );
          })}
        </motion.g>
      </svg>
    </ObjWrap>
  );
}

export function LivingBells({ animate = true, size = 112 }) {
  return (
    <ObjWrap
      style={{ width: size }}
      aria-hidden="true"
      data-object="holiday-bells"
    >
      <svg
        viewBox="0 0 120 120"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <g transform="translate(56, 30)">
          <motion.g
            animate={animate ? { rotate: [16, 28, 16] } : { rotate: 20 }}
            transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.circle
              cx="0"
              cy="54"
              r="6.5"
              fill={RIG_PALETTE.goldDark}
              animate={animate ? { x: [-4, 4, -4] } : {}}
              transition={{
                duration: 1.9,
                delay: 0.14,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <path
              d="M0 0 C-14 2, -20 18, -22 36 L-28 48 Q-30 53 -22 53 H22 Q30 53 28 48 L22 36 C20 18, 14 2, 0 0 Z"
              fill={RIG_PALETTE.gold}
              stroke={RIG_PALETTE.goldDark}
              strokeWidth="1.4"
            />
            <path
              d="M-8 12 C-12 22, -13 32, -15 40"
              fill="none"
              stroke="#FEF9C3"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.8"
            />
          </motion.g>
        </g>

        <g transform="translate(64, 30)">
          <motion.g
            animate={animate ? { rotate: [-16, -28, -16] } : { rotate: -20 }}
            transition={{
              duration: 1.9,
              delay: 0.15,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <motion.circle
              cx="0"
              cy="54"
              r="6.5"
              fill={RIG_PALETTE.goldDark}
              animate={animate ? { x: [4, -4, 4] } : {}}
              transition={{
                duration: 1.9,
                delay: 0.28,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <path
              d="M0 0 C-14 2, -20 18, -22 36 L-28 48 Q-30 53 -22 53 H22 Q30 53 28 48 L22 36 C20 18, 14 2, 0 0 Z"
              fill="#FDE047"
              stroke={RIG_PALETTE.goldDark}
              strokeWidth="1.4"
            />
            <path
              d="M-8 12 C-12 22, -13 32, -15 40"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.75"
            />
          </motion.g>
        </g>

        <g transform="translate(60, 28)">
          <path
            d="M-4 0 C-18 -14, -30 -8, -32 0 C-22 6, -12 5, -4 2 Z"
            fill={RIG_PALETTE.elfGreen}
          />
          <path
            d="M4 0 C18 -14, 30 -8, 32 0 C22 6, 12 5, 4 2 Z"
            fill={RIG_PALETTE.elfGreen}
          />
          <path
            d="M0 0 C-14 -16, -26 -2, -12 8 Z"
            fill={RIG_PALETTE.santaRed}
          />
          <path d="M0 0 C14 -16, 26 -2, 12 8 Z" fill={RIG_PALETTE.santaRed} />
          <circle cx="0" cy="1" r="6" fill="#B91C1C" />
        </g>
      </svg>
    </ObjWrap>
  );
}

export function LivingVelitasLantern({
  animate = true,
  size = 128,
  isDark = false,
}) {
  const candles = [
    { x: 30, h: 36, color: "#FACC15", d: 0 },
    { x: 52, h: 46, color: "#3B82F6", d: 0.2 },
    { x: 74, h: 32, color: "#EF4444", d: 0.4 },
  ];

  return (
    <ObjWrap
      style={{ width: size }}
      aria-hidden="true"
      data-object="velitas-lantern"
    >
      <svg
        viewBox="0 0 140 130"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <motion.ellipse
          cx="70"
          cy="70"
          rx="58"
          ry="42"
          fill="#F59E0B"
          animate={
            animate
              ? {
                  opacity: [
                    isDark ? 0.14 : 0.1,
                    isDark ? 0.28 : 0.2,
                    isDark ? 0.14 : 0.1,
                  ],
                  scale: [0.95, 1.06, 0.95],
                }
              : { opacity: 0.16 }
          }
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />

        <g transform="translate(106, 78)">
          <path
            d="M-14 -24 Q0 -38 14 -24"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2"
          />
          <path
            d="M-18 -22 H18 L15 32 H-15 Z"
            fill="#F97316"
            stroke="#C2410C"
            strokeWidth="1.2"
          />

          <motion.path
            d="M0 -10 L3.5 0 L13 1 L5.5 7 L8 17 L0 11 L-8 17 L-5.5 7 L-13 1 L-3.5 0 Z"
            fill="#FEF08A"
            animate={
              animate ? { opacity: [0.78, 1, 0.85, 1] } : { opacity: 0.95 }
            }
            transition={{ duration: 1.4, repeat: Infinity }}
          />
          <rect x="-18" y="28" width="36" height="6" rx="3" fill="#7C3AED" />
          <rect x="-20" y="-25" width="40" height="6" rx="3" fill="#7C3AED" />
        </g>

        {candles.map((c) => {
          const topY = 112 - c.h;
          return (
            <g key={c.x}>
              <rect
                x={c.x - 7}
                y={topY}
                width="14"
                height={c.h}
                rx="3.5"
                fill={c.color}
                stroke="#0F172A"
                strokeOpacity="0.16"
                strokeWidth="1"
              />

              <path
                d={`M${c.x - 6} ${topY + 2} Q${c.x - 3} ${topY + 12} ${c.x} ${topY + 5} Q${c.x + 3} ${topY + 10} ${c.x + 6} ${topY + 2} Z`}
                fill="#FFFFFF"
                opacity="0.45"
              />
              <line
                x1={c.x}
                y1={topY}
                x2={c.x}
                y2={topY - 4}
                stroke="#1E293B"
                strokeWidth="1.6"
              />

              <g transform={`translate(${c.x}, ${topY - 5})`}>
                <motion.g
                  animate={
                    animate
                      ? {
                          rotate: [-6, 7, -4, 5, -6],
                          scaleX: [1, 0.9, 1.08, 0.94, 1],
                          scaleY: [1, 1.16, 0.92, 1.12, 1],
                        }
                      : {}
                  }
                  transition={{
                    duration: 0.95,
                    delay: c.d,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <path
                    d="M0 -18 C6 -10, 7 -3, 0 0 C-7 -3, -6 -10, 0 -18 Z"
                    fill="#F97316"
                  />
                  <path
                    d="M0 -13 C3.5 -8, 4 -2.5, 0 -0.5 C-4 -2.5, -3.5 -8, 0 -13 Z"
                    fill="#FEF08A"
                  />
                </motion.g>
              </g>
            </g>
          );
        })}
      </svg>
    </ObjWrap>
  );
}

export function LivingHotCocoa({ animate = true, size = 108, isDark = false }) {
  return (
    <ObjWrap style={{ width: size }} aria-hidden="true" data-object="hot-cocoa">
      <svg
        viewBox="0 0 120 125"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <ellipse
          cx="54"
          cy="114"
          rx="32"
          ry="5.5"
          fill={isDark ? "rgba(0,0,0,0.5)" : "rgba(15,23,42,0.14)"}
        />

        {animate &&
          [38, 54, 70].map((sx, idx) => (
            <motion.path
              key={sx}
              d={`M${sx} 44 Q${sx - 6} 32 ${sx} 22 Q${sx + 6} 12 ${sx} 2`}
              fill="none"
              stroke={isDark ? "#E2E8F0" : "#94A3B8"}
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={{
                y: [6, -12],
                opacity: [0, 0.72, 0],
                x: [0, idx % 2 === 0 ? 4 : -4, 0],
              }}
              transition={{
                duration: 2.3,
                delay: idx * 0.65,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}

        <path
          d="M84 62 H94 C104 62, 104 94, 94 94 H84"
          fill="none"
          stroke={RIG_PALETTE.santaRedDark}
          strokeWidth="9"
          strokeLinecap="round"
        />

        <rect
          x="24"
          y="50"
          width="62"
          height="60"
          rx="14"
          fill={RIG_PALETTE.santaRed}
        />
        <rect x="24" y="50" width="62" height="14" rx="7" fill="#7C2D12" />

        <motion.g
          animate={animate ? { y: [0, -2.2, 0] } : {}}
          transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="35"
            y="48"
            width="13"
            height="10"
            rx="4"
            fill="#FFFFFF"
            stroke={RIG_PALETTE.snowStroke}
            strokeWidth="0.7"
          />
          <rect
            x="52"
            y="46"
            width="13"
            height="10"
            rx="4"
            fill="#FFFFFF"
            stroke={RIG_PALETTE.snowStroke}
            strokeWidth="0.7"
          />
          <rect
            x="65"
            y="49"
            width="11"
            height="9"
            rx="3.5"
            fill="#F8FAFC"
            stroke={RIG_PALETTE.snowStroke}
            strokeWidth="0.7"
          />
        </motion.g>

        <g
          transform="translate(55, 84)"
          stroke="#FEF08A"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <line x1="0" y1="-10" x2="0" y2="10" />
          <line x1="-8.6" y1="-5" x2="8.6" y2="5" />
          <line x1="8.6" y1="-5" x2="-8.6" y2="5" />
        </g>
      </svg>
    </ObjWrap>
  );
}

export function LivingShootingStar({ animate = true, size = 160 }) {
  return (
    <ObjWrap
      style={{ width: size }}
      aria-hidden="true"
      data-object="shooting-star"
    >
      <svg
        viewBox="0 0 180 95"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <defs>
          <linearGradient id="shootGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
            <stop offset="55%" stopColor="#FBBF24" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FEF9C3" stopOpacity="1" />
          </linearGradient>
        </defs>
        <motion.g
          animate={
            animate
              ? {
                  x: [-24, 24],
                  y: [12, -12],
                  opacity: [0, 1, 1, 0],
                }
              : { opacity: 1 }
          }
          transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M16 74 Q82 54 146 22"
            fill="none"
            stroke="url(#shootGrad)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <motion.path
            d="M148 8 L151.5 18.5 L162 22 L151.5 25.5 L148 36 L144.5 25.5 L134 22 L144.5 18.5 Z"
            fill="#FEF08A"
            animate={
              animate ? { rotate: [0, 45, 0], scale: [0.9, 1.18, 0.9] } : {}
            }
            transition={{ duration: 1.1, repeat: Infinity }}
          />
          <circle cx="116" cy="40" r="2.6" fill="#C4B5FD" />
          <circle cx="88" cy="52" r="2" fill="#FDE047" />
        </motion.g>
      </svg>
    </ObjWrap>
  );
}

export function LivingFireworks({ animate = true, size = 148 }) {
  const bursts = [
    { cx: 52, cy: 48, colors: ["#FDE047", "#EF4444", "#A78BFA"], delay: 0 },
    { cx: 108, cy: 40, colors: ["#38BDF8", "#4ADE80", "#FBBF24"], delay: 0.9 },
  ];

  const rays = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <ObjWrap style={{ width: size }} aria-hidden="true" data-object="fireworks">
      <svg
        viewBox="0 0 160 120"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        {bursts.map((b, bIdx) => (
          <g key={bIdx} transform={`translate(${b.cx}, ${b.cy})`}>
            {animate && (
              <motion.line
                x1="0"
                y1="56"
                x2="0"
                y2="0"
                stroke="#FDE047"
                strokeWidth="2.4"
                strokeLinecap="round"
                animate={{ opacity: [0, 0.9, 0, 0], y: [24, 0, 0, 0] }}
                transition={{
                  duration: 2.1,
                  delay: b.delay,
                  repeat: Infinity,
                  times: [0, 0.22, 0.3, 1],
                }}
              />
            )}

            {rays.map((deg, rIdx) => {
              const rad = (deg * Math.PI) / 180;
              const tx = Math.cos(rad) * 32;
              const ty = Math.sin(rad) * 32;
              const color = b.colors[rIdx % b.colors.length];
              return (
                <motion.g
                  key={deg}
                  animate={
                    animate
                      ? {
                          x: [0, 0, tx, tx * 1.15],
                          y: [0, 0, ty, ty * 1.15 + 10],
                          scale: [0, 0.2, 1.15, 0],
                          opacity: [0, 0, 1, 0],
                        }
                      : { x: tx * 0.8, y: ty * 0.8, scale: 1, opacity: 1 }
                  }
                  transition={{
                    duration: 2.1,
                    delay: b.delay,
                    repeat: Infinity,
                    times: [0, 0.24, 0.62, 1],
                    ease: "easeOut",
                  }}
                >
                  <circle cx="0" cy="0" r="3.8" fill={color} />
                  <circle
                    cx={-tx * 0.18}
                    cy={-ty * 0.18}
                    r="2"
                    fill="#FFFFFF"
                    opacity="0.7"
                  />
                </motion.g>
              );
            })}
          </g>
        ))}
      </svg>
    </ObjWrap>
  );
}

const ObjWrap = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  user-select: none;
`;
