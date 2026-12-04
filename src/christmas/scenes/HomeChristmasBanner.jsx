import styled from "styled-components";
import { useChristmas } from "../context/ChristmasContext";
import { ColombiaCelebrationScene } from "./ColombiaCelebrationScenes";
import { HomeChristmasCountdown } from "./HomeChristmasCountdown";

function getPhaseGreeting(phaseId, year) {
  const greetings = {
    preparacion: `La magia de la Navidad ${year} llega a SoftCreate POS — los duendes preparan la temporada.`,
    velitas:
      "Feliz Día de Velitas — que los faroles iluminen cada venta y proyecto de tu negocio.",
    taller:
      "Taller navideño en marcha — tu operación comercial lista para la temporada alta.",
    novenas:
      "Tiempo de Novenas de Aguinaldos — calidez colombiana, tradición y excelentes ventas.",
    nochebuena:
      "¡Feliz Nochebuena! Celebramos el Niño Dios y el esfuerzo de todo el año.",
    navidad: `¡Feliz Navidad ${year}! Te deseamos alegría, prosperidad y grandes resultados.`,
    inocentes:
      "Día de los Inocentes — mantén una sonrisa durante la jornada en SoftCreate POS.",
    findeano: `¡Feliz Fin de Año! Despedimos el ${year} celebrando tus logros comerciales.`,
    anonuevo: `¡Bienvenido ${year + 1}! Arranca el nuevo año con energía en SoftCreate POS.`,
    reyes:
      "Semana de Reyes Magos — cerrando la edición especial de Navidad con broche de oro.",
  };
  return (
    greetings[phaseId] ||
    `La magia de la Navidad ${year} llega a SoftCreate POS.`
  );
}

/**
 * Refined, non-invasive Holiday Welcome Banner for Home.
 * Preserves SoftCreate neutral white/black card surfaces while showcasing:
 * - Active Colombia Christmas celebration message & mini animated scene
 * - Live urgency-shifting Countdown to the next calendar milestone
 */
export function HomeChristmasBanner() {
  const { isChristmasActive, calendar, shouldAnimate, isDark, phase, phaseId } =
    useChristmas();

  if (!isChristmasActive) return null;

  const accent = phase?.accent || "#8B5CF6";
  const seasonYear = calendar?.seasonYear || new Date().getFullYear();
  const message = getPhaseGreeting(phaseId, seasonYear);

  return (
    <BannerCard
      $isDark={isDark}
      $accent={accent}
      aria-hidden="true"
      data-christmas-home-banner={phaseId}
    >
      <BannerLeft>
        <BadgeRow>
          <EditionPill $isDark={isDark} $accent={accent}>
            <span className="dot" />
            <span>Edición Navidad {seasonYear}</span>
          </EditionPill>
          {phase && (
            <PhasePill $isDark={isDark}>
              {phase.label} • {phase.dateRangeLabel}
            </PhasePill>
          )}
        </BadgeRow>
        <p className="banner-msg">{message}</p>
      </BannerLeft>

      <BannerCenterCountdown>
        <HomeChristmasCountdown />
      </BannerCenterCountdown>

      <BannerRight>
        <ColombiaCelebrationScene
          phaseId={phaseId}
          animate={shouldAnimate}
          isDark={isDark}
          width={108}
        />
      </BannerRight>
    </BannerCard>
  );
}

const BannerCard = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px 18px;
  padding: 13px 20px;
  border-radius: 16px;
  pointer-events: none;
  user-select: none;
  overflow: hidden;
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid
    ${({ $isDark, $accent }) => ($isDark ? `${$accent}38` : `${$accent}30`)};
  box-shadow: ${({ $isDark }) =>
    $isDark
      ? "0 6px 20px -6px rgba(0, 0, 0, 0.45)"
      : "0 4px 16px -6px rgba(17, 17, 17, 0.05)"};

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(
      90deg,
      #8b5cf6 0%,
      ${({ $accent }) => $accent} 52%,
      #fbbf24 100%
    );
    opacity: 0.72;
  }

  @media (max-width: 640px) {
    padding: 12px 14px;
  }

  @media print {
    display: none;
  }
`;

const BannerLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1 1 260px;
  min-width: 0;

  .banner-msg {
    margin: 0;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.45;
    color: ${({ theme }) => theme.colorSubtitle};
  }
`;

const BannerCenterCountdown = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  @media (max-width: 640px) {
    width: 100%;
  }
`;

const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const EditionPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: ${({ $accent }) => `${$accent}18`};
  border: 1px solid ${({ $accent }) => `${$accent}44`};
  color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#121216")};

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ $accent }) => $accent};
  }
`;

const PhasePill = styled.span`
  font-size: 11.5px;
  font-weight: 600;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
`;

const BannerRight = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 900px) {
    display: none;
  }
`;
