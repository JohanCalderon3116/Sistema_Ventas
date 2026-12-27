import styled from "styled-components";
import { useChristmas } from "../../context/ChristmasContext";
import { ConfigModuleHolidayIcon } from "./ConfigModuleHolidayIcons";
import { PenguinCharacter } from "../../characters/PenguinCharacter";
import { ElfCharacter } from "../../characters/ElfCharacter";

export function PageHeaderHolidayBadge({ moduleKey, label }) {
  const { isChristmasActive, isDark } = useChristmas();
  if (!isChristmasActive) return null;

  return (
    <LeftHeaderSlot aria-hidden="true" data-christmas-page-accent={moduleKey}>
      <ConfigModuleHolidayIcon moduleKey={moduleKey} size={58} />
      {label && <AccentLabel $isDark={isDark}>{label}</AccentLabel>}
    </LeftHeaderSlot>
  );
}

export function SectionHolidayEmblem({ moduleKey, size = 66 }) {
  const { isChristmasActive } = useChristmas();
  if (!isChristmasActive) return null;

  return (
    <CenterSlot aria-hidden="true" data-christmas-section-emblem={moduleKey}>
      <ConfigModuleHolidayIcon moduleKey={moduleKey} size={size} />
    </CenterSlot>
  );
}

export function UtilityPageHolidayCompanion({ variant = "restricted" }) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();
  if (!isChristmasActive) return null;

  return (
    <CompanionWrap aria-hidden="true" data-christmas-utility={variant}>
      {variant === "restricted" ? (
        <PenguinCharacter
          state="idle"
          animate={shouldAnimate}
          isDark={isDark}
          size={86}
        />
      ) : (
        <ElfCharacter
          state="idle"
          animate={shouldAnimate}
          isDark={isDark}
          size={96}
        />
      )}
    </CompanionWrap>
  );
}

const LeftHeaderSlot = styled.div`
  position: absolute;
  left: 4px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  pointer-events: none;
  user-select: none;

  @media (max-width: 768px) {
    display: none;
  }

  @media print {
    display: none;
  }
`;

const AccentLabel = styled.span`
  font-size: 11px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(17, 17, 17, 0.04)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(17, 17, 17, 0.08)"};
`;

const CenterSlot = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 4px;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;

const CompanionWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;
