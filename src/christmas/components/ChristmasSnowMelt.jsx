import { useId } from "react";
import styled, { css, keyframes } from "styled-components";
import { useChristmas } from "../context/ChristmasContext";

const meltDripA = keyframes`
  0%, 56% {
    opacity: 0;
    transform: translateY(0px) scale(0.35, 0.35);
  }
  65% {
    opacity: 0.92;
    transform: translateY(1px) scale(0.95, 1.08);
  }
  72% {
    opacity: 0.95;
    transform: translateY(3px) scale(0.86, 1.25);
  }
  88% {
    opacity: 0.62;
    transform: translateY(18px) scale(0.74, 1.12);
  }
  96%, 100% {
    opacity: 0;
    transform: translateY(25px) scale(0.55, 0.45);
  }
`;

const meltDripB = keyframes`
  0%, 42% {
    opacity: 0;
    transform: translateY(0px) scale(0.3, 0.3);
  }
  52% {
    opacity: 0.88;
    transform: translateY(1px) scale(0.92, 1.08);
  }
  60% {
    opacity: 0.92;
    transform: translateY(4px) scale(0.82, 1.24);
  }
  78% {
    opacity: 0.54;
    transform: translateY(17px) scale(0.7, 1.08);
  }
  88%, 100% {
    opacity: 0;
    transform: translateY(24px) scale(0.5, 0.4);
  }
`;

const frostShimmer = keyframes`
  0%, 100% { opacity: 0.45; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1.12); }
`;

const VARIANTS = {
  card: {
    viewBox: "0 0 400 34",
    mainSnowPath:
      "M6 12 C12 3.5, 34 1.8, 58 6.2 C78 2.2, 108 2.4, 128 7.5 C150 4.6, 178 4.4, 200 8.8 C222 4.8, 254 3.2, 282 7.0 C306 2.6, 336 2.8, 356 6.8 C374 4.2, 389 6.2, 394 12 C395 14.4, 391 16.5, 386 15.2 C376 12.6, 370 15.8, 362 18.2 C355 20.2, 350 14.6, 338 13.6 C322 12.2, 314 17.5, 304 16.6 C294 15.8, 288 12.2, 272 13.0 C254 13.8, 246 18.8, 236 18.0 C226 17.2, 218 12.8, 200 13.4 C180 14.0, 172 19.6, 161 18.6 C150 17.6, 144 12.8, 126 13.2 C108 13.6, 98 18.2, 87 17.2 C76 16.2, 70 12.6, 54 13.6 C38 14.6, 30 18.8, 22 17.4 C15 16.2, 4.5 15.2, 6 12 Z",
    highlightPath:
      "M22 7.2 C42 4.6, 62 5.4, 82 7.4 M144 7.6 C168 5.6, 192 6.0, 214 8.2 M276 6.8 C302 4.6, 330 5.0, 354 7.6",
    droplets: [
      { cx: 87, cy: 17.5, delay: "0.4s", dur: "6.4s", kind: "a" },
      { cx: 161, cy: 18.8, delay: "2.8s", dur: "7.2s", kind: "b" },
      { cx: 361, cy: 18.2, delay: "4.6s", dur: "6.8s", kind: "a" },
    ],
    glints: [
      { x: 52, y: 7.5 },
      { x: 242, y: 8.2 },
      { x: 334, y: 7.2 },
    ],
  },
  hero: {
    viewBox: "0 0 640 34",
    mainSnowPath:
      "M8 12.5 C16 4.0, 44 2.2, 78 6.8 C112 2.4, 154 2.8, 186 7.8 C218 4.4, 258 4.0, 294 8.6 C328 3.6, 376 3.0, 412 7.6 C448 3.2, 492 3.0, 528 7.4 C562 3.6, 608 4.0, 632 12.2 C634 14.6, 629 16.4, 622 15.2 C608 12.6, 598 17.6, 586 18.6 C574 19.6, 566 13.4, 546 13.4 C522 13.4, 512 17.4, 498 16.4 C484 15.4, 474 12.4, 450 13.2 C424 14.0, 412 18.8, 398 17.8 C384 16.8, 374 12.8, 348 13.4 C318 14.0, 306 19.4, 292 18.4 C278 17.4, 268 12.8, 240 13.2 C210 13.6, 198 18.2, 184 17.2 C170 16.2, 160 12.4, 134 13.4 C106 14.4, 94 18.6, 80 17.6 C66 16.6, 56 12.8, 34 14.2 C20 15.2, 6.5 15.2, 8 12.5 Z",
    highlightPath:
      "M34 7.4 C64 4.8, 96 5.4, 128 7.4 M222 7.2 C256 5.2, 290 5.6, 322 7.6 M422 6.8 C458 4.8, 494 5.2, 526 7.4",
    droplets: [
      { cx: 80, cy: 17.8, delay: "0.8s", dur: "6.8s", kind: "a" },
      { cx: 292, cy: 18.6, delay: "3.1s", dur: "7.5s", kind: "b" },
      { cx: 398, cy: 18.0, delay: "1.9s", dur: "6.4s", kind: "a" },
      { cx: 586, cy: 18.8, delay: "4.7s", dur: "7.0s", kind: "b" },
    ],
    glints: [
      { x: 118, y: 7.2 },
      { x: 356, y: 7.4 },
      { x: 544, y: 7.2 },
    ],
  },
  compact: {
    viewBox: "0 0 320 30",
    mainSnowPath:
      "M8 11 C15 3.6, 38 2.4, 62 6.6 C80 4.0, 102 4.8, 118 9.2 C122 10.4, 118 13.8, 110 13.2 C96 12.0, 88 16.2, 78 15.8 C68 15.4, 62 12.0, 46 12.8 C30 13.6, 22 16.8, 14 15.2 C9 14.2, 6.5 13.2, 8 11 Z M206 9.4 C220 4.2, 246 2.8, 270 6.4 C288 3.8, 306 5.4, 312 11 C313.5 13.2, 309 15.2, 304 14.4 C294 12.8, 286 16.6, 276 16.2 C266 15.8, 258 12.0, 242 12.8 C226 13.6, 216 14.4, 208 12.6 C204 11.8, 203.5 10.4, 206 9.4 Z",
    highlightPath:
      "M24 6.6 C42 4.8, 60 5.4, 78 7.4 M228 6.8 C248 4.8, 268 5.2, 288 7.2",
    droplets: [
      { cx: 78, cy: 16.0, delay: "1.2s", dur: "6.8s", kind: "a" },
      { cx: 276, cy: 16.4, delay: "3.9s", dur: "7.2s", kind: "b" },
    ],
    glints: [
      { x: 46, y: 7.2 },
      { x: 262, y: 7.0 },
    ],
  },
};

/**
 * Organic sculpted snow bank with subtle icy underside shading and slow
 * glistening melt droplets along the top border of a card or form.
 * Parent element must have `position: relative` (no overflow: hidden).
 * Completely pointer-events: none; zero impact on layout, focus, or clicks.
 */
export function ChristmasSnowMelt({ variant = "card" }) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();
  const uid = useId().replace(/:/g, "");

  if (!isChristmasActive) return null;

  const spec = VARIANTS[variant] || VARIANTS.card;
  const snowGradId = `sc-snow-grad-${uid}`;
  const dropGradId = `sc-drop-grad-${uid}`;

  return (
    <SnowCapOverlay
      aria-hidden="true"
      $isDark={isDark}
      data-christmas-snowmelt={variant}
    >
      <svg
        viewBox={spec.viewBox}
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        style={{ overflow: "visible", display: "block" }}
      >
        <defs>
          <linearGradient id={snowGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="56%" stopColor={isDark ? "#F0F9FF" : "#F8FAFC"} />
            <stop offset="100%" stopColor={isDark ? "#BAE6FD" : "#BFDBFE"} />
          </linearGradient>
          <linearGradient id={dropGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop
              offset="60%"
              stopColor={isDark ? "#BAE6FD" : "#93C5FD"}
              stopOpacity="0.92"
            />
            <stop
              offset="100%"
              stopColor={isDark ? "#7DD3FC" : "#60A5FA"}
              stopOpacity="0.88"
            />
          </linearGradient>
        </defs>

        {/* Sculpted organic snow drift along card top edge */}
        <path
          d={spec.mainSnowPath}
          fill={`url(#${snowGradId})`}
          stroke={isDark ? "rgba(224, 242, 254, 0.42)" : "rgba(148, 163, 184, 0.52)"}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Crisp top snow crest specular highlight */}
        <path
          d={spec.highlightPath}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity={isDark ? 0.92 : 0.95}
        />

        {/* Delicate crystalline frost glints */}
        {spec.glints.map((g, idx) => (
          <GlintGroup
            key={idx}
            $animate={shouldAnimate}
            $delay={`${idx * 1.3}s`}
            style={{ transformOrigin: `${g.x}px ${g.y}px` }}
          >
            <path
              d={`M${g.x} ${g.y - 3.2} L${g.x + 0.9} ${g.y - 0.9} L${g.x + 3.2} ${g.y} L${g.x + 0.9} ${g.y + 0.9} L${g.x} ${g.y + 3.2} L${g.x - 0.9} ${g.y + 0.9} L${g.x - 3.2} ${g.y} L${g.x - 0.9} ${g.y - 0.9} Z`}
              fill={isDark ? "#E0F2FE" : "#60A5FA"}
              opacity={isDark ? 0.85 : 0.65}
            />
          </GlintGroup>
        ))}

        {/* Slow glistening melting droplets */}
        {shouldAnimate &&
          spec.droplets.map((d, idx) => (
            <DropletGroup
              key={idx}
              $kind={d.kind}
              $delay={d.delay}
              $dur={d.dur}
              style={{ transformOrigin: `${d.cx}px ${d.cy}px` }}
            >
              <path
                d={`M${d.cx} ${d.cy - 1.5} C${d.cx} ${d.cy - 1.5}, ${d.cx + 2.3} ${d.cy + 2.0}, ${d.cx + 2.3} ${d.cy + 3.6} A2.3 2.3 0 1 1 ${d.cx - 2.3} ${d.cy + 3.6} C${d.cx - 2.3} ${d.cy + 2.0}, ${d.cx} ${d.cy - 1.5}, ${d.cx} ${d.cy - 1.5} Z`}
                fill={`url(#${dropGradId})`}
                stroke={isDark ? "rgba(255,255,255,0.45)" : "rgba(96,165,250,0.45)"}
                strokeWidth="0.45"
              />
              <circle
                cx={d.cx - 0.65}
                cy={d.cy + 3.0}
                r="0.65"
                fill="#FFFFFF"
                opacity="0.92"
              />
            </DropletGroup>
          ))}
      </svg>
    </SnowCapOverlay>
  );
}

const SnowCapOverlay = styled.div`
  position: absolute;
  top: -8px;
  left: 10px;
  right: 10px;
  height: 30px;
  pointer-events: none;
  user-select: none;
  z-index: 4;
  overflow: visible;
  filter: ${({ $isDark }) =>
    $isDark
      ? "drop-shadow(0 3px 6px rgba(0, 0, 0, 0.55)) drop-shadow(0 0 8px rgba(186, 230, 253, 0.16))"
      : "drop-shadow(0 2px 4px rgba(100, 116, 139, 0.18))"};

  @media print {
    display: none;
  }
`;

const DropletGroup = styled.g`
  animation: ${({ $kind }) => ($kind === "b" ? meltDripB : meltDripA)}
    ${({ $dur }) => $dur} ease-in-out ${({ $delay }) => $delay} infinite;
`;

const GlintGroup = styled.g`
  ${({ $animate, $delay }) =>
    $animate &&
    css`
      animation: ${frostShimmer} 4.2s ease-in-out ${$delay} infinite;
    `}
`;
