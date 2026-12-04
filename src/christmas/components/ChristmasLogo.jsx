import { useChristmas } from "../context/ChristmasContext";

const logoIconOriginal = "/SoftCreate POS icon.svg";
const logoFullOriginal = "/SoftCreate POS full.svg";
const logoFullDarkOriginal = "/SoftCreate POS full dark.svg";
const logoIconNavidad = "/SoftCreate POS icon navidad.svg";
const logoFullNavidad = "/SoftCreate POS full navidad.svg";
const logoFullDarkNavidad = "/SoftCreate POS full dark navidad.svg";

/**
 * Renders the real Christmas Edition logo asset when the Christmas season is active,
 * and restores the exact original SoftCreate POS logo automatically when off-season or disabled.
 *
 * Props:
 * - variant: "full" | "icon" (default "full")
 * - forceTheme: "light" | "dark" | undefined (defaults to active app theme)
 * - className, style, alt: passed directly to <img> so parent styling stays untouched
 */
export function ChristmasLogo({
  variant = "full",
  forceTheme,
  alt = "SoftCreate POS",
  className,
  style,
}) {
  const { isChristmasActive, isDark } = useChristmas();
  const darkMode =
    forceTheme === "dark" ? true : forceTheme === "light" ? false : isDark;

  let src;
  if (variant === "icon") {
    src = isChristmasActive ? logoIconNavidad : logoIconOriginal;
  } else {
    if (isChristmasActive) {
      src = darkMode ? logoFullDarkNavidad : logoFullNavidad;
    } else {
      src = darkMode ? logoFullDarkOriginal : logoFullOriginal;
    }
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      data-christmas-logo={isChristmasActive ? "navidad-2026" : "original"}
    />
  );
}
