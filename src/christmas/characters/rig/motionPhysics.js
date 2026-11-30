/**
 * Duolingo / Rive-inspired spring & easing physics presets for articulated 2D SVG rigs.
 * Emphasizes anticipation, overshoot, squash & stretch, and organic follow-through.
 */

export const SPRING_BOUNCY = {
  type: "spring",
  stiffness: 340,
  damping: 16,
  mass: 0.85,
};

export const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 420,
  damping: 22,
  mass: 0.75,
};

export const SPRING_SOFT = {
  type: "spring",
  stiffness: 180,
  damping: 18,
  mass: 1.0,
};

export const SPRING_SECONDARY = {
  type: "spring",
  stiffness: 160,
  damping: 11,
  mass: 0.9,
};

export const EASE_OVERSHOOT = [0.34, 1.56, 0.64, 1];
export const EASE_SMOOTH = [0.42, 0, 0.22, 1];
export const EASE_SNAP = [0.22, 1, 0.36, 1];

/**
 * Shared vibrant holiday character palette engineered for crisp contrast
 * on both SoftCreate Light (#F7F7F8 / #EEEEF0) and Dark (#0D0D0D / #050505) surfaces.
 */
export const RIG_PALETTE = {
  // Skin tones (warm friendly Duolingo tones)
  skinLight: "#FFD4B8",
  skinLightShade: "#F4B491",
  skinWarm: "#F2B893",
  skinWarmShade: "#DF9C74",
  skinDeep: "#C9855C",
  skinDeepShade: "#AF6C44",
  cheekBlush: "#FF8A9B",
  nosePink: "#F28B82",

  // Eyes & facial ink
  eyeWhite: "#FFFFFF",
  eyeStroke: "#CBD5E1",
  pupilDark: "#1A1625",
  mouthDark: "#6E1E2E",
  tongueCoral: "#FF7B89",

  // Holiday reds & greens
  santaRed: "#EF4444",
  santaRedDark: "#C81E1E",
  santaRedHighlight: "#F87171",
  elfGreen: "#22C55E",
  elfGreenDark: "#15803D",
  elfGreenLight: "#4ADE80",

  // Winter blues & purples (SoftCreate brand harmony)
  brandPurple: "#8B5CF6",
  brandPurpleDark: "#6D28D9",
  brandPurpleLight: "#C4B5FD",
  winterBlue: "#38BDF8",
  winterBlueDark: "#0284C7",
  navyDeep: "#1E293B",
  navyMid: "#334155",

  // Whites & snow (with cool slate shade so they read crisply on white cards)
  snowWhite: "#FFFFFF",
  snowShade: "#DCE8F7",
  snowStroke: "#94A3B8",

  // Warm gold & wood
  goldBright: "#FDE047",
  gold: "#FBBF24",
  goldDark: "#D97706",
  carrotOrange: "#FB923C",
  carrotDark: "#EA580C",
  woodBrown: "#8B5A2B",
  woodDark: "#5C3A1B",
  reindeerFur: "#B46A3C",
  reindeerDark: "#874B27",
  reindeerBelly: "#EAD0B3",
};
