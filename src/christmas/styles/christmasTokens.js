/**
 * Purely decorative Christmas palette tokens.
 * NEVER overrides SoftCreate POS Light (#EEEEF0 / #F7F7F8) or Dark (#050505 / #0D0D0D) backgrounds.
 * Holiday color comes strictly from illustrations, logos, badges, snow highlights, and animations.
 */

export const CHRISTMAS_COLORS = {
  brandPurpleLight: "#A78BFA",
  brandPurple: "#8B5CF6",
  brandPurpleDeep: "#7C3AED",

  santaRedBright: "#EF4444",
  santaRed: "#DC2626",
  santaRedDeep: "#991B1B",

  hollyGreenLight: "#4ADE80",
  hollyGreen: "#16A34A",
  hollyGreenDeep: "#15803D",

  warmGoldBright: "#FDE68A",
  warmGold: "#FBBF24",
  warmGoldDeep: "#D97706",

  snowPure: "#FFFFFF",
  snowSoft: "#F8FAFC",
  snowIceShadowLight: "#BFDBFE",
  snowIceStrokeLight: "rgba(148, 163, 184, 0.48)",
  snowIceShadowDark: "#93C5FD",
  snowIceGlowDark: "rgba(224, 242, 254, 0.35)",

  dropletLight: "#93C5FD",
  dropletDark: "#BAE6FD",
};

export function isSoftCreateDarkTheme(theme, storeTheme) {
  if (storeTheme === "dark") return true;
  if (storeTheme === "light") return false;
  return (
    theme?.text === "#FFFFFF" ||
    theme?.bgtotal === "#050505" ||
    theme?.bgtotal === "#000000" ||
    theme?.bgtotal === "#121216" ||
    theme?.bgtotal === "#09090B" ||
    theme?.bgtotal === "#101010"
  );
}
