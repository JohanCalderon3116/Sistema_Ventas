import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../../context/ChristmasContext";
import {
  DuolingoEyes,
  ExpressiveBrows,
  VisemeMouth,
} from "../../characters/rig/CharacterPrimitives";
import {
  RIG_PALETTE,
  SPRING_BOUNCY,
  SPRING_SECONDARY,
} from "../../characters/rig/motionPhysics";
import {
  useBeatSequence,
  useNaturalBlink,
} from "../../characters/rig/useCharacterRig";

function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function resolveModuleKey(moduleObj, explicitKey) {
  if (explicitKey) return explicitKey;
  const link = normalizeText(moduleObj?.link || "");
  const name = normalizeText(moduleObj?.nombre || "");
  const combined = `${link} ${name}`;

  if (combined.includes("proveedor")) return "proveedores";
  if (combined.includes("cliente")) return "clientes";
  if (combined.includes("sucursal") && combined.includes("caja"))
    return "sucursales";
  if (combined.includes("sucursal")) return "sucursales";
  if (
    combined.includes("movimientosanticipo") ||
    (combined.includes("movimiento") && combined.includes("anticipo"))
  )
    return "movimientosanticipos";
  if (combined.includes("movimientoscaja") || combined.includes("movimientos"))
    return "movimientoscaja";
  if (combined.includes("caja")) return "cajas";
  if (combined.includes("metodo") || combined.includes("pago"))
    return "metodospago";
  if (combined.includes("almacen")) return "almacenes";
  if (combined.includes("categoria")) return "categorias";
  if (combined.includes("producto")) return "productos";
  if (combined.includes("empresa")) return "empresa";
  if (combined.includes("usuario") || combined.includes("personal"))
    return "usuarios";
  if (combined.includes("ticket")) return "ticket";
  if (combined.includes("impresora")) return "impresoras";
  if (
    combined.includes("serealiz") ||
    combined.includes("serializ") ||
    combined.includes("comprobante")
  )
    return "serealizacion";
  if (combined.includes("credito")) return "creditos";
  return "default";
}

const PRODUCT_BOX_BEATS = [
  { id: "rest", durationMs: 1200 },
  { id: "squash", durationMs: 420 },
  { id: "open", durationMs: 2200 },
  { id: "close", durationMs: 700 },
];

const WAREHOUSE_ELF_BEATS = [
  { id: "hide", durationMs: 1400 },
  { id: "peek", durationMs: 1500 },
  { id: "wave", durationMs: 2000 },
  { id: "duck", durationMs: 800 },
];

function IconProveedores({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <defs>
        <linearGradient id="cfgHeadlight" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse
        cx="76"
        cy="103"
        rx="56"
        ry="6.5"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.28"}
      />
      {animate && (
        <motion.g
          animate={{ x: [22, -26], opacity: [0, 0.7, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        >
          <line
            x1="20"
            y1="106"
            x2="36"
            y2="106"
            stroke={isDark ? "#52525B" : "#CBD5E1"}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1="88"
            y1="108"
            x2="106"
            y2="108"
            stroke={isDark ? "#52525B" : "#CBD5E1"}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </motion.g>
      )}

      {animate &&
        [0, 0.55].map((delay, idx) => (
          <motion.circle
            key={idx}
            cx="18"
            cy="83"
            r="5.5"
            fill={isDark ? "#E2E8F0" : "#CBD5E1"}
            animate={{
              x: [0, -18],
              y: [0, -10],
              opacity: [0.8, 0],
              scale: [0.55, 1.5],
            }}
            transition={{
              duration: 1.5,
              delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        ))}

      <motion.g
        animate={
          animate ? { y: [0, -3.5, 0, -2, 0], rotate: [-0.8, 0.9, -0.8] } : {}
        }
        transition={{ duration: 1.45, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M132 76 L154 66 L154 88 L132 82 Z" fill="url(#cfgHeadlight)" />

        <g transform="translate(56, 40)">
          <motion.g
            animate={
              animate ? { y: [0, -4.5, 0], rotate: [-2.5, 2.5, -2.5] } : {}
            }
            transition={{
              duration: 1.45,
              delay: 0.14,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect
              x="-25"
              y="-19"
              width="22"
              height="22"
              rx="4.5"
              fill="#8B5CF6"
              stroke="#6D28D9"
              strokeWidth="1.2"
            />
            <rect x="-16.5" y="-19" width="5" height="22" fill="#FDE047" />
            <path
              d="M-14 -19 C-19 -26 -24 -20 -17 -18 Z M-14 -19 C-9 -26 -4 -20 -11 -18 Z"
              fill="#FDE047"
            />

            <rect
              x="-1"
              y="-14"
              width="20"
              height="17"
              rx="4"
              fill="#10B981"
              stroke="#047857"
              strokeWidth="1.2"
            />
            <rect x="6.5" y="-14" width="4.5" height="17" fill="#FFFFFF" />

            <rect
              x="-11"
              y="-31"
              width="16"
              height="13"
              rx="3.5"
              fill="#F59E0B"
              stroke="#B45309"
              strokeWidth="1.1"
            />
            <rect x="-4.5" y="-31" width="3.5" height="13" fill="#EF4444" />
          </motion.g>
        </g>

        <rect
          x="24"
          y="40"
          width="66"
          height="47"
          rx="9"
          fill="#EF4444"
          stroke="#991B1B"
          strokeWidth="1.4"
        />

        <path
          d="M24 72 H90 V78 A9 9 0 0 1 81 87 H33 A9 9 0 0 1 24 78 Z"
          fill="#DC2626"
        />

        <line
          x1="32"
          y1="45"
          x2="80"
          y2="45"
          stroke="#FCA5A5"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.65"
        />

        <rect x="24" y="56" width="66" height="9" fill="#FBBF24" />
        <circle
          cx="57"
          cy="60.5"
          r="8.5"
          fill="#7C3AED"
          stroke="#FEF08A"
          strokeWidth="1.6"
        />
        <path
          d="M57 55 L58.6 59 L62.5 60.5 L58.6 62 L57 66 L55.4 62 L51.5 60.5 L55.4 59 Z"
          fill="#FEF08A"
        />

        <path
          d="M90 48 H116 C123 48 128 54 131 65 L133 70 V87 H90 Z"
          fill="#16A34A"
          stroke="#14532D"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M90 73 H133 V87 H90 Z" fill="#15803D" />

        <path
          d="M96 54 H114 C118 54 121 58 124 66 H96 Z"
          fill="#BAE6FD"
          stroke="#0284C7"
          strokeWidth="1"
        />
        <path
          d="M101 55 L107 55 L101 65 L97 65 Z"
          fill="#FFFFFF"
          opacity="0.72"
        />

        <circle
          cx="131"
          cy="79"
          r="3.6"
          fill="#FEF08A"
          stroke="#D97706"
          strokeWidth="1"
        />
        <rect
          x="21"
          y="83"
          width="115"
          height="6.5"
          rx="3.2"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="1"
        />
      </motion.g>

      {[46, 110].map((wx, i) => (
        <g key={i} transform={`translate(${wx}, 90)`}>
          <motion.g
            animate={animate ? { rotate: 360 } : {}}
            transition={{ duration: 1.65, repeat: Infinity, ease: "linear" }}
          >
            <circle
              cx="0"
              cy="0"
              r="13"
              fill="#1E293B"
              stroke="#475569"
              strokeWidth="1.8"
            />
            <circle
              cx="0"
              cy="0"
              r="7.5"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="1.2"
            />
            <line
              x1="-6.5"
              y1="0"
              x2="6.5"
              y2="0"
              stroke="#78350F"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="-6.5"
              x2="0"
              y2="6.5"
              stroke="#78350F"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="2.6" fill="#FEF9C3" />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

function IconSucursales({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="105"
        rx="60"
        ry="6.5"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />

      {animate &&
        [0, 0.9].map((d, i) => (
          <motion.circle
            key={i}
            cx="114"
            cy="24"
            r="4.5"
            fill={isDark ? "#CBD5E1" : "#94A3B8"}
            animate={{
              y: [0, -18],
              x: [0, 7],
              opacity: [0.65, 0],
              scale: [0.6, 1.5],
            }}
            transition={{
              duration: 2.6,
              delay: d,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        ))}

      <g transform="translate(36, 102)">
        <rect
          x="-21"
          y="-50"
          width="42"
          height="50"
          rx="6"
          fill={isDark ? "#1F2937" : "#E2E8F0"}
          stroke={isDark ? "#475569" : "#94A3B8"}
          strokeWidth="1.4"
        />
        <path
          d="M-24 -50 H24 L19 -62 H-19 Z"
          fill="#7C3AED"
          stroke="#5B21B6"
          strokeWidth="1.2"
        />

        <path
          d="M-20 -62 C-12 -68 12 -68 20 -62 C12 -58 -12 -58 -20 -62 Z"
          fill="#F8FAFC"
        />
        <motion.rect
          x="-13"
          y="-36"
          width="26"
          height="19"
          rx="3.5"
          fill="#FEF08A"
          stroke="#F59E0B"
          strokeWidth="1.2"
          animate={animate ? { opacity: [0.7, 1, 0.7] } : { opacity: 0.9 }}
          transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
        />
        <line
          x1="0"
          y1="-36"
          x2="0"
          y2="-17"
          stroke="#D97706"
          strokeWidth="1.3"
          opacity="0.6"
        />
        <rect x="-7" y="-13" width="14" height="13" rx="2" fill="#8B5CF6" />
      </g>

      <g transform="translate(94, 102)">
        <rect x="14" y="-79" width="12" height="20" rx="2.5" fill="#B91C1C" />

        <rect
          x="-36"
          y="-62"
          width="72"
          height="62"
          rx="7"
          fill={isDark ? "#18181B" : "#FFFFFF"}
          stroke={isDark ? "#52525B" : "#CBD5E1"}
          strokeWidth="1.5"
        />

        <path
          d="M-41 -60 H41 L35 -77 H-35 Z"
          fill="#EF4444"
          stroke="#B91C1C"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {[-25, -5, 15].map((ax) => (
          <rect
            key={ax}
            x={ax}
            y="-76"
            width="10"
            height="16"
            fill="#FFFFFF"
            opacity="0.92"
          />
        ))}

        <path
          d="M-36 -76 C-22 -84 22 -84 36 -76 C24 -71 -24 -71 -36 -76 Z"
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth="0.9"
        />

        {[-30, -15, 0, 15, 30].map((lx, idx) => (
          <g key={idx} transform={`translate(${lx}, -59)`}>
            <motion.circle
              cx="0"
              cy="2"
              r="5.5"
              fill={idx % 2 === 0 ? "#FDE047" : "#34D399"}
              animate={
                animate
                  ? { opacity: [0.12, 0.45, 0.12], scale: [0.8, 1.25, 0.8] }
                  : { opacity: 0.25 }
              }
              transition={{
                duration: 2.2,
                delay: idx * 0.28,
                repeat: Infinity,
              }}
            />
            <circle
              cx="0"
              cy="2"
              r="2.6"
              fill={idx % 2 === 0 ? "#FEF08A" : "#34D399"}
            />
          </g>
        ))}

        <rect
          x="-28"
          y="-44"
          width="32"
          height="27"
          rx="4"
          fill="#FEF3C7"
          stroke="#F59E0B"
          strokeWidth="1.3"
        />
        <path
          d="M-12 -40 L-4 -29 H-8 L-2 -20 H-22 L-16 -29 H-20 Z"
          fill="#16A34A"
        />
        <circle cx="-12" cy="-41" r="2.2" fill="#F59E0B" />
        <circle cx="-14" cy="-26" r="1.4" fill="#EF4444" />
        <circle cx="-9" cy="-24" r="1.4" fill="#8B5CF6" />

        <rect
          x="10"
          y="-44"
          width="19"
          height="44"
          rx="3.5"
          fill="#16A34A"
          stroke="#15803D"
          strokeWidth="1.2"
        />
        <circle
          cx="19.5"
          cy="-28"
          r="5"
          fill="none"
          stroke="#22C55E"
          strokeWidth="2.6"
        />
        <circle cx="19.5" cy="-23.5" r="1.6" fill="#EF4444" />
        <circle cx="25.5" cy="-18" r="1.8" fill="#FDE047" />
      </g>
    </svg>
  );
}

function IconCajas({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="104"
        rx="50"
        ry="6.5"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />
      <g transform="translate(78, 98)">
        <motion.g
          animate={animate ? { y: [0, 4.5, 0] } : {}}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="-42"
            y="-22"
            width="84"
            height="22"
            rx="6"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="1.4"
          />
          <rect x="-42" y="-9" width="84" height="9" rx="4" fill="#DC2626" />
          <rect
            x="-12"
            y="-14"
            width="24"
            height="6"
            rx="3"
            fill="#FDE047"
            stroke="#B45309"
            strokeWidth="1"
          />
        </motion.g>

        <path
          d="M-38 -22 L-29 -54 H29 L38 -22 Z"
          fill={isDark ? "#27272A" : "#334155"}
          stroke={isDark ? "#52525B" : "#1E293B"}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M-34 -24 L-26 -51 H-6 L-12 -24 Z"
          fill="#FFFFFF"
          opacity="0.06"
        />

        {[
          [-16, -43, "#CBD5E1"],
          [-6, -43, "#CBD5E1"],
          [4, -43, "#CBD5E1"],
          [15, -43, "#FBBF24"],
          [-16, -34, "#94A3B8"],
          [-6, -34, "#94A3B8"],
          [4, -34, "#94A3B8"],
          [15, -34, "#10B981"],
        ].map(([bx, by, bc], i) => (
          <rect
            key={i}
            x={bx - 3.6}
            y={by - 3}
            width="7.2"
            height="5.5"
            rx="1.6"
            fill={bc}
          />
        ))}

        <g transform="translate(-16, -54)">
          <motion.g
            animate={animate ? { y: [4, -9, 4] } : {}}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <path
              d="M-11 0 V-22 L-5.5 -18.5 L0 -22 L5.5 -18.5 L11 -22 V0 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1.1"
            />
            <line
              x1="-6"
              y1="-13"
              x2="6"
              y2="-13"
              stroke="#8B5CF6"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="-6"
              y1="-7.5"
              x2="3"
              y2="-7.5"
              stroke="#94A3B8"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </motion.g>
        </g>

        <rect x="8" y="-66" width="9" height="12" fill="#64748B" />
        <rect
          x="-3"
          y="-88"
          width="40"
          height="24"
          rx="5.5"
          fill="#0F172A"
          stroke="#FBBF24"
          strokeWidth="1.8"
        />
        <motion.text
          x="17"
          y="-72"
          textAnchor="middle"
          fontFamily="Poppins, sans-serif"
          fontSize="11"
          fontWeight="800"
          fill="#34D399"
          animate={animate ? { opacity: [0.6, 1, 0.6] } : { opacity: 1 }}
          transition={{ duration: 2.2, repeat: Infinity }}
        >
          $ POS
        </motion.text>
        <g transform="translate(35, -86)">
          <ellipse
            cx="-4.5"
            cy="0"
            rx="5.5"
            ry="2.8"
            fill="#16A34A"
            transform="rotate(-24 -4.5 0)"
          />
          <ellipse
            cx="4.5"
            cy="0"
            rx="5.5"
            ry="2.8"
            fill="#22C55E"
            transform="rotate(24 4.5 0)"
          />
          <circle cx="0" cy="1.2" r="2.8" fill="#EF4444" />
        </g>
      </g>
    </svg>
  );
}

function IconMetodosPago({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <defs>
        <linearGradient id="cfgCardViolet" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id="cfgCardEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <clipPath id="cfgCardClip">
          <rect x="-42" y="-26" width="84" height="52" rx="9" />
        </clipPath>
      </defs>

      <ellipse
        cx="78"
        cy="103"
        rx="48"
        ry="6"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.48" : "0.24"}
      />

      <g transform="translate(64, 54) rotate(-13)">
        <motion.g
          animate={animate ? { y: [0, -3.5, 0] } : {}}
          transition={{
            duration: 3.4,
            delay: 0.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <rect
            x="-40"
            y="-25"
            width="80"
            height="50"
            rx="8.5"
            fill="url(#cfgCardEmerald)"
            stroke="#047857"
            strokeWidth="1.2"
          />
          <rect
            x="-40"
            y="-12"
            width="80"
            height="9"
            fill="#064E3B"
            opacity="0.52"
          />
          <rect
            x="-30"
            y="6"
            width="24"
            height="5"
            rx="2.5"
            fill="#A7F3D0"
            opacity="0.7"
          />
        </motion.g>
      </g>

      <g transform="translate(84, 65) rotate(5)">
        <motion.g
          animate={animate ? { y: [0, -4.5, 0] } : {}}
          transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="-42"
            y="-26"
            width="84"
            height="52"
            rx="9"
            fill="url(#cfgCardViolet)"
            stroke="#C4B5FD"
            strokeWidth="1.4"
          />

          {animate && (
            <g clipPath="url(#cfgCardClip)">
              <motion.rect
                x="-70"
                y="-36"
                width="24"
                height="90"
                fill="#FFFFFF"
                opacity="0.24"
                transform="rotate(24)"
                animate={{ x: [-70, 96] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  ease: "easeInOut",
                }}
              />
            </g>
          )}

          <rect
            x="-32"
            y="-8"
            width="15"
            height="11.5"
            rx="2.8"
            fill="#FDE047"
            stroke="#D97706"
            strokeWidth="1"
          />
          <line
            x1="-32"
            y1="-2.2"
            x2="-17"
            y2="-2.2"
            stroke="#B45309"
            strokeWidth="0.9"
          />
          <line
            x1="-24.5"
            y1="-8"
            x2="-24.5"
            y2="3.5"
            stroke="#B45309"
            strokeWidth="0.9"
          />

          <rect
            x="-32"
            y="11"
            width="26"
            height="4.2"
            rx="2"
            fill="#FFFFFF"
            opacity="0.82"
          />
          <rect
            x="0"
            y="11"
            width="18"
            height="4.2"
            rx="2"
            fill="#FDE047"
            opacity="0.92"
          />

          <motion.g
            animate={animate ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.85 }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <path
              d="M22 -12 Q28 -6 22 0"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M27 -15 Q35 -6 27 3"
              fill="none"
              stroke="#FEF08A"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </motion.g>

          <path
            d="M-36 -25 C-43 -32 -47 -24 -39 -22 Z M-36 -25 C-29 -32 -25 -24 -33 -22 Z"
            fill="#EF4444"
          />
          <circle cx="-36" cy="-24" r="2.4" fill="#FDE047" />
        </motion.g>
      </g>

      {[
        { x: 26, y: 28, c: "#FDE047", d: 0 },
        { x: 132, y: 32, c: "#34D399", d: 0.7 },
        { x: 128, y: 94, c: "#FDE047", d: 1.4 },
      ].map((s, i) => (
        <motion.path
          key={i}
          d={`M${s.x} ${s.y - 8} L${s.x + 2.2} ${s.y - 2.2} L${s.x + 8} ${s.y} L${s.x + 2.2} ${s.y + 2.2} L${s.x} ${s.y + 8} L${s.x - 2.2} ${s.y + 2.2} L${s.x - 8} ${s.y} L${s.x - 2.2} ${s.y - 2.2} Z`}
          fill={s.c}
          animate={
            animate
              ? { scale: [0.45, 1.22, 0.45], opacity: [0.25, 1, 0.25] }
              : { opacity: 0.9 }
          }
          transition={{
            duration: 2.3,
            delay: s.d,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </svg>
  );
}

function IconAlmacenes({ animate, isDark }) {
  const isBlinking = useNaturalBlink(animate, 11);
  const { beat } = useBeatSequence(WAREHOUSE_ELF_BEATS, true, animate);
  const isUp = beat === "peek" || beat === "wave";
  const isWaving = beat === "wave";

  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="106"
        rx="56"
        ry="6"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />

      <rect
        x="22"
        y="22"
        width="112"
        height="82"
        rx="7"
        fill={isDark ? "#18181B" : "#F8FAFC"}
        stroke={isDark ? "#52525B" : "#94A3B8"}
        strokeWidth="2.2"
      />
      <line
        x1="22"
        y1="50"
        x2="134"
        y2="50"
        stroke={isDark ? "#52525B" : "#94A3B8"}
        strokeWidth="3"
      />
      <line
        x1="22"
        y1="77"
        x2="134"
        y2="77"
        stroke={isDark ? "#52525B" : "#94A3B8"}
        strokeWidth="3"
      />

      <g transform="translate(78, 50)">
        <motion.g
          animate={
            animate
              ? { y: isUp ? -4 : 10, scaleY: isUp ? 1.03 : 0.96 }
              : { y: -3 }
          }
          transition={SPRING_BOUNCY}
        >
          <path
            d="M-14 -16 Q-25 -22 -24 -14 Q-20 -8 -14 -10 Z"
            fill={RIG_PALETTE.skinLightShade}
          />
          <path
            d="M14 -16 Q25 -22 24 -14 Q20 -8 14 -10 Z"
            fill={RIG_PALETTE.skinLight}
          />

          <rect
            x="-15"
            y="-26"
            width="30"
            height="25"
            rx="12"
            fill={RIG_PALETTE.skinLight}
          />

          <g transform="translate(0, -14) scale(0.56)">
            <DuolingoEyes
              spacing={17}
              eyeWidth={11}
              eyeHeight={14.5}
              pupilRadius={4.0}
              isBlinking={isBlinking}
              gaze={isWaving ? { x: 0, y: -0.5 } : { x: 1.5, y: 0 }}
              mood={isWaving ? "happy" : "normal"}
              eyelidColor={RIG_PALETTE.skinLight}
            />
          </g>
          <ellipse
            cx="-9.5"
            cy="-9"
            rx="3"
            ry="1.8"
            fill={RIG_PALETTE.cheekBlush}
            opacity="0.65"
          />
          <ellipse
            cx="9.5"
            cy="-9"
            rx="3"
            ry="1.8"
            fill={RIG_PALETTE.cheekBlush}
            opacity="0.65"
          />
          <g transform="translate(0, -6) scale(0.5)">
            <VisemeMouth viseme={isWaving ? "bigSmile" : "smile"} y={0} />
          </g>

          <path
            d="M-16 -24 C-12 -39 4 -44 15 -34 L24 -39 C20 -30 17 -26 16 -24 Z"
            fill="#16A34A"
          />
          <circle
            cx="24"
            cy="-39"
            r="3.8"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="0.9"
          />
          <path
            d="M-17 -25 H17 L14 -19 L7 -23 L0 -19 L-7 -23 L-14 -19 Z"
            fill="#EF4444"
          />

          {isWaving && (
            <g transform="translate(18, -6)">
              <motion.g
                animate={{ rotate: [-18, 22, -18] }}
                transition={{
                  duration: 0.75,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <circle
                  cx="0"
                  cy="-4"
                  r="4.5"
                  fill={RIG_PALETTE.skinLight}
                  stroke={RIG_PALETTE.skinLightShade}
                  strokeWidth="0.9"
                />
              </motion.g>
            </g>
          )}
        </motion.g>
      </g>

      <rect
        x="29"
        y="29"
        width="24"
        height="19"
        rx="3.5"
        fill="#8B5CF6"
        stroke="#6D28D9"
        strokeWidth="1.1"
      />
      <rect x="39" y="29" width="4.5" height="19" fill="#FDE047" />
      <rect
        x="103"
        y="30"
        width="24"
        height="18"
        rx="3.5"
        fill="#F59E0B"
        stroke="#B45309"
        strokeWidth="1.1"
      />
      <rect x="113" y="30" width="4.5" height="18" fill="#FFFFFF" />

      <rect
        x="29"
        y="56"
        width="30"
        height="19"
        rx="3.5"
        fill="#EF4444"
        stroke="#B91C1C"
        strokeWidth="1.1"
      />
      <rect x="41.5" y="56" width="5" height="19" fill="#FDE047" />
      <rect
        x="65"
        y="57"
        width="24"
        height="18"
        rx="3.5"
        fill="#10B981"
        stroke="#047857"
        strokeWidth="1.1"
      />
      <rect x="75" y="57" width="4" height="18" fill="#FFFFFF" />
      <rect
        x="95"
        y="56"
        width="32"
        height="19"
        rx="3.5"
        fill="#0EA5E9"
        stroke="#0369A1"
        strokeWidth="1.1"
      />
      <rect x="108" y="56" width="5" height="19" fill="#FEF08A" />

      <rect
        x="30"
        y="83"
        width="26"
        height="19"
        rx="3.5"
        fill="#EC4899"
        stroke="#BE185D"
        strokeWidth="1.1"
      />
      <rect
        x="62"
        y="83"
        width="34"
        height="19"
        rx="3.5"
        fill="#D97706"
        stroke="#92400E"
        strokeWidth="1.1"
      />
      <rect x="75" y="88" width="10" height="6" rx="1.5" fill="#FEF3C7" />
      <rect
        x="102"
        y="83"
        width="24"
        height="19"
        rx="3.5"
        fill="#7C3AED"
        stroke="#5B21B6"
        strokeWidth="1.1"
      />
    </svg>
  );
}

function IconCategorias({ animate, isDark }) {
  const boxes = [
    { x: 38, w: 32, h: 34, c: "#EF4444", shade: "#B91C1C", r: "#FDE047", d: 0 },
    {
      x: 78,
      w: 38,
      h: 46,
      c: "#8B5CF6",
      shade: "#6D28D9",
      r: "#FFFFFF",
      d: 0.45,
    },
    {
      x: 118,
      w: 30,
      h: 30,
      c: "#10B981",
      shade: "#047857",
      r: "#FBBF24",
      d: 0.9,
    },
  ];

  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="104"
        rx="58"
        ry="6.5"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />
      {boxes.map((b, i) => (
        <g key={i} transform={`translate(${b.x}, 99)`}>
          <motion.g
            animate={
              animate
                ? {
                    y: [0, 2, -12, 0],
                    scaleX: [1, 1.09, 0.93, 1],
                    scaleY: [1, 0.91, 1.09, 1],
                  }
                : {}
            }
            transition={{
              duration: 2.6,
              delay: b.d,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect
              x={-b.w / 2}
              y={-b.h}
              width={b.w}
              height={b.h}
              rx="6"
              fill={b.c}
              stroke={b.shade}
              strokeWidth="1.3"
            />
            <rect
              x={-b.w / 2}
              y={-b.h}
              width={b.w * 0.34}
              height={b.h}
              rx="4"
              fill={b.shade}
              opacity="0.28"
            />

            <rect
              x={-b.w / 2 - 2}
              y={-b.h - 3}
              width={b.w + 4}
              height="9"
              rx="3.5"
              fill={b.c}
              stroke={b.shade}
              strokeWidth="1.1"
            />

            <rect
              x="-3.8"
              y={-b.h - 3}
              width="7.6"
              height={b.h + 3}
              fill={b.r}
            />
            <rect
              x={-b.w / 2}
              y={-b.h * 0.52}
              width={b.w}
              height="6"
              fill={b.r}
            />

            <path
              d={`M0 ${-b.h - 3} C-9 ${-b.h - 14} -15 ${-b.h - 5} -6 ${-b.h - 2} Z M0 ${-b.h - 3} C9 ${-b.h - 14} 15 ${-b.h - 5} 6 ${-b.h - 2} Z`}
              fill={b.r}
            />
            <circle cx="0" cy={-b.h - 3} r="3" fill={b.shade} />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

function IconProductos({ animate, isDark }) {
  const { beat } = useBeatSequence(PRODUCT_BOX_BEATS, true, animate);
  const isSquash = beat === "squash";
  const isOpen = beat === "open";

  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="104"
        rx="46"
        ry="6.5"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />
      <g transform="translate(78, 98)">
        {isOpen && animate && (
          <motion.g
            initial={{ y: -28, scale: 0.4, opacity: 0 }}
            animate={{ y: -62, scale: [0.6, 1.15, 1], opacity: [0, 1, 1] }}
            transition={SPRING_BOUNCY}
          >
            <path
              d="M-24 18 L-10 -24 H10 L24 18 Z"
              fill="#FEF08A"
              opacity={isDark ? "0.22" : "0.35"}
            />

            <path
              d="M0 -15 L4.5 -4.5 L15 0 L4.5 4.5 L0 15 L-4.5 4.5 L-15 0 L-4.5 -4.5 Z"
              fill="#FDE047"
              stroke="#D97706"
              strokeWidth="1.2"
            />
            <circle cx="-22" cy="4" r="4" fill="#34D399" />
            <circle cx="22" cy="0" r="4.2" fill="#A78BFA" />
            <circle cx="-12" cy="-14" r="3" fill="#38BDF8" />
            <circle cx="14" cy="-16" r="3" fill="#FB7185" />
          </motion.g>
        )}

        <motion.g
          animate={
            animate
              ? isSquash
                ? { scaleX: 1.14, scaleY: 0.85, y: 4 }
                : isOpen
                  ? { scaleX: 0.96, scaleY: 1.05, y: -2 }
                  : { scaleX: 1, scaleY: 1, y: 0 }
              : {}
          }
          transition={SPRING_BOUNCY}
        >
          <rect
            x="-31"
            y="-44"
            width="62"
            height="44"
            rx="8"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="1.5"
          />
          <rect
            x="-31"
            y="-44"
            width="20"
            height="44"
            rx="5"
            fill="#D97706"
            opacity="0.35"
          />
          <rect x="-6.5" y="-44" width="13" height="44" fill="#EF4444" />
          <rect x="-31" y="-24" width="62" height="8" fill="#EF4444" />

          <g transform="translate(24, -34) rotate(16)">
            <rect
              x="0"
              y="0"
              width="14"
              height="9"
              rx="2.5"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            <circle cx="3.2" cy="4.5" r="1.4" fill="#EF4444" />
          </g>
        </motion.g>

        <g transform="translate(-34, -44)">
          <motion.g
            animate={
              animate
                ? isOpen
                  ? { rotate: -48, y: -5 }
                  : isSquash
                    ? { rotate: 0, y: 4 }
                    : { rotate: 0, y: 0 }
                : { rotate: -20 }
            }
            transition={SPRING_SECONDARY}
          >
            <rect
              x="0"
              y="-12"
              width="68"
              height="13"
              rx="5"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="1.3"
            />
            <rect x="27.5" y="-12" width="13" height="13" fill="#EF4444" />
            <path
              d="M34 -12 C24 -25 16 -16 26 -11 Z M34 -12 C44 -25 52 -16 42 -11 Z"
              fill="#EF4444"
            />
            <circle cx="34" cy="-12" r="3.6" fill="#B91C1C" />
          </motion.g>
        </g>
      </g>
    </svg>
  );
}

function IconEmpresa({ animate, isDark }) {
  const windows = [
    { x: 60, y: 40, d: 0 },
    { x: 82, y: 40, d: 0.7 },
    { x: 60, y: 56, d: 1.3 },
    { x: 82, y: 56, d: 0.35 },
    { x: 60, y: 72, d: 1.0 },
    { x: 82, y: 72, d: 1.6 },
  ];

  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <defs>
        <radialGradient id="cfgSkyAura" cx="50%" cy="40%" r="50%">
          <stop
            offset="0%"
            stopColor="#8B5CF6"
            stopOpacity={isDark ? "0.28" : "0.14"}
          />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="78" cy="54" r="52" fill="url(#cfgSkyAura)" />
      <ellipse
        cx="78"
        cy="105"
        rx="58"
        ry="6"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />

      <rect
        x="22"
        y="52"
        width="28"
        height="51"
        rx="5"
        fill={isDark ? "#27272A" : "#94A3B8"}
        stroke={isDark ? "#3F3F46" : "#64748B"}
        strokeWidth="1.2"
      />
      <path d="M22 55 C29 50 43 50 50 55 V52 H22 Z" fill="#F8FAFC" />
      <rect
        x="29"
        y="62"
        width="14"
        height="7"
        rx="2"
        fill="#FEF08A"
        opacity="0.88"
      />
      <rect
        x="29"
        y="75"
        width="14"
        height="7"
        rx="2"
        fill="#38BDF8"
        opacity="0.78"
      />
      <rect
        x="29"
        y="88"
        width="14"
        height="7"
        rx="2"
        fill="#FEF08A"
        opacity="0.65"
      />

      <rect
        x="106"
        y="45"
        width="28"
        height="58"
        rx="5"
        fill={isDark ? "#27272A" : "#64748B"}
        stroke={isDark ? "#3F3F46" : "#475569"}
        strokeWidth="1.2"
      />
      <path d="M106 48 C113 43 127 43 134 48 V45 H106 Z" fill="#F8FAFC" />
      <rect
        x="113"
        y="56"
        width="14"
        height="7"
        rx="2"
        fill="#A78BFA"
        opacity="0.9"
      />
      <rect
        x="113"
        y="69"
        width="14"
        height="7"
        rx="2"
        fill="#FEF08A"
        opacity="0.85"
      />
      <rect
        x="113"
        y="82"
        width="14"
        height="7"
        rx="2"
        fill="#34D399"
        opacity="0.8"
      />

      <rect
        x="49"
        y="25"
        width="58"
        height="78"
        rx="6.5"
        fill={isDark ? "#18181B" : "#334155"}
        stroke="#8B5CF6"
        strokeWidth="1.6"
      />
      <path d="M49 30 C64 22 92 22 107 30 V25 H49 Z" fill="#F8FAFC" />

      <g transform="translate(78, 14)">
        <motion.g
          animate={animate ? { scale: [0.9, 1.18, 0.9] } : {}}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M0 -8.5 L2.4 -2.4 L8.5 0 L2.4 2.4 L0 8.5 L-2.4 2.4 L-8.5 0 L-2.4 -2.4 Z"
            fill="#FEF08A"
          />
        </motion.g>
      </g>

      {windows.map((w, idx) => (
        <motion.rect
          key={idx}
          x={w.x}
          y={w.y}
          width="14"
          height="10"
          rx="2.5"
          fill="#FEF08A"
          animate={animate ? { opacity: [0.22, 1, 0.22] } : { opacity: 0.85 }}
          transition={{
            duration: 2.8,
            delay: w.d,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      <rect x="69" y="88" width="18" height="15" rx="3" fill="#8B5CF6" />
      <rect
        x="74"
        y="92"
        width="8"
        height="11"
        rx="1.5"
        fill="#FEF08A"
        opacity="0.85"
      />
    </svg>
  );
}

function IconClientes({ animate, isDark }) {
  const isBlinking1 = useNaturalBlink(animate, 12);
  const isBlinking2 = useNaturalBlink(animate, 15);

  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="105"
        rx="56"
        ry="6.5"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />

      <g transform="translate(46, 100)">
        <motion.g
          animate={animate ? { y: [0, -3.5, 0] } : {}}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="-17"
            y="-38"
            width="34"
            height="34"
            rx="12"
            fill="#0EA5E9"
            stroke="#0369A1"
            strokeWidth="1.2"
          />
          <rect x="-16" y="-41" width="32" height="8" rx="4" fill="#FBBF24" />

          <rect
            x="-17"
            y="-70"
            width="34"
            height="30"
            rx="14"
            fill={RIG_PALETTE.skinLight}
          />
          <g transform="translate(0, -56) scale(0.62)">
            <DuolingoEyes
              spacing={17}
              eyeWidth={11}
              eyeHeight={14.5}
              pupilRadius={4.0}
              isBlinking={isBlinking1}
              gaze={{ x: 1.6, y: 0 }}
              mood="happy"
              eyelidColor={RIG_PALETTE.skinLight}
            />
          </g>
          <ellipse
            cx="-10"
            cy="-50"
            rx="3.4"
            ry="2"
            fill={RIG_PALETTE.cheekBlush}
            opacity="0.65"
          />
          <ellipse
            cx="10"
            cy="-50"
            rx="3.4"
            ry="2"
            fill={RIG_PALETTE.cheekBlush}
            opacity="0.65"
          />
          <g transform="translate(0, -47) scale(0.55)">
            <VisemeMouth viseme="bigSmile" y={0} />
          </g>

          <path d="M-18 -64 C-16 -80 16 -80 18 -64 Z" fill="#EF4444" />
          <rect
            x="-19"
            y="-67"
            width="38"
            height="7"
            rx="3.5"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="0.8"
          />
          <circle
            cx="0"
            cy="-80"
            r="4.6"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="0.8"
          />

          <g transform="translate(15, -31)">
            <motion.g
              animate={
                animate
                  ? { rotate: [-28, -64, -22, -62, -28] }
                  : { rotate: -42 }
              }
              transition={{
                duration: 2.0,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-3"
                y="-4"
                width="21"
                height="8.5"
                rx="4.2"
                fill="#0284C7"
              />
              <circle cx="18" cy="0" r="4.8" fill="#FBBF24" />
            </motion.g>
          </g>
        </motion.g>
      </g>

      <g transform="translate(78, 34)">
        <motion.g
          animate={animate ? { y: [0, -7, 0], scale: [0.9, 1.18, 0.9] } : {}}
          transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M0 2 C-3 -4 -11 -2 -10 5 C-9 10 0 15 0 15 C0 15 9 10 10 5 C11 -2 3 -4 0 2 Z"
            fill="#FB7185"
            stroke="#E11D48"
            strokeWidth="0.9"
          />
          <circle cx="-3.5" cy="3.5" r="1.5" fill="#FFFFFF" opacity="0.7" />
        </motion.g>
      </g>

      <g transform="translate(110, 100)">
        <motion.g
          animate={animate ? { y: [0, -3.5, 0] } : {}}
          transition={{
            duration: 2.6,
            delay: 0.35,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <rect
            x="-17"
            y="-38"
            width="34"
            height="34"
            rx="12"
            fill="#8B5CF6"
            stroke="#6D28D9"
            strokeWidth="1.2"
          />
          <rect x="-16" y="-41" width="32" height="8" rx="4" fill="#EC4899" />

          <rect
            x="-17"
            y="-70"
            width="34"
            height="30"
            rx="14"
            fill={RIG_PALETTE.skinWarm}
          />
          <path
            d="M-17 -62 C-16 -74 16 -74 17 -62 C8 -66 -8 -66 -17 -62 Z"
            fill="#312E81"
          />
          <g transform="translate(0, -56) scale(0.62)">
            <DuolingoEyes
              spacing={17}
              eyeWidth={11}
              eyeHeight={14.5}
              pupilRadius={4.0}
              isBlinking={isBlinking2}
              gaze={{ x: -1.6, y: 0 }}
              mood="happy"
              eyelidColor={RIG_PALETTE.skinWarm}
            />
          </g>
          <ellipse
            cx="-10"
            cy="-50"
            rx="3.4"
            ry="2"
            fill={RIG_PALETTE.cheekBlush}
            opacity="0.62"
          />
          <ellipse
            cx="10"
            cy="-50"
            rx="3.4"
            ry="2"
            fill={RIG_PALETTE.cheekBlush}
            opacity="0.62"
          />
          <g transform="translate(0, -47) scale(0.55)">
            <VisemeMouth viseme="bigSmile" y={0} />
          </g>

          <path
            d="M-18 -56 C-18 -78 18 -78 18 -56"
            fill="none"
            stroke="#10B981"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle
            cx="-18.5"
            cy="-55"
            r="5.5"
            fill="#34D399"
            stroke="#059669"
            strokeWidth="1.1"
          />
          <circle
            cx="18.5"
            cy="-55"
            r="5.5"
            fill="#34D399"
            stroke="#059669"
            strokeWidth="1.1"
          />

          <g transform="translate(-15, -31)">
            <motion.g
              animate={
                animate ? { rotate: [28, 64, 22, 62, 28] } : { rotate: 42 }
              }
              transition={{
                duration: 2.0,
                delay: 0.3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <rect
                x="-18"
                y="-4"
                width="21"
                height="8.5"
                rx="4.2"
                fill="#7C3AED"
              />
              <circle cx="-18" cy="0" r="4.8" fill="#EC4899" />
            </motion.g>
          </g>
        </motion.g>
      </g>
    </svg>
  );
}

function IconUsuarios({ animate, isDark }) {
  const b1 = useNaturalBlink(animate, 16);
  const b2 = useNaturalBlink(animate, 18);
  const b3 = useNaturalBlink(animate, 20);

  const members = [
    {
      x: 36,
      y: 100,
      coat: "#10B981",
      hat: "#F59E0B",
      skin: RIG_PALETTE.skinWarm,
      s: 0.84,
      d: 0.3,
      blink: b1,
      mood: "normal",
      mouth: "smile",
    },
    {
      x: 120,
      y: 100,
      coat: "#0EA5E9",
      hat: "#8B5CF6",
      skin: RIG_PALETTE.skinLight,
      s: 0.84,
      d: 0.7,
      blink: b3,
      mood: "normal",
      mouth: "ee",
    },
    {
      x: 78,
      y: 103,
      coat: "#EF4444",
      hat: "#EF4444",
      skin: RIG_PALETTE.skinLight,
      s: 1.0,
      d: 0,
      blink: b2,
      mood: "happy",
      mouth: "bigSmile",
    },
  ];

  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="106"
        rx="58"
        ry="6.5"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />
      {members.map((m, idx) => (
        <g key={idx} transform={`translate(${m.x}, ${m.y}) scale(${m.s})`}>
          <motion.g
            animate={
              animate
                ? {
                    y: [0, -7, 0],
                    scaleX: [1, 0.96, 1.04, 1],
                    scaleY: [1, 1.05, 0.96, 1],
                  }
                : {}
            }
            transition={{
              duration: 2.6 + idx * 0.25,
              delay: m.d,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect
              x="-17"
              y="-36"
              width="34"
              height="32"
              rx="12"
              fill={m.coat}
            />
            <rect
              x="-16"
              y="-38"
              width="32"
              height="7"
              rx="3.5"
              fill="#F8FAFC"
              opacity="0.92"
            />
            <rect
              x="-17"
              y="-68"
              width="34"
              height="30"
              rx="14"
              fill={m.skin}
            />
            <g transform="translate(0, -54) scale(0.62)">
              <DuolingoEyes
                spacing={17}
                eyeWidth={11}
                eyeHeight={14.5}
                pupilRadius={4.0}
                isBlinking={m.blink}
                mood={m.mood}
                eyelidColor={m.skin}
              />
              <ExpressiveBrows
                spacing={17}
                y={-11}
                width={9}
                color="#475569"
                thickness={2.6}
                mood={m.mood === "happy" ? "happy" : "neutral"}
              />
            </g>
            <ellipse
              cx="-10"
              cy="-48"
              rx="3.2"
              ry="1.9"
              fill={RIG_PALETTE.cheekBlush}
              opacity="0.6"
            />
            <ellipse
              cx="10"
              cy="-48"
              rx="3.2"
              ry="1.9"
              fill={RIG_PALETTE.cheekBlush}
              opacity="0.6"
            />
            <g transform="translate(0, -45) scale(0.55)">
              <VisemeMouth viseme={m.mouth} y={0} />
            </g>

            <path d="M-18 -62 C-16 -78 16 -78 18 -62 Z" fill={m.hat} />
            <rect
              x="-19"
              y="-65"
              width="38"
              height="6.8"
              rx="3.4"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="0.8"
            />
            <circle
              cx="0"
              cy="-78"
              r="4.6"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="0.8"
            />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

function IconTicket({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="105"
        rx="42"
        ry="6"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.48" : "0.24"}
      />
      <g transform="translate(78, 60)">
        <motion.g
          animate={animate ? { y: [3, -6, 3], rotate: [-1.5, 1.5, -1.5] } : {}}
          transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M-31 -40 H31 V36 L23 30 L15 36 L7.5 30 L0 36 L-7.5 30 L-15 36 L-23 30 L-31 36 Z"
            fill={isDark ? "#18181B" : "#FFFFFF"}
            stroke="#8B5CF6"
            strokeWidth="2"
          />
          <circle cx="0" cy="-22" r="8.5" fill="#EF4444" />
          <path
            d="M0 -28 L2 -23.5 L6.5 -22 L2 -20.5 L0 -16 L-2 -20.5 L-6.5 -22 L-2 -23.5 Z"
            fill="#FEF08A"
          />
          <line
            x1="-18"
            y1="-4"
            x2="18"
            y2="-4"
            stroke={isDark ? "#71717A" : "#94A3B8"}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="-18"
            y1="6"
            x2="10"
            y2="6"
            stroke={isDark ? "#52525B" : "#CBD5E1"}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <line
            x1="-18"
            y1="17"
            x2="18"
            y2="17"
            stroke="#10B981"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </motion.g>
      </g>
    </svg>
  );
}

function IconImpresoras({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="105"
        rx="50"
        ry="6"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />
      <g transform="translate(78, 52)">
        <motion.g
          animate={animate ? { y: [5, -9, 5] } : {}}
          transition={{ duration: 3.0, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="-23"
            y="-32"
            width="46"
            height="36"
            rx="4"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.4"
          />
          <line
            x1="-13"
            y1="-20"
            x2="13"
            y2="-20"
            stroke="#8B5CF6"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <line
            x1="-13"
            y1="-11"
            x2="8"
            y2="-11"
            stroke="#94A3B8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </motion.g>
      </g>
      <rect
        x="30"
        y="49"
        width="96"
        height="48"
        rx="10"
        fill={isDark ? "#27272A" : "#334155"}
        stroke="#64748B"
        strokeWidth="1.5"
      />
      <rect x="44" y="59" width="68" height="6.5" rx="3" fill="#0F172A" />
      <motion.circle
        cx="109"
        cy="79"
        r="4.5"
        fill="#10B981"
        animate={animate ? { opacity: [0.3, 1, 0.3] } : { opacity: 0.9 }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <g transform="translate(45, 79)">
        <ellipse
          cx="-5"
          cy="0"
          rx="6"
          ry="3"
          fill="#16A34A"
          transform="rotate(-24 -5 0)"
        />
        <ellipse
          cx="5"
          cy="0"
          rx="6"
          ry="3"
          fill="#22C55E"
          transform="rotate(24 5 0)"
        />
        <circle cx="0" cy="1.2" r="3" fill="#EF4444" />
      </g>
    </svg>
  );
}

function IconSerealizacion({ animate, isDark }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="105"
        rx="48"
        ry="6"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.48" : "0.24"}
      />
      <g transform="translate(78, 62)">
        <rect
          x="-42"
          y="-34"
          width="84"
          height="68"
          rx="10"
          fill={isDark ? "#18181B" : "#FFFFFF"}
          stroke="#F59E0B"
          strokeWidth="2"
        />
        <motion.g
          animate={animate ? { scale: [0.95, 1.07, 0.95] } : {}}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect x="-29" y="-20" width="58" height="22" rx="6" fill="#8B5CF6" />
          <text
            x="0"
            y="-4.5"
            textAnchor="middle"
            fontFamily="Poppins, sans-serif"
            fontSize="12"
            fontWeight="800"
            fill="#FEF08A"
          >
            #2026
          </text>
        </motion.g>
        <line
          x1="-26"
          y1="12"
          x2="26"
          y2="12"
          stroke={isDark ? "#52525B" : "#CBD5E1"}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="-18"
          y1="22"
          x2="18"
          y2="22"
          stroke="#10B981"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function IconFinanzas({ animate, isDark, variant = "creditos" }) {
  const coins = [
    { x: 52, y: 80, c: "#FBBF24", s: "#D97706", d: 0 },
    {
      x: 78,
      y: 62,
      c: variant === "creditos" ? "#8B5CF6" : "#10B981",
      s: variant === "creditos" ? "#6D28D9" : "#047857",
      d: 0.45,
    },
    { x: 104, y: 78, c: "#F59E0B", s: "#B45309", d: 0.9 },
  ];
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <ellipse
        cx="78"
        cy="104"
        rx="50"
        ry="6"
        fill={isDark ? "#000000" : "#94A3B8"}
        opacity={isDark ? "0.52" : "0.26"}
      />
      {coins.map((m, i) => (
        <g key={i} transform={`translate(${m.x}, ${m.y})`}>
          <motion.g
            animate={
              animate ? { y: [0, -11, 0], scaleX: [1, 0.92, 1.06, 1] } : {}
            }
            transition={{
              duration: 2.5,
              delay: m.d,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <circle
              cx="0"
              cy="0"
              r="18"
              fill={m.c}
              stroke={m.s}
              strokeWidth="2"
            />
            <circle
              cx="0"
              cy="0"
              r="13.5"
              fill="none"
              stroke="#FEF08A"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fontFamily="Poppins, sans-serif"
              fontSize="17"
              fontWeight="800"
              fill="#FFFFFF"
            >
              $
            </text>
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

function IconDefault({ animate }) {
  return (
    <svg
      viewBox="0 0 156 120"
      width="100%"
      style={{ height: "auto", overflow: "visible", display: "block" }}
    >
      <g transform="translate(78, 16)">
        <motion.g
          animate={animate ? { rotate: [-6, 6, -6] } : {}}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="18"
            stroke="#FBBF24"
            strokeWidth="2.6"
          />
          <rect x="-9" y="16" width="18" height="9" rx="2.5" fill="#FBBF24" />
          <circle
            cx="0"
            cy="54"
            r="30"
            fill="#8B5CF6"
            stroke="#C4B5FD"
            strokeWidth="1.8"
          />
          <path d="M-28 54 H28" stroke="#FDE047" strokeWidth="5" />
          <circle cx="-10" cy="42" r="5" fill="#FFFFFF" opacity="0.38" />
        </motion.g>
      </g>
    </svg>
  );
}

export function ConfigModuleHolidayIcon({
  moduleObj = null,
  moduleKey = null,
  size = 114,
}) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();
  if (!isChristmasActive) return null;

  const key = resolveModuleKey(moduleObj, moduleKey);

  const renderIcon = () => {
    switch (key) {
      case "proveedores":
        return <IconProveedores animate={shouldAnimate} isDark={isDark} />;
      case "sucursales":
        return <IconSucursales animate={shouldAnimate} isDark={isDark} />;
      case "cajas":
        return <IconCajas animate={shouldAnimate} isDark={isDark} />;
      case "metodospago":
        return <IconMetodosPago animate={shouldAnimate} isDark={isDark} />;
      case "almacenes":
        return <IconAlmacenes animate={shouldAnimate} isDark={isDark} />;
      case "categorias":
        return <IconCategorias animate={shouldAnimate} isDark={isDark} />;
      case "productos":
        return <IconProductos animate={shouldAnimate} isDark={isDark} />;
      case "empresa":
        return <IconEmpresa animate={shouldAnimate} isDark={isDark} />;
      case "clientes":
        return <IconClientes animate={shouldAnimate} isDark={isDark} />;
      case "usuarios":
        return <IconUsuarios animate={shouldAnimate} isDark={isDark} />;
      case "ticket":
        return <IconTicket animate={shouldAnimate} isDark={isDark} />;
      case "impresoras":
        return <IconImpresoras animate={shouldAnimate} isDark={isDark} />;
      case "serealizacion":
        return <IconSerealizacion animate={shouldAnimate} isDark={isDark} />;
      case "creditos":
        return (
          <IconFinanzas
            animate={shouldAnimate}
            isDark={isDark}
            variant="creditos"
          />
        );
      case "movimientosanticipos":
        return (
          <IconFinanzas
            animate={shouldAnimate}
            isDark={isDark}
            variant="creditos"
          />
        );
      case "movimientoscaja":
        return (
          <IconFinanzas
            animate={shouldAnimate}
            isDark={isDark}
            variant="movimientoscaja"
          />
        );
      default:
        return <IconDefault animate={shouldAnimate} />;
    }
  };

  return (
    <IconFrame
      style={{ width: size }}
      aria-hidden="true"
      data-christmas-config-icon={key}
    >
      {renderIcon()}
    </IconFrame>
  );
}

const IconFrame = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;
