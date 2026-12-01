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
 * Keeps the original delicate snowfall evenly visible across the entire system.
 */
export function getRouteDecorationProfile(pathname = "/") {
  const path = pathname.toLowerCase();

  if (path.startsWith("/login")) {
    return {
      zone: "login",
      snowLevel: "showcase",
      flakeMultiplier: 1.0,
      opacityMultiplier: 0.95,
      edgeBias: 0.15,
      zIndex: 1,
    };
  }

  if (path === "/" || path === "/home") {
    return {
      zone: "home",
      snowLevel: "moderate",
      flakeMultiplier: 0.85,
      opacityMultiplier: 0.78,
      edgeBias: 0.15,
      zIndex: 18,
    };
  }

  if (path.startsWith("/pos")) {
    return {
      zone: "pos",
      snowLevel: "moderate",
      flakeMultiplier: 0.85,
      opacityMultiplier: 0.75,
      edgeBias: 0.15,
      zIndex: 18,
    };
  }

  if (path.startsWith("/dashboard")) {
    return {
      zone: "dashboard",
      snowLevel: "moderate",
      flakeMultiplier: 0.85,
      opacityMultiplier: 0.75,
      edgeBias: 0.15,
      zIndex: 18,
    };
  }

  if (path.startsWith("/miperfil")) {
    return {
      zone: "perfil",
      snowLevel: "moderate",
      flakeMultiplier: 0.85,
      opacityMultiplier: 0.78,
      edgeBias: 0.15,
      zIndex: 18,
    };
  }

  if (path.startsWith("/inventario") || path.startsWith("/configuracion")) {
    return {
      zone: "operational",
      snowLevel: "moderate",
      flakeMultiplier: 0.85,
      opacityMultiplier: 0.75,
      edgeBias: 0.15,
      zIndex: 18,
    };
  }

  return {
    zone: "default",
    snowLevel: "moderate",
    flakeMultiplier: 0.85,
    opacityMultiplier: 0.75,
    edgeBias: 0.15,
    zIndex: 18,
  };
}

export const TIER_BASE_FLAKES = {
  low: 42,
  medium: 78,
  high: 112,
};
