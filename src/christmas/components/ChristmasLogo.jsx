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
