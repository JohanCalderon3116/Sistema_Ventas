import { useChristmas } from "../context/ChristmasContext";

const logoIconOriginal = "/SoftCreate POS icon.svg";
const logoFullOriginal = "/SoftCreate POS full.svg";
const logoFullDarkOriginal = "/SoftCreate POS full dark.svg";
const logoIconNavidad = "/SoftCreate POS icon navidad.svg";
const logoFullNavidad = "/SoftCreate POS full navidad.svg";
const logoFullDarkNavidad = "/SoftCreate POS full dark navidad.svg";

export function ChristmasLogo({
  variant = "full",
  forceTheme,
  alt = "SoftCreate POS",
  className,
  style,
  width,
  height,
  decoding = "async",
  fetchPriority,
}) {
  const { isChristmasActive, isDark } = useChristmas();
  const darkMode =
    forceTheme === "dark" ? true : forceTheme === "light" ? false : isDark;

  let src;
  let intrinsicWidth;
  let intrinsicHeight;

  if (variant === "icon") {
    src = isChristmasActive ? logoIconNavidad : logoIconOriginal;
    intrinsicWidth = isChristmasActive ? 82 : 64;
    intrinsicHeight = isChristmasActive ? 82 : 64;
  } else {
    if (isChristmasActive) {
      src = darkMode ? logoFullDarkNavidad : logoFullNavidad;
      intrinsicWidth = 426;
      intrinsicHeight = 84;
    } else {
      src = darkMode ? logoFullDarkOriginal : logoFullOriginal;
      intrinsicWidth = 396;
      intrinsicHeight = 64;
    }
  }

  return (
    <img
      src={src}
      alt={alt || "SoftCreate POS"}
      width={width ?? intrinsicWidth}
      height={height ?? intrinsicHeight}
      decoding={decoding}
      fetchPriority={fetchPriority}
      className={className}
      style={style}
      data-christmas-logo={isChristmasActive ? "navidad-2026" : "original"}
    />
  );
}
