import { useState } from "react";
import styled from "styled-components";
import { useLocation } from "react-router-dom";
import { CHRISTMAS_PHASE_LIST } from "../config/christmasCalendar";
import { useChristmas } from "../context/ChristmasContext";
import { useChristmasStore } from "../store/useChristmasStore";
import { Device } from "../../styles/breakpoints";

/**
 * Dev-only floating collapsible panel to preview every Colombia Christmas date
 * (Dec 1, 2026 – Jan 6, 2027) and the automatic out-of-season state ("off")
 * without touching the real system clock or operational dates.
 *
 * Rendered ONLY in DEV builds or when ?christmasPreview=... is passed in the URL.
 */
export function ChristmasDevBar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const {
    showDevBar,
    calendar,
    phase,
    phaseId,
    isChristmasActive,
    setPreviewKey,
    performanceTier,
    reducedMotion,
    isDark,
  } = useChristmas();
  const showcaseOpen = useChristmasStore((s) => s.showcaseOpen);
  const toggleShowcaseOpen = useChristmasStore((s) => s.toggleShowcaseOpen);

  // Strictly never rendered in production builds or by default unless explicitly
  // requested via ?christmasDev=1 in development.
  if (!import.meta.env.DEV || !showDevBar) return null;

  const isLoginRoute = location.pathname.startsWith("/login");
  const isPosRoute = location.pathname.startsWith("/pos");
  const activeAccent = phase?.accent || "#71717A";

  const statusText = !calendar.isSeasonActive
    ? "Fuera de temporada (off)"
    : `${phase?.shortLabel || phaseId} (${phase?.dateRangeLabel || ""})`;

  return (
    <Wrapper
      $isLoginRoute={isLoginRoute}
      $isPosRoute={isPosRoute}
      data-christmas-dev-bar="true"
    >
      {open && (
        <Panel $isDark={isDark} role="dialog" aria-label="Selector dev Navidad 2026">
          <PanelHeader $isDark={isDark}>
            <div>
              <span className="eyebrow">DEV PREVIEW • AMERICA/BOGOTA</span>
              <strong>Calendario Navidad {calendar.seasonYear || new Date().getFullYear()}</strong>
            </div>
            <CloseBtn
              type="button"
              $isDark={isDark}
              onClick={() => setOpen(false)}
              aria-label="Cerrar panel preview"
            >
              ×
            </CloseBtn>
          </PanelHeader>

          <MetaStrip $isDark={isDark}>
            <span>
              Fecha real: <strong>{calendar.realIsoDate}</strong> ({calendar.realBogotaTime})
            </span>
            <span>
              Simulada: <strong>{calendar.effectiveIsoDate}</strong>
            </span>
            <span>
              Modo: <strong>{calendar.isPreviewMode ? "Preview" : "Real"}</strong> •{" "}
              Tier: <strong>{performanceTier}</strong>
              {reducedMotion ? " • ReducedMotion" : ""}
            </span>
          </MetaStrip>

          <QuickControls>
            <ActionChip
              type="button"
              $isDark={isDark}
              $selected={!calendar.isPreviewMode}
              onClick={() => setPreviewKey("real")}
            >
              Fecha real ({calendar.isRealSeasonActive ? "activa" : "off"})
            </ActionChip>
            <ActionChip
              type="button"
              $isDark={isDark}
              $selected={calendar.previewKey === "off"}
              $danger
              onClick={() => setPreviewKey("off")}
            >
              Off (1 ene+)
            </ActionChip>
            <ActionChip
              type="button"
              $isDark={isDark}
              $selected={showcaseOpen}
              onClick={() => {
                toggleShowcaseOpen();
                setOpen(false);
              }}
            >
              {showcaseOpen ? "Cerrar Galería" : "Galería Personajes"}
            </ActionChip>
          </QuickControls>

          <PhaseGrid>
            {CHRISTMAS_PHASE_LIST.map((item) => {
              const selected =
                calendar.isSeasonActive && calendar.phaseId === item.id;
              return (
                <PhaseBtn
                  key={item.id}
                  type="button"
                  $isDark={isDark}
                  $selected={selected}
                  $accent={item.accent}
                  onClick={() => setPreviewKey(item.id)}
                  title={`${item.label} (${item.dateRangeLabel}) — ${item.description}`}
                >
                  <span className="dot" style={{ background: item.accent }} />
                  <span className="texts">
                    <strong>{item.shortLabel}</strong>
                    <small>{item.dateRangeLabel}</small>
                  </span>
                </PhaseBtn>
              );
            })}
          </PhaseGrid>

          {phase && (
            <PhaseDescription $isDark={isDark}>
              <strong>{phase.label}:</strong> {phase.description}
            </PhaseDescription>
          )}
        </Panel>
      )}

      <TriggerPill
        type="button"
        $isDark={isDark}
        $active={isChristmasActive}
        $accent={activeAccent}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        title="Abrir selector de fechas de Navidad 2026 (solo desarrollo)"
      >
        <span
          className="status-dot"
          style={{
            background: isChristmasActive ? activeAccent : "#71717A",
          }}
        />
        <span className="tag">DEV NAVIDAD</span>
        <span className="sep">•</span>
        <span className="current">{statusText}</span>
        <span className="caret">{open ? "▾" : "▴"}</span>
      </TriggerPill>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  position: fixed;
  ${({ $isPosRoute }) =>
    $isPosRoute
      ? `
    top: 6px;
    right: 14px;
    left: auto;
    bottom: auto;
    flex-direction: column-reverse;
    align-items: flex-end;
  `
      : `
    bottom: 14px;
    left: 14px;
    flex-direction: column;
    align-items: flex-start;
  `}
  z-index: 9999;
  display: flex;
  gap: 8px;
  font-family: "Poppins", sans-serif;

  @media ${Device.tablet} {
    ${({ $isPosRoute, $isLoginRoute }) =>
      $isPosRoute
        ? `
      top: 6px;
      right: 16px;
      left: auto;
    `
        : `
      left: ${$isLoginRoute ? "16px" : "104px"};
    `}
  }

  @media print {
    display: none;
  }
`;

const TriggerPill = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  background: ${({ $isDark }) =>
    $isDark ? "rgba(13, 13, 16, 0.90)" : "rgba(247, 247, 248, 0.92)"};
  border: 1px solid
    ${({ $isDark, $active, $accent }) =>
      $active
        ? `${$accent}66`
        : $isDark
          ? "rgba(255, 255, 255, 0.14)"
          : "rgba(17, 17, 17, 0.14)"};
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
  transition: transform 0.18s ease, border-color 0.18s ease;

  &:hover {
    transform: translateY(-1px);
  }

  .status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .tag {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.05em;
    opacity: 0.72;
  }

  .sep {
    opacity: 0.35;
  }

  .current {
    max-width: 190px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .caret {
    opacity: 0.7;
    font-size: 11px;
  }
`;

const Panel = styled.div`
  width: min(360px, calc(100vw - 28px));
  padding: 14px;
  border-radius: 16px;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(13, 13, 16, 0.96)" : "rgba(250, 250, 252, 0.97)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(17, 17, 17, 0.12)"};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  backdrop-filter: blur(14px);
  box-shadow: 0 20px 44px rgba(0, 0, 0, 0.32);
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;

  .eyebrow {
    display: block;
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #8b5cf6;
  }

  strong {
    font-size: 13.5px;
    font-weight: 700;
    color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#111111")};
  }
`;

const CloseBtn = styled.button`
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(17, 17, 17, 0.12)"};
  background: transparent;
  color: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const MetaStrip = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 11px;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(17, 17, 17, 0.04)"};
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};

  strong {
    color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#111111")};
    font-weight: 600;
  }
`;

const QuickControls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const ActionChip = styled.button`
  padding: 5px 9px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid
    ${({ $isDark, $selected, $danger }) =>
      $selected
        ? $danger
          ? "#EF4444"
          : "#8B5CF6"
        : $isDark
          ? "rgba(255, 255, 255, 0.12)"
          : "rgba(17, 17, 17, 0.12)"};
  background: ${({ $isDark, $selected, $danger }) =>
    $selected
      ? $danger
        ? "rgba(239, 68, 68, 0.16)"
        : "rgba(139, 92, 246, 0.18)"
      : $isDark
        ? "rgba(255, 255, 255, 0.03)"
        : "rgba(17, 17, 17, 0.03)"};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  transition: all 0.15s ease;

  &:hover {
    border-color: ${({ $danger }) => ($danger ? "#EF4444" : "#8B5CF6")};
  }
`;

const PhaseGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
`;

const PhaseBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 8px;
  border-radius: 9px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  border: 1px solid
    ${({ $isDark, $selected, $accent }) =>
      $selected
        ? $accent
        : $isDark
          ? "rgba(255, 255, 255, 0.08)"
          : "rgba(17, 17, 17, 0.09)"};
  background: ${({ $isDark, $selected, $accent }) =>
    $selected
      ? `${$accent}20`
      : $isDark
        ? "rgba(255, 255, 255, 0.025)"
        : "rgba(17, 17, 17, 0.025)"};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  transition: all 0.15s ease;

  &:hover {
    border-color: ${({ $accent }) => $accent};
  }

  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .texts {
    display: flex;
    flex-direction: column;
    min-width: 0;

    strong {
      font-size: 11px;
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    small {
      font-size: 9.5px;
      color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
    }
  }
`;

const PhaseDescription = styled.p`
  margin: 0;
  padding-top: 4px;
  border-top: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(17, 17, 17, 0.08)"};
  font-size: 11px;
  line-height: 1.4;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};

  strong {
    color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#111111")};
  }
`;
