import styled from "styled-components";
import { useChristmas } from "../context/ChristmasContext";

/**
 * Discreet user-controlled toggle to enable/disable Christmas decorations
 * (persisted in localStorage). Only visible while the Christmas season is active.
 *
 * Variants:
 * - "login": Positioned cleanly alongside the Login theme toggle button.
 * - "sidebar": Matches ToggleTema dimensions (42x42) inside Sidebar & MenuMovil.
 */
export function ChristmasToggle({ variant = "sidebar" }) {
  const { isSeasonActive, userEnabled, toggleUserEnabled, isDark } =
    useChristmas();

  if (!isSeasonActive) return null;

  const title = userEnabled
    ? "Desactivar decoraciones de Navidad"
    : "Activar decoraciones de Navidad";

  const icon = (
    <SnowflakeSvg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="2.5" x2="12" y2="21.5" />
      <line x1="3.8" y1="7.25" x2="20.2" y2="16.75" />
      <line x1="20.2" y1="7.25" x2="3.8" y2="16.75" />
      <polyline points="9.5 4.8 12 7.2 14.5 4.8" />
      <polyline points="9.5 19.2 12 16.8 14.5 19.2" />
      <polyline points="5.2 10.6 7.8 9.6 7.2 6.9" />
      <polyline points="18.8 13.4 16.2 14.4 16.8 17.1" />
      <polyline points="16.8 6.9 16.2 9.6 18.8 10.6" />
      <polyline points="7.2 17.1 7.8 14.4 5.2 13.4" />
      {!userEnabled && <line x1="3.5" y1="20.5" x2="20.5" y2="3.5" strokeWidth="2.2" />}
    </SnowflakeSvg>
  );

  if (variant === "login") {
    return (
      <LoginToggleBtn
        type="button"
        onClick={toggleUserEnabled}
        $isDark={isDark}
        $active={userEnabled}
        title={title}
        aria-label={title}
        aria-pressed={userEnabled}
      >
        {icon}
        {userEnabled && <ActiveDot aria-hidden="true" />}
      </LoginToggleBtn>
    );
  }

  return (
    <SidebarToggleBtn
      type="button"
      onClick={toggleUserEnabled}
      $isDark={isDark}
      $active={userEnabled}
      title={title}
      aria-label={title}
      aria-pressed={userEnabled}
    >
      {icon}
      {userEnabled && <ActiveDot aria-hidden="true" />}
    </SidebarToggleBtn>
  );
}

const SnowflakeSvg = styled.svg`
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
`;

const ActiveDot = styled.span`
  position: absolute;
  top: 6px;
  right: 6px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8b5cf6;
  box-shadow: 0 0 6px rgba(139, 92, 246, 0.7);
  pointer-events: none;
`;

const LoginToggleBtn = styled.button`
  position: fixed;
  top: 20px;
  right: 72px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  cursor: pointer;
  border: 1px solid
    ${({ $isDark, $active }) =>
      $active
        ? $isDark
          ? "rgba(167, 139, 250, 0.36)"
          : "rgba(124, 58, 237, 0.28)"
        : $isDark
          ? "rgba(255, 255, 255, 0.09)"
          : "rgba(17, 17, 17, 0.10)"};
  background: ${({ $isDark }) => ($isDark ? "#0D0D0D" : "#F7F7F8")};
  color: ${({ $isDark, $active }) =>
    $active
      ? $isDark
        ? "#C4B5FD"
        : "#7C3AED"
      : $isDark
        ? "#71717A"
        : "#71717A"};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease-out;

  &:hover {
    transform: translateY(-1px);
    border-color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#111111")};
    ${SnowflakeSvg} {
      transform: rotate(22deg) scale(1.06);
    }
  }
  &:active {
    transform: scale(0.96);
  }
`;

const SidebarToggleBtn = styled.button`
  position: relative;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: ${({ theme }) => theme.bgcards};
  border: 1px solid
    ${({ $isDark, $active, theme }) =>
      $active
        ? $isDark
          ? "rgba(167, 139, 250, 0.36)"
          : "rgba(124, 58, 237, 0.28)"
        : theme.color2};
  color: ${({ $isDark, $active, theme }) =>
    $active
      ? $isDark
        ? "#C4B5FD"
        : "#7C3AED"
      : theme.colorSubtitle};
  transition: all 0.2s ease-out;

  &:hover {
    transform: translateY(-1px);
    border-color: ${({ theme }) => theme.text};
    ${SnowflakeSvg} {
      transform: rotate(22deg) scale(1.06);
    }
  }
  &:active {
    transform: scale(0.96);
  }
`;
