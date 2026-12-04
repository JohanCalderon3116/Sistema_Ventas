import styled, { keyframes } from "styled-components";
import { CHRISTMAS_EDITION_BADGE } from "../config/christmasCalendar";
import { useChristmas } from "../context/ChristmasContext";

const gentleTwinkle = keyframes`
  0%, 100% { opacity: 0.78; transform: scale(0.95) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.12) rotate(12deg); }
`;

/**
 * Discreet "Navidad 2026" visual edition badge rendered ONLY on the Login screen
 * when the Christmas season is active. Keeps neutral SoftCreate surfaces intact.
 */
export function ChristmasLoginBadge() {
  const { isChristmasActive, calendar, phase, isDark, shouldAnimate } =
    useChristmas();

  if (!isChristmasActive) return null;

  const accent = phase?.accent || "#8B5CF6";
  const seasonYear = calendar?.seasonYear || new Date().getFullYear();

  return (
    <BadgeWrap aria-hidden="true" data-christmas-login-badge="true">
      <BadgePill $isDark={isDark} $accent={accent}>
        <SparkleIcon
          $animate={shouldAnimate}
          viewBox="0 0 16 16"
          width="13"
          height="13"
          fill="none"
        >
          <path
            d="M8 1.2L9.55 6.45L14.8 8L9.55 9.55L8 14.8L6.45 9.55L1.2 8L6.45 6.45L8 1.2Z"
            fill={accent}
          />
          <circle cx="8" cy="8" r="1.4" fill="#FFFFFF" />
        </SparkleIcon>
        <span className="edition">
          {CHRISTMAS_EDITION_BADGE} {seasonYear}
        </span>
        {phase?.shortLabel && phase.id !== "navidad" && (
          <>
            <span className="sep">•</span>
            <span className="phase">{phase.shortLabel}</span>
          </>
        )}
      </BadgePill>
    </BadgeWrap>
  );
}

const BadgeWrap = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin: -6px 0 14px;
  pointer-events: none;
  user-select: none;
`;

const BadgePill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.025em;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(17, 17, 17, 0.04)"};
  border: 1px solid
    ${({ $isDark, $accent }) =>
      $isDark ? `${$accent}45` : `${$accent}38`};
  color: ${({ $isDark }) => ($isDark ? "#E4E4E7" : "#27272A")};
  box-shadow: ${({ $isDark, $accent }) =>
    $isDark
      ? `0 0 14px -4px ${$accent}40`
      : `0 2px 10px -4px ${$accent}28`};

  .edition {
    font-weight: 700;
    color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#121216")};
  }

  .sep {
    opacity: 0.45;
  }

  .phase {
    font-weight: 500;
    color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
  }
`;

const SparkleIcon = styled.svg`
  flex-shrink: 0;
  animation: ${({ $animate }) => ($animate ? gentleTwinkle : "none")} 3.6s
    ease-in-out infinite;
`;
