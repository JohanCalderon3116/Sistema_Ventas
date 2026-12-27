import styled from "styled-components";
import { motion } from "framer-motion";
import { RIG_PALETTE } from "./rig/motionPhysics";

function ArticulatedReindeer({
  x = 0,
  y = 0,
  scale = 1,
  isRudolph = false,
  phaseDelay = 0,
  animate = true,
  tintDark = false,
}) {
  const fur = tintDark ? "#9A5831" : RIG_PALETTE.reindeerFur;
  const furShade = tintDark ? "#733D1F" : RIG_PALETTE.reindeerDark;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <motion.g
        animate={
          animate
            ? {
                y: [0, -7, 0, -4, 0],
                rotate: [-4, 4, -4],
              }
            : {}
        }
        transition={{
          duration: 1.32,
          delay: phaseDelay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <g transform="translate(-14, 6)">
          <motion.g
            animate={animate ? { rotate: [36, -28, 36] } : { rotate: 10 }}
            transition={{
              duration: 1.32,
              delay: phaseDelay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect
              x="-3.5"
              y="0"
              width="7"
              height="22"
              rx="3.5"
              fill={furShade}
            />
            <rect
              x="-4"
              y="18"
              width="8.5"
              height="5"
              rx="2"
              fill={RIG_PALETTE.navyDeep}
            />
          </motion.g>
        </g>

        <g transform="translate(15, 6)">
          <motion.g
            animate={animate ? { rotate: [-38, 30, -38] } : { rotate: -14 }}
            transition={{
              duration: 1.32,
              delay: phaseDelay + 0.14,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect
              x="-3.5"
              y="0"
              width="7"
              height="22"
              rx="3.5"
              fill={furShade}
            />
            <rect
              x="-4"
              y="18"
              width="8.5"
              height="5"
              rx="2"
              fill={RIG_PALETTE.navyDeep}
            />
          </motion.g>
        </g>

        <g transform="translate(-24, -4)">
          <motion.g
            animate={animate ? { rotate: [-14, 16, -14] } : {}}
            transition={{ duration: 1.05, delay: phaseDelay, repeat: Infinity }}
          >
            <ellipse
              cx="-4"
              cy="-2"
              rx="6"
              ry="4"
              fill={RIG_PALETTE.reindeerBelly}
            />
          </motion.g>
        </g>

        <rect x="-24" y="-11" width="48" height="22" rx="11" fill={fur} />
        <ellipse
          cx="0"
          cy="4"
          rx="16"
          ry="6.5"
          fill={RIG_PALETTE.reindeerBelly}
          opacity="0.72"
        />

        <path
          d="M5 -11 Q12 0 5 11"
          fill="none"
          stroke={RIG_PALETTE.santaRed}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle
          cx="13"
          cy="2"
          r="3.6"
          fill={RIG_PALETTE.gold}
          stroke={RIG_PALETTE.goldDark}
          strokeWidth="0.8"
        />

        <g transform="translate(-17, 7)">
          <motion.g
            animate={animate ? { rotate: [42, -32, 42] } : { rotate: 18 }}
            transition={{
              duration: 1.32,
              delay: phaseDelay + 0.22,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect x="-3.8" y="0" width="7.6" height="23" rx="3.8" fill={fur} />
            <rect
              x="-4.2"
              y="19"
              width="9"
              height="5"
              rx="2"
              fill={RIG_PALETTE.navyDeep}
            />
          </motion.g>
        </g>

        <g transform="translate(18, 7)">
          <motion.g
            animate={animate ? { rotate: [-42, 34, -42] } : { rotate: -22 }}
            transition={{
              duration: 1.32,
              delay: phaseDelay + 0.28,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect x="-3.8" y="0" width="7.6" height="23" rx="3.8" fill={fur} />
            <rect
              x="-4.2"
              y="19"
              width="9"
              height="5"
              rx="2"
              fill={RIG_PALETTE.navyDeep}
            />
          </motion.g>
        </g>

        <g transform="translate(20, -8)">
          <motion.g
            animate={animate ? { rotate: [-6, 6, -6] } : {}}
            transition={{
              duration: 1.32,
              delay: phaseDelay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <rect x="-6" y="-14" width="13" height="20" rx="6" fill={fur} />

            <g transform="translate(-2, -20)">
              <motion.g
                animate={animate ? { rotate: [-12, 14, -12] } : {}}
                transition={{
                  duration: 1.15,
                  delay: phaseDelay,
                  repeat: Infinity,
                }}
              >
                <ellipse
                  cx="-6"
                  cy="-2"
                  rx="6.5"
                  ry="3.5"
                  fill={furShade}
                  transform="rotate(-18 -6 -2)"
                />
              </motion.g>
            </g>

            <path
              d="M1 -23 L-2 -38 M-1 -31 L-9 -35 M0 -33 L7 -38 M6 -22 L10 -36 M8 -29 L16 -32"
              fill="none"
              stroke={RIG_PALETTE.woodBrown}
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            <rect x="-6" y="-24" width="24" height="17" rx="8.5" fill={fur} />
            <ellipse
              cx="14"
              cy="-14"
              rx="8.5"
              ry="6.5"
              fill={RIG_PALETTE.reindeerBelly}
            />

            <ellipse cx="6" cy="-18" rx="3.8" ry="4.6" fill="#FFFFFF" />
            <circle cx="7.2" cy="-18" r="2.2" fill={RIG_PALETTE.pupilDark} />
            <circle cx="8" cy="-19.2" r="0.85" fill="#FFFFFF" />

            {isRudolph ? (
              <g>
                <motion.circle
                  cx="22"
                  cy="-15"
                  r="11"
                  fill="#EF4444"
                  animate={
                    animate
                      ? {
                          opacity: [0.22, 0.56, 0.22],
                          scale: [0.88, 1.22, 0.88],
                        }
                      : { opacity: 0.35 }
                  }
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <circle
                  cx="22"
                  cy="-15"
                  r="4.6"
                  fill="#EF4444"
                  stroke="#FCA5A5"
                  strokeWidth="0.9"
                />
                <circle
                  cx="20.6"
                  cy="-16.4"
                  r="1.4"
                  fill="#FFFFFF"
                  opacity="0.9"
                />
              </g>
            ) : (
              <circle cx="21" cy="-15" r="3.4" fill={RIG_PALETTE.navyDeep} />
            )}
          </motion.g>
        </g>
      </motion.g>
    </g>
  );
}

const REINS_PATH_LOW = "M214 78 Q305 104 378 82 M214 82 Q335 112 456 80";
const REINS_PATH_HIGH = "M214 78 Q305 94 378 76 M214 82 Q335 100 456 74";

const FALLING_GIFTS = [
  {
    id: "g1",
    startX: 145,
    color: "#8B5CF6",
    ribbon: "#FDE047",
    delay: 0.0,
    dur: 4.2,
  },
  {
    id: "g2",
    startX: 112,
    color: "#10B981",
    ribbon: "#EF4444",
    delay: 1.45,
    dur: 4.5,
  },
  {
    id: "g3",
    startX: 162,
    color: "#F59E0B",
    ribbon: "#FFFFFF",
    delay: 2.85,
    dur: 4.1,
  },
];

export function SantaSleighVehicle({
  mode = "showcase",
  animate = true,
  width = 560,
  showFallingGifts = true,
  className,
  style,
}) {
  const isFlyby = mode === "flyby";

  return (
    <SleighWrap
      className={className}
      style={{ width: "100%", maxWidth: width, ...style }}
      aria-hidden="true"
      data-vehicle="santa-sleigh"
      data-mode={mode}
    >
      <svg
        viewBox="0 0 560 220"
        width="100%"
        style={{ height: "auto", overflow: "visible", display: "block" }}
      >
        <defs>
          <linearGradient id="sleighBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id="sleighGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="55%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="stardustTrail" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
            <stop offset="55%" stopColor="#FDE047" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.75" />
          </linearGradient>
        </defs>

        <motion.g
          animate={
            isFlyby && animate
              ? { x: [-540, 620], y: [8, -14, 6, -12, 4] }
              : animate
                ? { y: [0, -6, 0] }
                : {}
          }
          transition={
            isFlyby
              ? { duration: 22, repeat: Infinity, ease: "linear" }
              : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <path
            d="M12 124 Q60 116 112 122"
            fill="none"
            stroke="url(#stardustTrail)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {animate &&
            [
              { cx: 28, cy: 114, r: 2.4, d: 0 },
              { cx: 58, cy: 128, r: 3.1, d: 0.3 },
              { cx: 84, cy: 110, r: 2.2, d: 0.6 },
              { cx: 44, cy: 96, r: 2.0, d: 0.9 },
            ].map((s, idx) => (
              <motion.circle
                key={idx}
                cx={s.cx}
                cy={s.cy}
                r={s.r}
                fill="#FDE047"
                animate={{ opacity: [0.15, 1, 0.15], scale: [0.7, 1.3, 0.7] }}
                transition={{ duration: 1.4, delay: s.d, repeat: Infinity }}
              />
            ))}

          {showFallingGifts &&
            animate &&
            FALLING_GIFTS.map((g) => (
              <g key={g.id} transform={`translate(${g.startX}, 105)`}>
                <motion.g
                  animate={{
                    x: [0, -18, -32, -38, -42],
                    y: [0, 32, 92, 80, 94],
                    rotate: [0, 140, 320, 355, 360],
                    scaleX: [0.75, 1, 1.18, 0.95, 1],
                    scaleY: [0.75, 1, 0.82, 1.05, 1],
                    opacity: [0, 1, 1, 1, 0],
                  }}
                  transition={{
                    duration: g.dur,
                    delay: g.delay,
                    repeat: Infinity,
                    times: [0, 0.25, 0.62, 0.76, 1],
                    ease: "easeInOut",
                  }}
                >
                  <rect
                    x="-10"
                    y="-10"
                    width="20"
                    height="20"
                    rx="3.5"
                    fill={g.color}
                    stroke="#0F172A"
                    strokeOpacity="0.25"
                    strokeWidth="1"
                  />
                  <rect
                    x="-2.2"
                    y="-10"
                    width="4.4"
                    height="20"
                    fill={g.ribbon}
                  />
                  <rect
                    x="-10"
                    y="-2.2"
                    width="20"
                    height="4.4"
                    fill={g.ribbon}
                  />
                  <circle cx="0" cy="-11" r="2.8" fill={g.ribbon} />
                </motion.g>

                <g transform="translate(-38, 96)">
                  <motion.g
                    animate={{
                      scale: [0.2, 0.2, 1.35, 0.4],
                      opacity: [0, 0, 1, 0],
                    }}
                    transition={{
                      duration: g.dur,
                      delay: g.delay,
                      repeat: Infinity,
                      times: [0, 0.58, 0.7, 0.92],
                    }}
                  >
                    <path
                      d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z"
                      fill="#FDE047"
                    />
                  </motion.g>
                </g>
              </g>
            ))}

          <motion.path
            d={REINS_PATH_LOW}
            initial={{ d: REINS_PATH_LOW }}
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.4"
            strokeLinecap="round"
            animate={
              animate
                ? { d: [REINS_PATH_LOW, REINS_PATH_HIGH, REINS_PATH_LOW] }
                : { d: REINS_PATH_LOW }
            }
            transition={{ duration: 1.32, repeat: Infinity, ease: "easeInOut" }}
          />

          <ArticulatedReindeer
            x={354}
            y={94}
            scale={0.94}
            isRudolph={false}
            phaseDelay={0.42}
            animate={animate}
            tintDark
          />

          <ArticulatedReindeer
            x={448}
            y={90}
            scale={1.02}
            isRudolph
            phaseDelay={0}
            animate={animate}
          />

          <g transform="translate(178, 96)">
            <motion.g
              animate={animate ? { rotate: [-2.5, 2.8, -2.5] } : {}}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <g transform="translate(-44, -22)">
                <motion.g
                  animate={
                    animate ? { y: [0, -4, 0], rotate: [-2, 3, -2] } : {}
                  }
                  transition={{
                    duration: 1.32,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <path
                    d="M-24 22 C-28 2, -20 -20, 0 -22 C20 -20, 28 2, 24 22 Z"
                    fill="#B45309"
                    stroke="#78350F"
                    strokeWidth="1.2"
                  />

                  <rect
                    x="-15"
                    y="-28"
                    width="14"
                    height="12"
                    rx="2.5"
                    fill="#8B5CF6"
                    transform="rotate(-14 -8 -22)"
                  />
                  <rect
                    x="2"
                    y="-30"
                    width="14"
                    height="13"
                    rx="2.5"
                    fill="#10B981"
                    transform="rotate(12 9 -24)"
                  />
                  <path
                    d="M-2 -18 V-32 A5 5 0 0 1 8 -32"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </motion.g>
              </g>

              <g transform="translate(8, -24)">
                <rect
                  x="-18"
                  y="-8"
                  width="36"
                  height="32"
                  rx="14"
                  fill={RIG_PALETTE.santaRed}
                />

                <g transform="translate(-14, -2)">
                  <motion.g
                    animate={
                      animate
                        ? { rotate: [-122, -158, -118, -156, -122] }
                        : { rotate: -130 }
                    }
                    transition={{
                      duration: 1.85,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <rect
                      x="-5.5"
                      y="-3"
                      width="11"
                      height="24"
                      rx="5.5"
                      fill={RIG_PALETTE.santaRed}
                    />
                    <rect
                      x="-6.5"
                      y="16"
                      width="13"
                      height="5.5"
                      rx="2.5"
                      fill="#FFFFFF"
                    />
                    <circle
                      cx="0"
                      cy="24"
                      r="5.5"
                      fill={RIG_PALETTE.navyDeep}
                    />
                  </motion.g>
                </g>

                <g transform="translate(15, 2)">
                  <rect
                    x="-4"
                    y="-4"
                    width="22"
                    height="10"
                    rx="5"
                    fill={RIG_PALETTE.santaRedDark}
                  />
                  <circle cx="20" cy="1" r="5.5" fill={RIG_PALETTE.navyDeep} />
                </g>

                <g transform="translate(0, -24)">
                  <rect
                    x="-16"
                    y="-18"
                    width="32"
                    height="28"
                    rx="13"
                    fill={RIG_PALETTE.skinLight}
                  />

                  <motion.path
                    d="M-16 0 C-18 14, -8 22, 4 20 C14 18, 18 10, 16 0 Z"
                    fill="#FFFFFF"
                    stroke={RIG_PALETTE.snowStroke}
                    strokeWidth="0.8"
                    animate={animate ? { rotate: [-4, 5, -4] } : {}}
                    transition={{ duration: 1.32, repeat: Infinity }}
                  />

                  <path
                    d="M-7 -6 Q-4 -10 -1 -6 M5 -6 Q8 -10 11 -6"
                    fill="none"
                    stroke={RIG_PALETTE.pupilDark}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="4" cy="-2" r="3.4" fill={RIG_PALETTE.nosePink} />

                  <g transform="translate(0, -14)">
                    <motion.g
                      animate={animate ? { rotate: [-6, 8, -6] } : {}}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    >
                      <path
                        d="M-16 2 C-16 -14, -4 -18, 8 -14 C-4 -14, -20 -8, -28 2 Z"
                        fill={RIG_PALETTE.santaRedDark}
                      />
                      <circle
                        cx="-28"
                        cy="2"
                        r="5.2"
                        fill="#FFFFFF"
                        stroke={RIG_PALETTE.snowStroke}
                        strokeWidth="0.8"
                      />
                    </motion.g>
                    <path
                      d="M-15 2 C-13 -12, 1 -16, 15 2 Z"
                      fill={RIG_PALETTE.santaRed}
                    />
                    <rect
                      x="-18"
                      y="-3"
                      width="36"
                      height="8"
                      rx="4"
                      fill="#FFFFFF"
                      stroke={RIG_PALETTE.snowStroke}
                      strokeWidth="0.8"
                    />
                  </g>
                </g>
              </g>

              <path
                d="M-74 -16 C-68 -2, -62 18, -42 22 H42 C58 22, 68 6, 62 -10 C54 -14, 46 -6, 38 -2 H-24 C-38 -2, -52 -16, -74 -16 Z"
                fill="url(#sleighBodyGrad)"
                stroke="#7F1D1D"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />

              <path
                d="M-66 -12 C-50 -4, -36 4, -22 4 H36 C48 4, 54 -2, 58 -8"
                fill="none"
                stroke="url(#sleighGoldGrad)"
                strokeWidth="4.2"
                strokeLinecap="round"
              />

              <circle
                cx="4"
                cy="11"
                r="6.5"
                fill="#7C3AED"
                stroke="#FDE047"
                strokeWidth="1.5"
              />
              <path
                d="M4 6.5 L5.2 9.8 L8.5 11 L5.2 12.2 L4 15.5 L2.8 12.2 L-0.5 11 L2.8 9.8 Z"
                fill="#FDE047"
              />

              <path
                d="M-78 34 H58 C74 34, 84 22, 76 12 C71 6, 64 10, 66 16"
                fill="none"
                stroke="url(#sleighGoldGrad)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <line
                x1="-42"
                y1="22"
                x2="-48"
                y2="34"
                stroke="#FBBF24"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <line
                x1="28"
                y1="22"
                x2="34"
                y2="34"
                stroke="#FBBF24"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </motion.g>
          </g>
        </motion.g>
      </svg>
    </SleighWrap>
  );
}

const SleighWrap = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  user-select: none;
`;
