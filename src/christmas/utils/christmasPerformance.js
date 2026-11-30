/**
 * Decorative-only performance & route intensity profiles.
 * Ensures smooth rendering on modest hardware and zero distraction in operational views.
 */

export function detectPerformanceTier() {
  if (typeof window === "undefined") return "medium";

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const smallViewport = window.innerWidth < 768;

  if (smallViewport || cores <= 2 || memory <= 2) {
    return "low";
  }
  if (cores >= 8 && memory >= 8 && window.innerWidth >= 1200) {
    return "high";
  }
  return "medium";
}

export function prefersReducedMotionQuery() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Returns visual density configuration based on the current route.
 * Public/welcome screens (Login, Home) get rich festive presence;
 * operational screens (POS, tables, inventory, dashboard) stay ultra-discreet.
 */
export function getRouteDecorationProfile(pathname = "/") {
  const path = pathname.toLowerCase();

  if (path.startsWith("/login")) {
    return {
      zone: "login",
      snowLevel: "showcase",
      flakeMultiplier: 1.0,
      opacityMultiplier: 1.0,
      edgeBias: 0.2,
      zIndex: 1,
    };
  }

  if (path === "/" || path === "/home") {
    return {
      zone: "home",
      snowLevel: "moderate",
      flakeMultiplier: 0.62,
      opacityMultiplier: 0.72,
      edgeBias: 0.45,
      zIndex: 18,
    };
  }

  if (path.startsWith("/pos")) {
    return {
      zone: "pos",
      snowLevel: "whisper",
      flakeMultiplier: 0.2,
      opacityMultiplier: 0.35,
      edgeBias: 0.88,
      zIndex: 18,
    };
  }

  if (path.startsWith("/dashboard")) {
    return {
      zone: "dashboard",
      snowLevel: "subtle",
      flakeMultiplier: 0.3,
      opacityMultiplier: 0.45,
      edgeBias: 0.72,
      zIndex: 18,
    };
  }

  if (path.startsWith("/miperfil")) {
    return {
      zone: "perfil",
      snowLevel: "moderate",
      flakeMultiplier: 0.48,
      opacityMultiplier: 0.62,
      edgeBias: 0.55,
      zIndex: 18,
    };
  }

  if (path.startsWith("/inventario") || path.startsWith("/configuracion")) {
    return {
      zone: "operational",
      snowLevel: "subtle",
      flakeMultiplier: 0.28,
      opacityMultiplier: 0.42,
      edgeBias: 0.78,
      zIndex: 18,
    };
  }

  return {
    zone: "default",
    snowLevel: "subtle",
    flakeMultiplier: 0.35,
    opacityMultiplier: 0.5,
    edgeBias: 0.65,
    zIndex: 18,
  };
}

export const TIER_BASE_FLAKES = {
  low: 28,
  medium: 52,
  high: 76,
};
