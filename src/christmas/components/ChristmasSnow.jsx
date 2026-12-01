import { useEffect, useMemo, useRef } from "react";
import styled from "styled-components";
import { useLocation } from "react-router-dom";
import { useChristmas } from "../context/ChristmasContext";
import {
  getRouteDecorationProfile,
  TIER_BASE_FLAKES,
} from "../utils/christmasPerformance";

/**
 * Generates pre-rendered offscreen sprite canvases for ultra-fast 60fps snowfall
 * with rich visual variety (6-arm dendrite crystals, geometric stars, soft bokeh,
 * ice diamonds, and subtle phase-specific accent motes).
 */
function buildSnowSprites(isDark, snowMood) {
  const sprites = [];

  const createSprite = (size, drawFn) => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.translate(size / 2, size / 2);
      drawFn(ctx, size / 2);
    }
    return c;
  };

  const crystalMain = isDark
    ? "rgba(255, 255, 255, 0.96)"
    : "rgba(78, 110, 154, 0.9)";
  const crystalCore = isDark
    ? "rgba(224, 242, 254, 0.95)"
    : "rgba(241, 247, 255, 0.96)";
  const crystalAccent = isDark
    ? "rgba(196, 181, 253, 0.88)"
    : "rgba(109, 78, 198, 0.72)";

  // 0: Detailed 6-arm crystalline dendrite snowflake
  sprites.push(
    createSprite(48, (ctx, r) => {
      const arm = r * 0.78;
      ctx.strokeStyle = crystalMain;
      ctx.lineWidth = isDark ? 1.8 : 2.2;
      ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -arm);
        // Outer chevron branch
        ctx.moveTo(0, -arm * 0.64);
        ctx.lineTo(-arm * 0.24, -arm * 0.82);
        ctx.moveTo(0, -arm * 0.64);
        ctx.lineTo(arm * 0.24, -arm * 0.82);
        // Inner chevron branch
        ctx.moveTo(0, -arm * 0.36);
        ctx.lineTo(-arm * 0.2, -arm * 0.5);
        ctx.moveTo(0, -arm * 0.36);
        ctx.lineTo(arm * 0.2, -arm * 0.5);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = crystalCore;
      ctx.beginPath();
      ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }),
  );

  // 1: Geometric 6-point winter frost star
  sprites.push(
    createSprite(40, (ctx, r) => {
      const outer = r * 0.74;
      const inner = r * 0.28;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / 6 - Math.PI / 2;
        const x = Math.cos(angle) * rad;
        const y = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = isDark
        ? "rgba(240, 249, 255, 0.92)"
        : "rgba(219, 234, 254, 0.92)";
      ctx.fill();
      ctx.strokeStyle = isDark
        ? "rgba(186, 230, 253, 0.72)"
        : "rgba(78, 110, 154, 0.78)";
      ctx.lineWidth = isDark ? 1.4 : 1.5;
      ctx.stroke();
    }),
  );

  // 2: Soft radial snow-bokeh orb (atmospheric depth)
  sprites.push(
    createSprite(36, (ctx, r) => {
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.85);
      if (isDark) {
        grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        grad.addColorStop(0.42, "rgba(224, 242, 254, 0.52)");
        grad.addColorStop(1, "rgba(224, 242, 254, 0)");
      } else {
        grad.addColorStop(0, "rgba(248, 251, 255, 0.95)");
        grad.addColorStop(0.38, "rgba(147, 184, 230, 0.72)");
        grad.addColorStop(0.72, "rgba(96, 128, 174, 0.36)");
        grad.addColorStop(1, "rgba(96, 128, 174, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }),
  );

  // 3: Crisp 4-point glacial ice sparkle
  sprites.push(
    createSprite(32, (ctx, r) => {
      const outer = r * 0.78;
      const inner = r * 0.19;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / 4;
        const x = Math.cos(angle) * rad;
        const y = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = crystalAccent;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }),
  );

  // 4: Phase-aware expressive ambient sprite so Colombia date changes are unmistakable
  sprites.push(
    createSprite(44, (ctx, r) => {
      if (snowMood === "velitas") {
        // Warm glowing Colombian candle flame bokeh orb
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.92);
        grad.addColorStop(0, "rgba(255, 251, 235, 1)");
        grad.addColorStop(0.28, "rgba(253, 224, 71, 0.92)");
        grad.addColorStop(
          0.62,
          isDark ? "rgba(249, 115, 22, 0.45)" : "rgba(234, 88, 12, 0.56)",
        );
        grad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
        ctx.fill();
      } else if (snowMood === "warm" || snowMood === "magical") {
        // Novenas & Nochebuena warm golden starlight glow
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.85);
        grad.addColorStop(0, "rgba(254, 249, 195, 0.98)");
        grad.addColorStop(
          0.42,
          isDark ? "rgba(251, 191, 36, 0.58)" : "rgba(217, 119, 6, 0.58)",
        );
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        const outer = r * 0.7;
        const inner = r * 0.16;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? outer : inner;
          const angle = (i * Math.PI) / 4;
          const x = Math.cos(angle) * rad;
          const y = Math.sin(angle) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = isDark ? "#FEF08A" : "#D97706";
        ctx.fill();
      } else if (snowMood === "sparkle" || snowMood === "starlight") {
        // Fin de Año, Año Nuevo & Reyes Magos radiant golden-violet star
        const outer = r * 0.84;
        const inner = r * 0.2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? outer : inner;
          const angle = (i * Math.PI) / 4;
          const x = Math.cos(angle) * rad;
          const y = Math.sin(angle) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle =
          snowMood === "starlight"
            ? isDark
              ? "rgba(253, 224, 71, 0.96)"
              : "rgba(99, 102, 241, 0.82)"
            : isDark
              ? "rgba(253, 224, 71, 0.95)"
              : "rgba(217, 119, 6, 0.82)";
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      } else if (snowMood === "playful") {
        // Día de los Inocentes joyful confetti diamond
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = isDark ? "#F472B6" : "#EC4899";
        ctx.beginPath();
        ctx.roundRect(-r * 0.42, -r * 0.24, r * 0.84, r * 0.48, 3);
        ctx.fill();
        ctx.fillStyle = "#FBBF24";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
        ctx.fill();
      } else if (snowMood === "festive") {
        // Navidad emerald + gold holiday twinkle
        const outer = r * 0.72;
        const inner = r * 0.24;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? outer : inner;
          const angle = (i * Math.PI) / 4;
          const x = Math.cos(angle) * rad;
          const y = Math.sin(angle) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = isDark
          ? "rgba(52, 211, 153, 0.9)"
          : "rgba(16, 185, 129, 0.78)";
        ctx.fill();
      } else {
        // Subtle icy-lavender crystal dot
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.75);
        grad.addColorStop(
          0,
          isDark ? "rgba(255, 255, 255, 0.95)" : "rgba(235, 240, 255, 0.95)",
        );
        grad.addColorStop(
          0.5,
          isDark ? "rgba(167, 139, 250, 0.5)" : "rgba(116, 92, 214, 0.58)",
        );
        grad.addColorStop(1, "rgba(139, 92, 246, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }),
  );

  return sprites;
}

function sampleHorizontalX(width, edgeBias) {
  if (edgeBias <= 0 || Math.random() > edgeBias) {
    return Math.random() * width;
  }
  const leftSide = Math.random() < 0.5;
  const band = width * 0.24;
  return leftSide ? Math.random() * band : width - Math.random() * band;
}

function createFlake(
  width,
  height,
  edgeBias,
  randomY = true,
  snowMood = "crisp",
  isDark = true,
) {
  // 3 parallax planes: 0 = far, 1 = mid, 2 = near
  const roll = Math.random();
  const depth = roll < 0.45 ? 0 : roll < 0.82 ? 1 : 2;

  // On special Colombian celebration dates, boost the share of phase-signature particles
  const specialPhaseBoost =
    snowMood === "velitas" ||
    snowMood === "sparkle" ||
    snowMood === "starlight" ||
    snowMood === "playful" ||
    snowMood === "magical";

  const spriteRoll = Math.random();
  let spriteIndex = 2; // bokeh
  if (specialPhaseBoost && spriteRoll > 0.56) {
    spriteIndex = 4;
  } else if (depth === 0) {
    spriteIndex = spriteRoll < 0.62 ? 2 : spriteRoll < 0.85 ? 3 : 4;
  } else if (depth === 1) {
    spriteIndex =
      spriteRoll < 0.44
        ? 0
        : spriteRoll < 0.72
          ? 1
          : spriteRoll < 0.88
            ? 2
            : 4;
  } else {
    spriteIndex =
      spriteRoll < 0.48
        ? 0
        : spriteRoll < 0.76
          ? 2
          : spriteRoll < 0.9
            ? 1
            : 4;
  }

  const sizeRanges = [
    [5, 9],
    [10, 16],
    [15, 22],
  ];
  const speedRanges = [
    [14, 26],
    [24, 42],
    [36, 58],
  ];
  const opacityRanges = isDark
    ? [
        [0.34, 0.56],
        [0.5, 0.78],
        [0.56, 0.86],
      ]
    : [
        [0.42, 0.64],
        [0.58, 0.82],
        [0.64, 0.88],
      ];

  const [sMin, sMax] = sizeRanges[depth];
  const [vMin, vMax] = speedRanges[depth];
  const [oMin, oMax] = opacityRanges[depth];

  return {
    x: sampleHorizontalX(width, edgeBias),
    y: randomY ? Math.random() * height : -28 - Math.random() * 60,
    depth,
    spriteIndex,
    size: sMin + Math.random() * (sMax - sMin),
    vy: vMin + Math.random() * (vMax - vMin),
    vxDrift: (Math.random() - 0.5) * (8 + depth * 6),
    swayAmp: 10 + Math.random() * (14 + depth * 8),
    swayFreq: 0.35 + Math.random() * 0.65,
    swayPhase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * (0.4 + depth * 0.45),
    baseOpacity: oMin + Math.random() * (oMax - oMin),
    twinklePhase: Math.random() * Math.PI * 2,
    twinkleSpeed: 0.7 + Math.random() * 1.4,
  };
}

/**
 * Multi-layer Canvas 2D winter snowfall.
 * - GPU-friendly sprite batching
 * - Pauses automatically on hidden tab & respects prefers-reduced-motion
 * - Balanced delicate visibility across the entire system in both Light and Dark themes
 * - Strictly pointer-events: none
 */
export function ChristmasSnow({ zIndexOverride, intensityOverride }) {
  const canvasRef = useRef(null);
  const location = useLocation();
  const {
    isChristmasActive,
    shouldAnimate,
    reducedMotion,
    isDark,
    performanceTier,
    phase,
  } = useChristmas();

  const routeProfile = useMemo(
    () => getRouteDecorationProfile(location.pathname),
    [location.pathname],
  );

  const snowMood = phase?.snowMood || "crisp";
  const effectiveZIndex =
    typeof zIndexOverride === "number" ? zIndexOverride : routeProfile.zIndex;
  const flakeMult =
    typeof intensityOverride === "number"
      ? intensityOverride
      : routeProfile.flakeMultiplier;
  const opacityMult = routeProfile.opacityMultiplier;
  const edgeBias = routeProfile.edgeBias;
  const isLoginZone = routeProfile.zone === "login";

  useEffect(() => {
    if (!isChristmasActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const sprites = buildSnowSprites(isDark, snowMood);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const baseFlakes = TIER_BASE_FLAKES[performanceTier] || 78;
    const count = Math.max(24, Math.round(baseFlakes * flakeMult));

    const flakes = Array.from({ length: count }, () =>
      createFlake(width, height, edgeBias, true, snowMood, isDark),
    );

    const renderFrame = (elapsedSec, dt) => {
      ctx.clearRect(0, 0, width, height);

      // Gentle dynamic winter breeze with occasional soft gusts
      const windGust =
        Math.sin(elapsedSec * 0.22) * 14 +
        Math.sin(elapsedSec * 0.57 + 1.3) * 8 +
        Math.max(0, Math.sin(elapsedSec * 0.11 - 0.8)) * 16;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        if (dt > 0) {
          const depthWind = 0.45 + f.depth * 0.35;
          const swayVx =
            Math.cos(elapsedSec * f.swayFreq + f.swayPhase) * f.swayAmp;
          f.x += (f.vxDrift + windGust * depthWind + swayVx) * dt;
          f.y += f.vy * dt;
          f.rotation += f.rotationSpeed * dt;

          if (f.y > height + 30) {
            const reset = createFlake(
              width,
              height,
              edgeBias,
              false,
              snowMood,
              isDark,
            );
            flakes[i] = reset;
            continue;
          }
          if (f.x > width + 36) f.x = -30;
          if (f.x < -36) f.x = width + 30;
        }

        const twinkle =
          0.78 + 0.22 * Math.sin(elapsedSec * f.twinkleSpeed + f.twinklePhase);
        // Smooth fade-in near top & fade-out near bottom edge
        const topFade = Math.min(1, Math.max(0, (f.y + 20) / 70));
        const bottomFade = Math.min(1, Math.max(0, (height - f.y + 10) / 80));

        // Gentle softening over the center reading band so content stays calm and legible
        let safeZoneFactor = 1;
        if (!isLoginZone) {
          const normX = f.x / Math.max(1, width);
          const distFromCenter = Math.abs(normX - 0.54) * 2;
          const inTopSky = f.y < 105;
          if (!inTopSky && distFromCenter < 0.72) {
            const minCenter = 0.62;
            safeZoneFactor =
              minCenter +
              (1 - minCenter) * Math.pow(distFromCenter / 0.72, 1.5);
          }
        }

        const alpha =
          f.baseOpacity *
          opacityMult *
          twinkle *
          topFade *
          bottomFade *
          safeZoneFactor;

        if (alpha <= 0.01) continue;

        const sprite = sprites[f.spriteIndex];
        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.translate(f.x, f.y);
        if (f.spriteIndex !== 2) {
          ctx.rotate(f.rotation);
        }
        const half = f.size / 2;
        ctx.drawImage(sprite, -half, -half, f.size, f.size);
        ctx.restore();
      }
    };

    // If reduced-motion or tab hidden, paint a single serene static frame and stop RAF
    if (!shouldAnimate) {
      if (reducedMotion) {
        renderFrame(0, 0);
      }
      return;
    }

    let rafId = null;
    let lastTs = performance.now();
    const startTs = lastTs;

    const loop = (ts) => {
      // Clamp dt to prevent huge jumps after wakeup
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const elapsedSec = (ts - startTs) / 1000;

      renderFrame(elapsedSec, dt);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    window.addEventListener("resize", resize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [
    isChristmasActive,
    shouldAnimate,
    reducedMotion,
    isDark,
    performanceTier,
    snowMood,
    flakeMult,
    opacityMult,
    edgeBias,
    isLoginZone,
  ]);

  if (!isChristmasActive) return null;

  return (
    <SnowCanvas
      ref={canvasRef}
      $zIndex={effectiveZIndex}
      aria-hidden="true"
      data-christmas-snow={routeProfile.snowLevel}
    />
  );
}

const SnowCanvas = styled.canvas`
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  user-select: none;
  z-index: ${({ $zIndex }) => $zIndex};

  @media print {
    display: none;
  }
`;
