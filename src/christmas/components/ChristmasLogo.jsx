import logoIconOriginal from "../../../public/SoftCreate POS icon.svg";
import logoFullOriginal from "../../../public/SoftCreate POS full.svg";
import logoFullDarkOriginal from "../../../public/SoftCreate POS full dark.svg";
import logoIconNavidad from "../../../public/SoftCreate POS icon navidad.svg";
import logoFullNavidad from "../../../public/SoftCreate POS full navidad.svg";
import logoFullDarkNavidad from "../../../public/SoftCreate POS full dark navidad.svg";
import { useChristmas } from "../context/ChristmasContext";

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
