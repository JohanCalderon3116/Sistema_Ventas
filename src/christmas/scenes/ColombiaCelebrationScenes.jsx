import styled from "styled-components";
import { motion } from "framer-motion";
import { RIG_PALETTE } from "../characters/rig/motionPhysics";
import { useBeatSequence } from "../characters/rig/useCharacterRig";

const INOCENTES_BEATS = [
  { id: "calm", durationMs: 1600 },
  { id: "wiggle", durationMs: 1100 },
  { id: "pop", durationMs: 2600 },
  { id: "settle", durationMs: 1100 },
];

const NAVIDAD_OPEN_BEATS = [
  { id: "wrapped", durationMs: 1400 },
  { id: "bounce", durationMs: 900 },
  { id: "open", durationMs: 2500 },
];

function ScenePreparacion({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="110"
        cy="138"
        rx="88"
        ry="8"
        fill={isDark ? "#1E293B" : "#E2E8F0"}
        opacity="0.65"
      />

      <g transform="translate(110, 134)">
        <rect x="-8" y="-16" width="16" height="16" rx="3" fill="#92400E" />
        <path
          d="M0 -106 L34 -58 H16 L44 -14 H-44 L-16 -58 H-34 Z"
          fill="#16A34A"
          stroke="#15803D"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        <path
          d="M-24 -62 Q0 -50 24 -62 M-34 -32 Q0 -18 34 -32"
          fill="none"
          stroke="#334155"
          strokeWidth="1.4"
        />
        {[
          { cx: -14, cy: -57, c: "#FDE047", d: 0 },
          { cx: 4, cy: -56, c: "#FB7185", d: 0.4 },
          { cx: 18, cy: -60, c: "#A78BFA", d: 0.8 },
          { cx: -20, cy: -28, c: "#38BDF8", d: 0.2 },
          { cx: 0, cy: -25, c: "#FDE047", d: 0.6 },
          { cx: 20, cy: -28, c: "#EF4444", d: 1.0 },
        ].map((b, i) => (
          <motion.circle
            key={i}
            cx={b.cx}
            cy={b.cy}
            r="3.8"
            fill={b.c}
            animate={
              animate
                ? { opacity: [0.45, 1, 0.45], scale: [0.85, 1.2, 0.85] }
                : { opacity: 0.9 }
            }
            transition={{
              duration: 2.2,
              delay: b.d,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        <motion.path
          d="M0 -120 L3.5 -111 L13 -111 L5.5 -105 L8.5 -96 L0 -101 L-8.5 -96 L-5.5 -105 L-13 -111 L-3.5 -111 Z"
          fill="#FDE047"
          stroke="#D97706"
          strokeWidth="0.9"
          animate={animate ? { scale: [0.95, 1.1, 0.95] } : {}}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>

      <g transform="translate(52, 134)">
        <motion.g
          animate={animate ? { y: [0, -3, 0] } : {}}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect x="-12" y="-34" width="24" height="26" rx="8" fill="#16A34A" />
          <rect x="-12" y="-16" width="24" height="5" fill="#78350F" />
          <circle cx="0" cy="-46" r="13" fill={RIG_PALETTE.skinLight} />
          <circle cx="-4" cy="-47" r="2" fill="#0F172A" />
          <circle cx="4" cy="-47" r="2" fill="#0F172A" />
          <path
            d="M-3 -42 Q0 -39 3 -42"
            fill="none"
            stroke="#9A3412"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M-13 -54 L2 -72 L13 -54 Z" fill="#16A34A" />
          <circle cx="2" cy="-73" r="3.5" fill="#FBBF24" />

          <g transform="translate(10, -28)">
            <motion.g
              animate={animate ? { rotate: [-12, 8, -12] } : {}}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <line
                x1="0"
                y1="0"
                x2="18"
                y2="-16"
                stroke="#15803D"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle
                cx="21"
                cy="-19"
                r="5"
                fill="#EF4444"
                stroke="#FDE047"
                strokeWidth="1.1"
              />
            </motion.g>
          </g>
        </motion.g>
      </g>

      <g transform="translate(168, 134)">
        <motion.g
          animate={animate ? { y: [0, -3, 0] } : {}}
          transition={{
            duration: 2.9,
            delay: 0.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <rect x="-12" y="-34" width="24" height="26" rx="8" fill="#EF4444" />
          <rect x="-12" y="-16" width="24" height="5" fill="#78350F" />
          <circle cx="0" cy="-46" r="13" fill={RIG_PALETTE.skinWarm} />
          <circle cx="-4" cy="-47" r="2" fill="#0F172A" />
          <circle cx="4" cy="-47" r="2" fill="#0F172A" />
          <path
            d="M-3 -42 Q0 -39 3 -42"
            fill="none"
            stroke="#7C2D12"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M-13 -54 L-2 -72 L13 -54 Z" fill="#EF4444" />
          <circle cx="-2" cy="-73" r="3.5" fill="#FFFFFF" />
          <g transform="translate(-10, -28)">
            <motion.g
              animate={animate ? { rotate: [10, -10, 10] } : {}}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <line
                x1="0"
                y1="0"
                x2="-16"
                y2="-12"
                stroke="#B91C1C"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle cx="-19" cy="-14" r="4.5" fill="#FDE047" />
            </motion.g>
          </g>
        </motion.g>
      </g>
    </svg>
  );
}

function SceneVelitas({ animate, isDark }) {
  const candles = [
    { x: 42, h: 28, color: "#EF4444", delay: 0 },
    { x: 66, h: 34, color: "#FBBF24", delay: 0.35 },
    { x: 90, h: 26, color: "#38BDF8", delay: 0.7 },
    { x: 114, h: 36, color: "#A78BFA", delay: 0.2 },
    { x: 138, h: 29, color: "#10B981", delay: 0.55 },
    { x: 162, h: 33, color: "#F472B6", delay: 0.9 },
  ];

  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <defs>
        <radialGradient id="velitasWarmGlow" cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor="#FEF08A"
            stopOpacity={isDark ? "0.42" : "0.28"}
          />
          <stop
            offset="60%"
            stopColor="#F59E0B"
            stopOpacity={isDark ? "0.14" : "0.08"}
          />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="105" cy="96" rx="95" ry="46" fill="url(#velitasWarmGlow)" />

      <path
        d="M18 18 Q110 34 202 18"
        fill="none"
        stroke={isDark ? "#52525B" : "#94A3B8"}
        strokeWidth="1.4"
      />
      {[
        { x: 52, y: 24, bg: "#F59E0B", trim: "#EF4444", delay: 0 },
        { x: 110, y: 28, bg: "#EC4899", trim: "#FDE047", delay: 0.5 },
        { x: 168, y: 24, bg: "#8B5CF6", trim: "#38BDF8", delay: 0.9 },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x}, ${f.y})`}>
          <motion.g
            animate={animate ? { rotate: [-4, 4, -4] } : {}}
            transition={{
              duration: 3.4,
              delay: f.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke="#64748B"
              strokeWidth="1.2"
            />
            <rect
              x="-11"
              y="8"
              width="22"
              height="28"
              rx="4"
              fill={f.bg}
              stroke={f.trim}
              strokeWidth="1.6"
            />

            <motion.circle
              cx="0"
              cy="22"
              r="7.5"
              fill="#FEF9C3"
              animate={
                animate ? { opacity: [0.68, 1, 0.72] } : { opacity: 0.9 }
              }
              transition={{
                duration: 1.9,
                delay: f.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <path
              d="M0 16 L1.8 20.2 L6 22 L1.8 23.8 L0 28 L-1.8 23.8 L-6 22 L-1.8 20.2 Z"
              fill={f.trim}
            />
          </motion.g>
        </g>
      ))}

      <rect
        x="24"
        y="132"
        width="166"
        height="9"
        rx="4.5"
        fill={isDark ? "#27272A" : "#CBD5E1"}
      />

      {candles.map((c, idx) => (
        <g key={idx} transform={`translate(${c.x}, 132)`}>
          <rect
            x="-5.5"
            y={-c.h}
            width="11"
            height={c.h}
            rx="3"
            fill={c.color}
          />
          <path
            d={`M-5.5 ${-c.h + 4} Q-2 ${-c.h + 10} 0 ${-c.h + 5} Q3 ${-c.h + 11} 5.5 ${-c.h + 4}`}
            fill="#FFFFFF"
            opacity="0.45"
          />

          <line
            x1="0"
            y1={-c.h}
            x2="0"
            y2={-c.h - 4}
            stroke="#1E293B"
            strokeWidth="1.2"
          />

          <g transform={`translate(0, ${-c.h - 4})`}>
            <motion.g
              animate={
                animate
                  ? {
                      scaleY: [0.92, 1.16, 0.96, 1.12, 0.92],
                      scaleX: [1.04, 0.9, 1.02, 0.94, 1.04],
                      rotate: [-4, 5, -3, 4, -4],
                    }
                  : {}
              }
              transition={{
                duration: 1.65,
                delay: c.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <circle
                cx="0"
                cy="-6"
                r="11"
                fill="#FDE047"
                opacity={isDark ? "0.24" : "0.18"}
              />
              <path
                d="M0 -15 C4.5 -9, 5 -3, 0 0 C-5 -3, -4.5 -9, 0 -15 Z"
                fill="#F59E0B"
              />
              <path
                d="M0 -11 C2.6 -7, 2.8 -3, 0 -1 C-2.8 -3, -2.6 -7, 0 -11 Z"
                fill="#FEF9C3"
              />
            </motion.g>
          </g>
        </g>
      ))}

      <g transform="translate(188, 132)">
        <motion.g
          animate={animate ? { y: [0, -2, 0] } : {}}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect x="-12" y="-34" width="24" height="28" rx="10" fill="#7C3AED" />
          <rect x="-13" y="-34" width="26" height="7" rx="3.5" fill="#FBBF24" />
          <circle cx="0" cy="-47" r="13.5" fill={RIG_PALETTE.skinWarm} />
          <path d="M-13 -54 C-11 -66, 11 -66, 13 -54 Z" fill="#EF4444" />
          <circle cx="0" cy="-66" r="3.6" fill="#FFFFFF" />

          <path
            d="M-7 -48 Q-4.5 -51 -2 -48 M1 -48 Q3.5 -51 6 -48"
            fill="none"
            stroke="#0F172A"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M-3 -42 Q0 -39 3 -42"
            fill="none"
            stroke="#9A3412"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </motion.g>
      </g>
    </svg>
  );
}

function SceneTaller({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="110"
        cy="138"
        rx="90"
        ry="7"
        fill={isDark ? "#1E293B" : "#E2E8F0"}
        opacity="0.6"
      />

      <rect x="26" y="96" width="106" height="10" rx="4" fill="#B45309" />
      <rect x="34" y="106" width="10" height="30" rx="3" fill="#78350F" />
      <rect x="114" y="106" width="10" height="30" rx="3" fill="#78350F" />

      <g transform="translate(56, 84)">
        <motion.g
          animate={animate ? { rotate: 360 } : {}}
          transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        >
          <circle
            cx="0"
            cy="0"
            r="10"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="1.4"
          />
          <circle cx="0" cy="0" r="4" fill={isDark ? "#0D0D0D" : "#FFFFFF"} />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <rect
              key={a}
              x="-2.5"
              y="-14"
              width="5"
              height="5"
              rx="1.2"
              fill="#FBBF24"
              transform={`rotate(${a})`}
            />
          ))}
        </motion.g>
      </g>

      <g transform="translate(102, 82)">
        <rect x="-13" y="-10" width="26" height="24" rx="4" fill="#8B5CF6" />
        <rect x="-3" y="-10" width="6" height="24" fill="#FDE047" />
        <rect x="-13" y="-1" width="26" height="5" fill="#FDE047" />
      </g>

      <g transform="translate(80, 96)">
        <rect x="-12" y="-30" width="24" height="30" rx="8" fill="#16A34A" />
        <circle cx="0" cy="-42" r="13" fill={RIG_PALETTE.skinLight} />
        <circle cx="-4" cy="-43" r="2" fill="#0F172A" />
        <circle cx="4" cy="-43" r="2" fill="#0F172A" />
        <path
          d="M-3 -38 Q0 -35 3 -38"
          fill="none"
          stroke="#9A3412"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M-13 -50 L4 -66 L13 -50 Z" fill="#16A34A" />
        <circle cx="4" cy="-67" r="3.4" fill="#FBBF24" />

        <g transform="translate(12, -22)">
          <motion.g
            animate={animate ? { rotate: [-28, 18, -28] } : {}}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <line
              x1="0"
              y1="0"
              x2="12"
              y2="-10"
              stroke="#92400E"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect x="8" y="-16" width="10" height="7" rx="2" fill="#EF4444" />
          </motion.g>
        </g>
      </g>

      <g transform="translate(166, 128)">
        <motion.g
          animate={animate ? { x: [-8, 10, -8], y: [0, -1.5, 0] } : {}}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          {animate &&
            [0, 1].map((p) => (
              <motion.circle
                key={p}
                cx="-12"
                cy="-36"
                r="4.5"
                fill="#E2E8F0"
                animate={{
                  y: [-4, -22],
                  x: [0, 8],
                  opacity: [0.8, 0],
                  scale: [0.6, 1.35],
                }}
                transition={{
                  duration: 2.1,
                  delay: p * 1.0,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            ))}

          <rect x="-24" y="-22" width="38" height="20" rx="5" fill="#EF4444" />
          <rect x="-4" y="-34" width="18" height="16" rx="4" fill="#16A34A" />
          <rect x="-18" y="-32" width="7" height="12" rx="2" fill="#1E293B" />
          <rect x="0" y="-30" width="10" height="8" rx="2" fill="#FEF08A" />

          {[-14, 4].map((wx, wi) => (
            <g key={wi} transform={`translate(${wx}, 0)`}>
              <motion.g
                animate={animate ? { rotate: 360 } : {}}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              >
                <circle
                  cx="0"
                  cy="0"
                  r="7"
                  fill="#FBBF24"
                  stroke="#78350F"
                  strokeWidth="2"
                />
                <line
                  x1="-5"
                  y1="0"
                  x2="5"
                  y2="0"
                  stroke="#78350F"
                  strokeWidth="1.5"
                />
              </motion.g>
            </g>
          ))}
        </motion.g>
      </g>
    </svg>
  );
}

function SceneNovenas({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <defs>
        <radialGradient id="novenasStarAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse
        cx="110"
        cy="138"
        rx="92"
        ry="8"
        fill={isDark ? "#1E293B" : "#E2E8F0"}
        opacity="0.6"
      />

      <g transform="translate(68, 26)">
        <motion.g
          animate={
            animate
              ? { scale: [0.92, 1.12, 0.92], opacity: [0.85, 1, 0.85] }
              : {}
          }
          transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="0" cy="0" r="22" fill="url(#novenasStarAura)" />
          <path
            d="M0 -14 L3.2 -3.2 L14 0 L3.2 3.2 L0 14 L-3.2 3.2 L-14 0 L-3.2 -3.2 Z"
            fill="#FEF08A"
          />
          <circle cx="0" cy="0" r="3.5" fill="#FFFFFF" />
        </motion.g>
      </g>

      <g transform="translate(68, 132)">
        <path
          d="M-46 -46 L0 -80 L46 -46"
          fill="none"
          stroke="#92400E"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="-36" y="-48" width="6" height="48" rx="2" fill="#78350F" />
        <rect x="30" y="-48" width="6" height="48" rx="2" fill="#78350F" />

        <ellipse
          cx="0"
          cy="-6"
          rx="28"
          ry="12"
          fill="#FDE047"
          opacity={isDark ? "0.22" : "0.32"}
        />

        <path
          d="M-24 0 C-24 -22, -16 -34, -12 -34 C-8 -34, -6 -22, -6 0 Z"
          fill="#3B82F6"
        />
        <circle cx="-15" cy="-38" r="6.5" fill={RIG_PALETTE.skinWarm} />
        <path
          d="M8 0 C8 -24, 14 -38, 18 -38 C22 -38, 26 -24, 26 0 Z"
          fill="#B45309"
        />
        <circle cx="17" cy="-42" r="6.8" fill={RIG_PALETTE.skinWarm} />

        <path d="M-9 -2 L9 -2 L6 -14 L-6 -14 Z" fill="#D97706" />
        <circle cx="0" cy="-16" r="5" fill="#FEF3C7" />
        <motion.circle
          cx="0"
          cy="-16"
          r="9"
          fill="none"
          stroke="#FDE047"
          strokeWidth="1.5"
          animate={
            animate
              ? { opacity: [0.4, 1, 0.4], scale: [0.95, 1.15, 0.95] }
              : { opacity: 0.8 }
          }
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>

      <g transform="translate(132, 46)">
        <motion.g
          animate={animate ? { y: [0, -7, 0], rotate: [-8, 10, -8] } : {}}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M0 10 V-6 L12 -10 V6"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-2.5" cy="10" r="3.5" fill="#8B5CF6" />
          <circle cx="9.5" cy="6" r="3.5" fill="#EC4899" />
        </motion.g>
      </g>
      <g transform="translate(174, 54)">
        <motion.g
          animate={animate ? { rotate: [-14, 16, -14] } : {}}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <line
            x1="0"
            y1="6"
            x2="0"
            y2="20"
            stroke="#92400E"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse cx="0" cy="-2" rx="9" ry="11" fill="#EF4444" />
          <path d="M-8 -2 H8" stroke="#FDE047" strokeWidth="2.8" />
          <circle cx="-3" cy="-6" r="1.4" fill="#FFFFFF" />
          <circle cx="3" cy="-6" r="1.4" fill="#FFFFFF" />
        </motion.g>
      </g>

      <g transform="translate(162, 132)">
        {animate &&
          [-16, -4, 12].map((sx, si) => (
            <motion.path
              key={si}
              d={`M${sx} -28 Q${sx - 4} -38 ${sx + 2} -48`}
              fill="none"
              stroke={isDark ? "#FDE68A" : "#94A3B8"}
              strokeWidth="1.8"
              strokeLinecap="round"
              animate={{ y: [0, -10], opacity: [0, 0.72, 0] }}
              transition={{
                duration: 2.6,
                delay: si * 0.7,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}

        <ellipse
          cx="0"
          cy="-4"
          rx="40"
          ry="8"
          fill={isDark ? "#334155" : "#FFFFFF"}
          stroke={isDark ? "#475569" : "#CBD5E1"}
          strokeWidth="1.3"
        />

        <path
          d="M-32 -6 L-28 -24 H-2 L2 -6 Z"
          fill="#F59E0B"
          stroke="#D97706"
          strokeWidth="1"
        />
        <ellipse cx="-15" cy="-24" rx="13" ry="4" fill="#FDE68A" />

        <line
          x1="-20"
          y1="-25"
          x2="-9"
          y2="-29"
          stroke="#78350F"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="-13" cy="-23" r="1" fill="#92400E" />
        <circle cx="-18" cy="-22" r="1" fill="#92400E" />

        <circle
          cx="14"
          cy="-12"
          r="9.5"
          fill="#D97706"
          stroke="#92400E"
          strokeWidth="1"
        />
        <circle cx="11.5" cy="-14.5" r="2.5" fill="#FDE68A" opacity="0.55" />
        <circle
          cx="28"
          cy="-11"
          r="8.5"
          fill="#EA580C"
          stroke="#9A3412"
          strokeWidth="1"
        />
        <circle cx="26" cy="-13" r="2" fill="#FED7AA" opacity="0.55" />
        <circle
          cx="21"
          cy="-21"
          r="8"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="1"
        />
        <circle cx="19" cy="-23" r="2" fill="#FEF08A" opacity="0.6" />
      </g>
    </svg>
  );
}

function SceneNochebuena({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <defs>
        <radialGradient id="nochebuenaHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#FBBF24" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path
        d="M36 20 A12 12 0 1 0 49 36 A9.5 9.5 0 1 1 36 20 Z"
        fill="#FEF08A"
        opacity="0.92"
      />

      <motion.g
        animate={animate ? { x: [-20, 32, -20], y: [0, -5, 0] } : {}}
        transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M112 34 H138 C144 34 148 28 144 24 M115 28 C118 32 132 32 138 26 L134 20 H118 Z"
          fill="#EF4444"
          stroke="#FDE047"
          strokeWidth="1.2"
        />
        <line
          x1="142"
          y1="26"
          x2="162"
          y2="23"
          stroke="#FBBF24"
          strokeWidth="1.1"
        />
        <ellipse cx="168" cy="23" rx="7" ry="4" fill="#B45309" />
        <circle cx="176" cy="21" r="2.2" fill="#EF4444" />
      </motion.g>

      <g transform="translate(110, 118)">
        <circle cx="0" cy="-26" r="46" fill="url(#nochebuenaHalo)" />

        <motion.path
          d="M0 -84 L4.5 -70 L18 -66 L4.5 -62 L0 -48 L-4.5 -62 L-18 -66 L-4.5 -70 Z"
          fill="#FEF9C3"
          animate={
            animate
              ? { scale: [0.92, 1.14, 0.92], opacity: [0.82, 1, 0.82] }
              : {}
          }
          transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
        />

        <path
          d="M-24 -6 L24 -6 L16 14 L-16 14 Z"
          fill="#92400E"
          stroke="#78350F"
          strokeWidth="1.4"
        />
        <ellipse cx="0" cy="-7" rx="22" ry="6" fill="#FBBF24" />

        <ellipse
          cx="0"
          cy="-12"
          rx="14"
          ry="8"
          fill="#FFFBEB"
          stroke="#FDE68A"
          strokeWidth="1"
        />
        <circle cx="-7" cy="-15" r="6" fill={RIG_PALETTE.skinLight} />
        <motion.circle
          cx="-7"
          cy="-15"
          r="10"
          fill="none"
          stroke="#FEF08A"
          strokeWidth="1.8"
          animate={animate ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.85 }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />

        <g transform="translate(-56, -2)">
          <rect x="-15" y="-14" width="30" height="28" rx="5" fill="#8B5CF6" />
          <rect x="-3.5" y="-14" width="7" height="28" fill="#FDE047" />
          <rect x="-15" y="-3" width="30" height="6" fill="#FDE047" />
        </g>
        <g transform="translate(56, 0)">
          <rect x="-14" y="-12" width="28" height="26" rx="5" fill="#EF4444" />
          <rect x="-3" y="-12" width="6" height="26" fill="#FFFFFF" />
          <rect x="-14" y="-2" width="28" height="5.5" fill="#FFFFFF" />
        </g>
      </g>
      <ellipse
        cx="110"
        cy="138"
        rx="88"
        ry="6"
        fill={isDark ? "#1E293B" : "#E2E8F0"}
        opacity="0.55"
      />
    </svg>
  );
}

function SceneNavidad({ animate, isDark }) {
  const { beat } = useBeatSequence(NAVIDAD_OPEN_BEATS, true, animate);
  const isOpen = beat === "open";
  const isBounce = beat === "bounce";

  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="110"
        cy="138"
        rx="90"
        ry="7"
        fill={isDark ? "#1E293B" : "#E2E8F0"}
        opacity="0.6"
      />

      <g transform="translate(110, 126)">
        <motion.g
          animate={
            animate
              ? isBounce
                ? { scaleX: [1, 1.12, 0.94, 1], scaleY: [1, 0.88, 1.08, 1] }
                : { y: 0 }
              : {}
          }
          transition={{ duration: 0.75 }}
        >
          <rect
            x="-24"
            y="-34"
            width="48"
            height="38"
            rx="7"
            fill="#EF4444"
            stroke="#B91C1C"
            strokeWidth="1.2"
          />
          <rect x="-5.5" y="-34" width="11" height="38" fill="#FDE047" />
          <rect x="-24" y="-18" width="48" height="8" fill="#FDE047" />
        </motion.g>

        <g transform="translate(0, -36)">
          <motion.g
            animate={
              animate && isOpen
                ? { y: -22, rotate: -18, x: -8 }
                : { y: 0, rotate: 0, x: 0 }
            }
            transition={{ type: "spring", stiffness: 220, damping: 14 }}
          >
            <rect
              x="-27"
              y="-8"
              width="54"
              height="12"
              rx="4.5"
              fill="#F87171"
              stroke="#B91C1C"
              strokeWidth="1"
            />
            <rect x="-5.5" y="-8" width="11" height="12" fill="#FDE047" />
            <path
              d="M0 -8 C-10 -20, -18 -12, -8 -7 Z M0 -8 C10 -20, 18 -12, 8 -7 Z"
              fill="#FBBF24"
            />
          </motion.g>
        </g>

        {isOpen && animate && (
          <motion.g
            initial={{ opacity: 0, y: -20, scale: 0.5 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [-20, -56],
              scale: [0.6, 1.15, 1],
            }}
            transition={{ duration: 2.2, ease: "easeOut" }}
          >
            <path
              d="M0 -18 L3 -8 L13 -5 L3 -2 L0 8 L-3 -2 L-13 -5 L-3 -8 Z"
              fill="#FDE047"
            />
            <circle cx="-26" cy="-12" r="4" fill="#A78BFA" />
            <circle cx="26" cy="-14" r="4" fill="#34D399" />
            <circle cx="-14" cy="-30" r="3" fill="#38BDF8" />
            <circle cx="16" cy="-28" r="3.2" fill="#FB7185" />
          </motion.g>
        )}
      </g>

      {[
        { x: 46, coat: "#10B981", hat: "#EF4444", delay: 0 },
        { x: 174, coat: "#8B5CF6", hat: "#0EA5E9", delay: 0.35 },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x}, 134)`}>
          <motion.g
            animate={animate ? { y: isOpen ? [0, -14, 0] : [0, -3, 0] } : {}}
            transition={{
              duration: isOpen ? 0.9 : 2.6,
              delay: f.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect
              x="-13"
              y="-34"
              width="26"
              height="28"
              rx="10"
              fill={f.coat}
            />
            <circle
              cx="0"
              cy="-47"
              r="13"
              fill={i === 0 ? RIG_PALETTE.skinLight : RIG_PALETTE.skinWarm}
            />
            <path d="M-13 -54 C-11 -66, 11 -66, 13 -54 Z" fill={f.hat} />
            <circle cx="0" cy="-66" r="3.6" fill="#FFFFFF" />
            <path
              d="M-6 -48 Q-4 -51 -2 -48 M2 -48 Q4 -51 6 -48"
              fill="none"
              stroke="#0F172A"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M-4 -42 Q0 -37 4 -42"
              fill="none"
              stroke="#9A3412"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            <line
              x1="-12"
              y1="-26"
              x2="-22"
              y2="-40"
              stroke={f.coat}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="12"
              y1="-26"
              x2="22"
              y2="-40"
              stroke={f.coat}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

function SceneInocentes({ animate, isDark }) {
  const { beat } = useBeatSequence(INOCENTES_BEATS, true, animate);
  const isWiggle = beat === "wiggle";
  const isPop = beat === "pop";

  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="110"
        cy="138"
        rx="76"
        ry="7"
        fill={isDark ? "#1E293B" : "#E2E8F0"}
        opacity="0.6"
      />

      <g transform="translate(110, 128)">
        {isPop && (
          <motion.g
            initial={{ y: -24, scaleY: 0.2, opacity: 0 }}
            animate={{
              y: -52,
              scaleY: [0.2, 1.16, 0.94, 1],
              rotate: [-12, 10, -6, 0],
              opacity: 1,
            }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <path
              d="M0 24 Q-10 18 0 12 Q10 6 0 0 Q-10 -6 0 -12"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="3"
              strokeLinecap="round"
            />

            <circle
              cx="0"
              cy="-24"
              r="15"
              fill={RIG_PALETTE.skinLight}
              stroke="#EC4899"
              strokeWidth="1.4"
            />

            <circle cx="-5.5" cy="-26" r="3" fill="#0F172A" />
            <path
              d="M2.5 -26 Q5.5 -29 8.5 -26"
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M-6 -19 Q0 -13 6 -19"
              fill="none"
              stroke="#9A3412"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <ellipse cx="2" cy="-15.5" rx="3" ry="2.4" fill="#F43F5E" />

            <path
              d="M-12 -33 C-22 -48, -32 -36, -24 -26 C-16 -30, -10 -28, 0 -36 C10 -28, 16 -30, 24 -26 C32 -36, 22 -48, 12 -33 Z"
              fill="#EC4899"
            />
            <circle cx="-25" cy="-25" r="3.6" fill="#FDE047" />
            <circle cx="25" cy="-25" r="3.6" fill="#38BDF8" />

            <g transform="translate(50, -34)">
              <rect
                x="-34"
                y="-12"
                width="68"
                height="22"
                rx="11"
                fill={isDark ? "#18181B" : "#FFFFFF"}
                stroke="#EC4899"
                strokeWidth="1.6"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fontFamily="Poppins, sans-serif"
                fontSize="10"
                fontWeight="800"
                fill="#EC4899"
              >
                ¡Inocente!
              </text>
            </g>
          </motion.g>
        )}

        <motion.g
          animate={
            animate && isWiggle
              ? { rotate: [-7, 7, -6, 6, 0], y: [0, -5, 0, -4, 0] }
              : { rotate: 0, y: 0 }
          }
          transition={{ duration: 0.9, ease: "easeInOut" }}
        >
          <rect
            x="-28"
            y="-36"
            width="56"
            height="40"
            rx="8"
            fill="#EC4899"
            stroke="#BE185D"
            strokeWidth="1.3"
          />
          <rect x="-6" y="-36" width="12" height="40" fill="#FDE047" />
          <rect x="-28" y="-20" width="56" height="9" fill="#FDE047" />

          <circle cx="0" cy="-15.5" r="7.5" fill="#18181B" />
          <text
            x="0"
            y="-12"
            textAnchor="middle"
            fontFamily="Poppins, sans-serif"
            fontSize="10"
            fontWeight="800"
            fill="#FDE047"
          >
            ?
          </text>
        </motion.g>

        <g transform="translate(0, -38)">
          <motion.g
            animate={
              animate && isPop
                ? { x: -46, y: -12, rotate: -48 }
                : animate && isWiggle
                  ? { y: [0, -5, 0], rotate: [-4, 4, 0] }
                  : { x: 0, y: 0, rotate: 0 }
            }
            transition={{ type: "spring", stiffness: 200, damping: 14 }}
          >
            <rect
              x="-31"
              y="-8"
              width="62"
              height="12"
              rx="4.5"
              fill="#F472B6"
              stroke="#BE185D"
              strokeWidth="1.1"
            />
            <rect x="-6" y="-8" width="12" height="12" fill="#FDE047" />
          </motion.g>
        </g>
      </g>
    </svg>
  );
}

function SceneFinDeAno({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      {[
        { x: 42, y: 36, c: "#FDE047", d: 0 },
        { x: 178, y: 34, c: "#A78BFA", d: 0.9 },
        { x: 110, y: 24, c: "#34D399", d: 1.6 },
      ].map((fw, idx) => (
        <g key={idx} transform={`translate(${fw.x}, ${fw.y})`}>
          <motion.g
            animate={
              animate
                ? { scale: [0.25, 1.15, 1.3], opacity: [0, 1, 0] }
                : { opacity: 0.75 }
            }
            transition={{
              duration: 2.6,
              delay: fw.d,
              repeat: Infinity,
              ease: "easeOut",
            }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line
                key={a}
                x1="0"
                y1="-6"
                x2="0"
                y2="-17"
                stroke={fw.c}
                strokeWidth="2.2"
                strokeLinecap="round"
                transform={`rotate(${a})`}
              />
            ))}
          </motion.g>
        </g>
      ))}

      <g transform="translate(110, 92)">
        <circle
          cx="0"
          cy="0"
          r="34"
          fill={isDark ? "#18181B" : "#FFFFFF"}
          stroke="#FBBF24"
          strokeWidth="3.5"
        />
        <circle
          cx="0"
          cy="0"
          r="28"
          fill="none"
          stroke={isDark ? "#3F3F46" : "#E2E8F0"}
          strokeWidth="1.2"
        />

        {[0, 90, 180, 270].map((a) => (
          <line
            key={a}
            x1="0"
            y1="-25"
            x2="0"
            y2="-20"
            stroke="#FBBF24"
            strokeWidth="2.4"
            strokeLinecap="round"
            transform={`rotate(${a})`}
          />
        ))}

        <line
          x1="0"
          y1="0"
          x2="-4"
          y2="-14"
          stroke={isDark ? "#FFFFFF" : "#111111"}
          strokeWidth="3"
          strokeLinecap="round"
        />

        <motion.g
          animate={animate ? { rotate: [-42, 0, 0, -42] } : { rotate: 0 }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <line
            x1="0"
            y1="2"
            x2="0"
            y2="-21"
            stroke="#EF4444"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </motion.g>
        <circle cx="0" cy="0" r="3.2" fill="#FBBF24" />
        <text
          x="0"
          y="17"
          textAnchor="middle"
          fontFamily="Poppins, sans-serif"
          fontSize="9.5"
          fontWeight="800"
          fill="#FBBF24"
        >
          12:00
        </text>
      </g>

      {[
        { x: 46, coat: "#8B5CF6", hat: "#FBBF24", delay: 0 },
        { x: 174, coat: "#0EA5E9", hat: "#EC4899", delay: 0.4 },
      ].map((c, i) => (
        <g key={i} transform={`translate(${c.x}, 136)`}>
          <motion.g
            animate={animate ? { y: [0, -10, 0] } : {}}
            transition={{
              duration: 1.4,
              delay: c.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect x="-12" y="-32" width="24" height="26" rx="9" fill={c.coat} />
            <circle cx="0" cy="-44" r="12.5" fill={RIG_PALETTE.skinLight} />
            <path d="M-10 -53 L0 -72 L10 -53 Z" fill={c.hat} />
            <circle cx="0" cy="-73" r="3" fill="#FFFFFF" />
            <path
              d="M-6 -45 Q-4 -48 -2 -45 M2 -45 Q4 -48 6 -45"
              fill="none"
              stroke="#0F172A"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M-3 -39 Q0 -35 3 -39"
              fill="none"
              stroke="#9A3412"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

function SceneAnoNuevo({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      {[
        { x: 38, y: 34, c: "#FDE047", d: 0 },
        { x: 184, y: 38, c: "#8B5CF6", d: 0.8 },
      ].map((fw, idx) => (
        <g key={idx} transform={`translate(${fw.x}, ${fw.y})`}>
          <motion.g
            animate={
              animate
                ? { scale: [0.3, 1.15, 1.3], opacity: [0, 1, 0] }
                : { opacity: 0.8 }
            }
            transition={{
              duration: 2.8,
              delay: fw.d,
              repeat: Infinity,
              ease: "easeOut",
            }}
          >
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line
                key={a}
                x1="0"
                y1="-5"
                x2="0"
                y2="-15"
                stroke={fw.c}
                strokeWidth="2.2"
                strokeLinecap="round"
                transform={`rotate(${a})`}
              />
            ))}
          </motion.g>
        </g>
      ))}

      <g transform="translate(110, 82)">
        <motion.g
          animate={animate ? { y: [0, -4, 0] } : {}}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="-76"
            y="-36"
            width="152"
            height="72"
            rx="18"
            fill={isDark ? "#141418" : "#FFFFFF"}
            stroke="#FBBF24"
            strokeWidth="2.2"
          />
          <text
            x="0"
            y="-12"
            textAnchor="middle"
            fontFamily="Poppins, sans-serif"
            fontSize="11.5"
            fontWeight="700"
            letterSpacing="1.2"
            fill="#8B5CF6"
          >
            ¡BIENVENIDO!
          </text>
          <text
            x="0"
            y="21"
            textAnchor="middle"
            fontFamily="Poppins, sans-serif"
            fontSize="32"
            fontWeight="800"
            fill={isDark ? "#FEF08A" : "#121216"}
          >
            2027
          </text>
        </motion.g>

        {[
          { x: -72, y: -32, d: 0 },
          { x: 72, y: -28, d: 0.6 },
          { x: -64, y: 34, d: 1.1 },
          { x: 66, y: 32, d: 1.5 },
        ].map((s, si) => (
          <motion.path
            key={si}
            d={`M${s.x} ${s.y - 7} L${s.x + 2} ${s.y - 2} L${s.x + 7} ${s.y} L${s.x + 2} ${s.y + 2} L${s.x} ${s.y + 7} L${s.x - 2} ${s.y + 2} L${s.x - 7} ${s.y} L${s.x - 2} ${s.y - 2} Z`}
            fill="#FDE047"
            animate={
              animate
                ? { scale: [0.7, 1.2, 0.7], opacity: [0.4, 1, 0.4] }
                : { opacity: 0.9 }
            }
            transition={{ duration: 2.2, delay: s.d, repeat: Infinity }}
          />
        ))}
      </g>
    </svg>
  );
}

function SceneReyesMagos({ animate, isDark }) {
  const kings = [
    {
      x: 48,
      cloak: "#7C3AED",
      crown: "#FDE047",
      skin: RIG_PALETTE.skinLight,
      camel: "#D97706",
      delay: 0,
    },
    {
      x: 110,
      cloak: "#0EA5E9",
      crown: "#FBBF24",
      skin: RIG_PALETTE.skinWarm,
      camel: "#B45309",
      delay: 0.35,
    },
    {
      x: 170,
      cloak: "#EF4444",
      crown: "#FDE047",
      skin: "#8D5524",
      camel: "#C26D1F",
      delay: 0.7,
    },
  ];

  return (
    <svg
      viewBox="0 0 220 150"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <defs>
        <radialGradient id="reyesStarGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform="translate(184, 26)">
        <motion.g
          animate={animate ? { scale: [0.92, 1.16, 0.92] } : {}}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="0" cy="0" r="22" fill="url(#reyesStarGlow)" />
          <path
            d="M-28 12 Q-12 6 0 0"
            stroke="#FEF08A"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z"
            fill="#FEF08A"
          />
        </motion.g>
      </g>

      <path
        d="M8 136 Q66 122 118 130 Q172 138 214 128 L214 144 L8 144 Z"
        fill={isDark ? "#27272A" : "#E2E8F0"}
        opacity="0.72"
      />

      {kings.map((k, idx) => (
        <g key={idx} transform={`translate(${k.x}, 128)`}>
          <motion.g
            animate={
              animate ? { y: [0, -4, 0], rotate: [-1.8, 1.8, -1.8] } : {}
            }
            transition={{
              duration: 2.2,
              delay: k.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <g transform="translate(-11, -18)">
              <motion.line
                x1="0"
                y1="0"
                x2="0"
                y2="18"
                stroke={k.camel}
                strokeWidth="3.6"
                strokeLinecap="round"
                animate={animate ? { rotate: [-12, 12, -12] } : {}}
                transition={{ duration: 1.6, delay: k.delay, repeat: Infinity }}
              />
            </g>
            <g transform="translate(10, -18)">
              <motion.line
                x1="0"
                y1="0"
                x2="0"
                y2="18"
                stroke={k.camel}
                strokeWidth="3.6"
                strokeLinecap="round"
                animate={animate ? { rotate: [12, -12, 12] } : {}}
                transition={{ duration: 1.6, delay: k.delay, repeat: Infinity }}
              />
            </g>

            <ellipse cx="0" cy="-24" rx="18" ry="10" fill={k.camel} />
            <circle cx="-1" cy="-32" r="8.5" fill={k.camel} />
            <path
              d="M13 -26 Q22 -28 24 -40"
              fill="none"
              stroke={k.camel}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <ellipse cx="26" cy="-42" rx="6.5" ry="4.2" fill={k.camel} />
            <circle cx="27.5" cy="-43" r="1.2" fill="#0F172A" />

            <path d="M-11 -32 H11 L8 -18 H-8 Z" fill={k.cloak} opacity="0.88" />

            <g transform="translate(-1, -40)">
              <path d="M-9 6 C-9 -8, 9 -8, 9 6 Z" fill={k.cloak} />
              <circle cx="0" cy="-10" r="7.2" fill={k.skin} />

              <path d="M-6 -16 L-5 -22 L0 -18 L5 -22 L6 -16 Z" fill={k.crown} />

              <rect
                x="6"
                y="-4"
                width="9"
                height="8"
                rx="2"
                fill="#FDE047"
                stroke="#B45309"
                strokeWidth="0.9"
              />
            </g>
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

const SCENE_MAP = {
  preparacion: ScenePreparacion,
  velitas: SceneVelitas,
  taller: SceneTaller,
  novenas: SceneNovenas,
  nochebuena: SceneNochebuena,
  navidad: SceneNavidad,
  inocentes: SceneInocentes,
  findeano: SceneFinDeAno,
  anonuevo: SceneAnoNuevo,
  reyes: SceneReyesMagos,
};

export function ColombiaCelebrationScene({
  phaseId = "preparacion",
  animate = true,
  isDark = false,
  width = 210,
  className,
  style,
}) {
  const SceneComp = SCENE_MAP[phaseId] || ScenePreparacion;

  return (
    <SceneWrap
      className={className}
      style={{ width, maxWidth: "100%", ...style }}
      aria-hidden="true"
      data-colombia-celebration={phaseId}
    >
      <SceneComp animate={animate} isDark={isDark} />
    </SceneWrap>
  );
}

const SceneWrap = styled.div`
  position: relative;
  display: inline-flex;
  align-items: flex-end;
  justify-content: center;
  flex-shrink: 0;
  pointer-events: none;
  user-select: none;
`;
