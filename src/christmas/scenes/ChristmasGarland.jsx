import { useMemo } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../context/ChristmasContext";

/**
 * Computes exact Y coordinate (in px) along 5 graceful catenary swags
 * spanning 0..100% viewport width so every unstretched CSS glass bulb hangs
 * directly from the wire with zero aspect-ratio distortion at any resolution.
 */
function getWireY(xPct, compact) {
  const swagWidth = 20; // 5 swags across 100%
  const u = (xPct % swagWidth) / swagWidth;
  const topY = compact ? 1.5 : 2;
  const sagDepth = compact ? 11 : 15;
  // Quadratic Bezier P0=topY, P1=topY + 2*sagDepth, P2=topY -> topY + 4*sagDepth*u*(1-u)
  return topY + 4 * sagDepth * u * (1 - u);
}

const BULB_POSITIONS_PCT = [
  3.5, 8.2, 13.0, 17.4,
  23.2, 28.0, 32.8, 37.4,
  43.2, 48.0, 52.8, 57.4,
  63.2, 68.0, 72.8, 77.4,
  83.2, 88.0, 92.8, 97.0,
];

const LUXURY_PALETTES = {
  default: [
    { core: "#FFFBEB", glass: "#FDE68A", glow: "rgba(251, 191, 36, 0.72)", outer: "rgba(245, 158, 11, 0.24)" },
    { core: "#FFF7ED", glass: "#FDBA74", glow: "rgba(251, 146, 60, 0.65)", outer: "rgba(234, 88, 12, 0.2)" },
    { core: "#FFF1F2", glass: "#FB7185", glow: "rgba(244, 63, 94, 0.68)", outer: "rgba(225, 29, 72, 0.22)" },
    { core: "#FFFBEB", glass: "#FEF08A", glow: "rgba(253, 224, 71, 0.72)", outer: "rgba(250, 204, 21, 0.22)" },
    { core: "#ECFDF5", glass: "#34D399", glow: "rgba(16, 185, 129, 0.65)", outer: "rgba(5, 150, 105, 0.2)" },
    { core: "#F5F3FF", glass: "#C4B5FD", glow: "rgba(167, 139, 250, 0.68)", outer: "rgba(139, 92, 246, 0.22)" },
  ],
  velitas: [
    { core: "#FFFFFF", glass: "#FEF08A", glow: "rgba(253, 224, 71, 0.85)", outer: "rgba(245, 158, 11, 0.3)" },
    { core: "#FFFBEB", glass: "#FBBF24", glow: "rgba(251, 191, 36, 0.8)", outer: "rgba(217, 119, 6, 0.28)" },
    { core: "#FFF7ED", glass: "#FB923C", glow: "rgba(249, 115, 22, 0.76)", outer: "rgba(234, 88, 12, 0.26)" },
  ],
  newyear: [
    { core: "#FFFFFF", glass: "#FEF08A", glow: "rgba(253, 224, 71, 0.8)", outer: "rgba(234, 179, 8, 0.26)" },
    { core: "#FFFFFF", glass: "#F8FAFC", glow: "rgba(226, 232, 240, 0.75)", outer: "rgba(148, 163, 184, 0.22)" },
    { core: "#F5F3FF", glass: "#C4B5FD", glow: "rgba(167, 139, 250, 0.78)", outer: "rgba(139, 92, 246, 0.26)" },
  ],
  reyes: [
    { core: "#FFFFFF", glass: "#FEF08A", glow: "rgba(253, 224, 71, 0.8)", outer: "rgba(217, 119, 6, 0.25)" },
    { core: "#EFF6FF", glass: "#93C5FD", glow: "rgba(59, 130, 246, 0.72)", outer: "rgba(37, 99, 235, 0.22)" },
    { core: "#F5F3FF", glass: "#C4B5FD", glow: "rgba(139, 92, 246, 0.75)", outer: "rgba(109, 40, 217, 0.24)" },
  ],
};

/**
 * Architectural luxury string fairy lights draped cleanly along the top edge.
 * - Unstretched, razor-sharp 1:1 teardrop glass bulbs at every viewport width
 * - Smooth multi-layer radial ambient glow (zero hard disc edges)
 * - Adapts palette organically to Colombia calendar phases (Velitas, Fin de Año, Reyes)
 * - Strictly pointer-events: none and stops clear of the top-right theme button
 */
export function ChristmasGarland({ compact = false, rightOffset }) {
  const { isChristmasActive, shouldAnimate, isDark, phaseId } = useChristmas();

  const palette = useMemo(() => {
    if (phaseId === "velitas" || phaseId === "novenas") return LUXURY_PALETTES.velitas;
    if (phaseId === "findeano" || phaseId === "anonuevo") return LUXURY_PALETTES.newyear;
    if (phaseId === "reyes") return LUXURY_PALETTES.reyes;
    return LUXURY_PALETTES.default;
  }, [phaseId]);

  const bulbs = useMemo(
    () =>
      BULB_POSITIONS_PCT.map((xPct, idx) => {
        const yPx = getWireY(xPct, compact);
        const swatch = palette[idx % palette.length];
        // Slight natural hang angle following the catenary slope
        const u = (xPct % 20) / 20;
        const tiltDeg = (0.5 - u) * 14;
        return {
          idx,
          xPct,
          yPx,
          tiltDeg,
          swatch,
          duration: 3.2 + (idx % 5) * 0.55,
          delay: (idx % 7) * 0.42,
        };
      }),
    [compact, palette],
  );

  if (!isChristmasActive) return null;

  const wireTop = compact ? 1.5 : 2;
  const wireCtrl = compact ? 23.5 : 32;
  const wireColor = isDark ? "rgba(161, 161, 170, 0.36)" : "rgba(71, 85, 105, 0.30)";
  const wireHighlight = isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.55)";

  return (
    <GarlandWrap
      $compact={compact}
      $rightOffset={rightOffset}
      aria-hidden="true"
      data-christmas-garland="true"
    >
      {/* Ultra-fine catenary wire (1.2px hair-thin cord — zero clunky ribbon) */}
      <WireSvg
        viewBox="0 0 1000 36"
        preserveAspectRatio="none"
        width="100%"
        height="36"
      >
        <path
          d={`M0 ${wireTop} Q100 ${wireCtrl} 200 ${wireTop} Q300 ${wireCtrl} 400 ${wireTop} Q500 ${wireCtrl} 600 ${wireTop} Q700 ${wireCtrl} 800 ${wireTop} Q900 ${wireCtrl} 1000 ${wireTop}`}
          fill="none"
          stroke={wireColor}
          strokeWidth="1.35"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M0 ${wireTop - 0.6} Q100 ${wireCtrl - 0.8} 200 ${wireTop - 0.6} Q300 ${wireCtrl - 0.8} 400 ${wireTop - 0.6} Q500 ${wireCtrl - 0.8} 600 ${wireTop - 0.6} Q700 ${wireCtrl - 0.8} 800 ${wireTop - 0.6} Q900 ${wireCtrl - 0.8} 1000 ${wireTop - 0.6}`}
          fill="none"
          stroke={wireHighlight}
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </WireSvg>

      {/* Individually positioned crisp 1:1 glass fairy bulbs */}
      {bulbs.map((b) => (
        <BulbAnchor
          key={b.idx}
          $hideOnMobile={b.idx % 2 === 1}
          style={{
            left: `${b.xPct}%`,
            top: `${b.yPx}px`,
            transform: `translate(-50%, -1px) rotate(${b.tiltDeg.toFixed(1)}deg)`,
          }}
        >
          {/* Soft multi-stop radial atmospheric halo (no harsh circle border) */}
          <BulbHalo
            $compact={compact}
            $isDark={isDark}
            $glow={b.swatch.glow}
            $outer={b.swatch.outer}
            animate={
              shouldAnimate
                ? {
                    opacity: isDark ? [0.35, 0.95, 0.35] : [0.22, 0.65, 0.22],
                    scale: [0.85, 1.18, 0.85],
                  }
                : { opacity: isDark ? 0.65 : 0.4, scale: 1 }
            }
            transition={{
              duration: b.duration,
              delay: b.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Tiny dark brushed-metal socket */}
          <Socket $isDark={isDark} />

          {/* Crisp teardrop glass bulb with glowing incandescent core */}
          <GlassBulb
            $compact={compact}
            $isDark={isDark}
            $core={b.swatch.core}
            $glass={b.swatch.glass}
            $glow={b.swatch.glow}
            animate={
              shouldAnimate
                ? { opacity: [0.68, 1, 0.68] }
                : { opacity: 0.92 }
            }
            transition={{
              duration: b.duration,
              delay: b.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <GlassSpecular />
          </GlassBulb>
        </BulbAnchor>
      ))}
    </GarlandWrap>
  );
}

const GarlandWrap = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: ${({ $rightOffset }) => $rightOffset || "74px"};
  height: ${({ $compact }) => ($compact ? "32px" : "44px")};
  pointer-events: none;
  user-select: none;
  z-index: 2;
  overflow: visible;

  @media (max-width: 640px) {
    right: ${({ $rightOffset }) => $rightOffset || "66px"};
  }

  @media print {
    display: none;
  }
`;

const WireSvg = styled.svg`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 36px;
  display: block;
  overflow: visible;
`;

const BulbAnchor = styled.div`
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: top center;

  @media (max-width: 640px) {
    display: ${({ $hideOnMobile }) => ($hideOnMobile ? "none" : "flex")};
  }
`;

const Socket = styled.span`
  width: 4px;
  height: 3.5px;
  border-radius: 1px 1px 0.5px 0.5px;
  background: ${({ $isDark }) =>
    $isDark
      ? "linear-gradient(180deg, #52525B 0%, #27272A 100%)"
      : "linear-gradient(180deg, #64748B 0%, #334155 100%)"};
  box-shadow: 0 0.5px 1px rgba(0, 0, 0, 0.35);
  z-index: 2;
`;

const GlassBulb = styled(motion.span)`
  position: relative;
  width: ${({ $compact }) => ($compact ? "5.5px" : "6.8px")};
  height: ${({ $compact }) => ($compact ? "8px" : "9.8px")};
  margin-top: -0.5px;
  border-radius: 48% 48% 52% 52% / 36% 36% 64% 64%;
  background: ${({ $core, $glass }) =>
    `radial-gradient(circle at 42% 36%, ${$core} 0%, ${$glass} 62%, ${$glass} 100%)`};
  box-shadow: ${({ $isDark, $glow }) =>
    $isDark
      ? `0 0 6px 1px ${$glow}, inset 0 -1.5px 2px rgba(0, 0, 0, 0.18)`
      : `0 1px 4px ${$glow}, inset 0 -1px 2px rgba(0, 0, 0, 0.14)`};
  z-index: 2;
`;

const GlassSpecular = styled.span`
  position: absolute;
  top: 2px;
  left: 1.4px;
  width: 1.6px;
  height: 2.6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  transform: rotate(-12deg);
`;

const BulbHalo = styled(motion.span)`
  position: absolute;
  top: ${({ $compact }) => ($compact ? "-4px" : "-7px")};
  left: 50%;
  width: ${({ $compact }) => ($compact ? "22px" : "30px")};
  height: ${({ $compact }) => ($compact ? "22px" : "30px")};
  margin-left: ${({ $compact }) => ($compact ? "-11px" : "-15px")};
  border-radius: 999px;
  background: ${({ $glow, $outer }) =>
    `radial-gradient(circle, ${$glow} 0%, ${$outer} 38%, rgba(0, 0, 0, 0) 72%)`};
  filter: ${({ $isDark }) => ($isDark ? "blur(1.5px)" : "blur(1px)")};
  z-index: 1;
`;
