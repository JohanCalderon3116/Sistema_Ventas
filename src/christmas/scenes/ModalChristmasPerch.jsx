import styled from "styled-components";
import { motion } from "framer-motion";
import { useChristmas } from "../context/ChristmasContext";
import { ChristmasSnowMelt } from "../components/ChristmasSnowMelt";
import { SantaCharacter } from "../characters/SantaCharacter";
import { SoftCreateRobotCharacter } from "../characters/SoftCreateRobotCharacter";
import { ElfCharacter } from "../characters/ElfCharacter";
import { PenguinCharacter } from "../characters/PenguinCharacter";
import { SnowmanCharacter } from "../characters/SnowmanCharacter";
import { WinterKidCharacter } from "../characters/WinterKidCharacter";
import { SPRING_BOUNCY } from "../characters/rig/motionPhysics";

const CHARACTER_ACCENTS = {
  santa: "#EF4444",
  robot: "#8B5CF6",
  elf: "#16A34A",
  penguin: "#0EA5E9",
  snowman: "#F59E0B",
  kid1: "#38BDF8",
  kid2: "#EC4899",
};

function PerchedCharacterActor({
  character = "santa",
  animate = true,
  isDark = false,
  size = 76,
}) {
  switch (character) {
    case "robot":
      return (
        <SoftCreateRobotCharacter
          state="checkoutCheer"
          wearingHatAlways
          animate={animate}
          isDark={isDark}
          size={size}
        />
      );
    case "elf":
      return (
        <ElfCharacter
          state="carryGift"
          animate={animate}
          isDark={isDark}
          size={size}
        />
      );
    case "penguin":
      return (
        <PenguinCharacter
          state="celebrate"
          animate={animate}
          isDark={isDark}
          size={size - 2}
        />
      );
    case "snowman":
      return (
        <SnowmanCharacter
          state="wave"
          animate={animate}
          isDark={isDark}
          size={size}
        />
      );
    case "kid1":
      return (
        <WinterKidCharacter
          variant="boy"
          state="cheer"
          animate={animate}
          isDark={isDark}
          size={size - 2}
        />
      );
    case "kid2":
      return (
        <WinterKidCharacter
          variant="girl"
          state="wave"
          animate={animate}
          isDark={isDark}
          size={size - 2}
        />
      );
    case "santa":
    default:
      return (
        <SantaCharacter
          state="wave"
          animate={animate}
          isDark={isDark}
          size={size}
          showSpeechBubble={false}
        />
      );
  }
}

/**
 * Wraps any card-based modal or form (Registrar*, IngresoCobro, SelectAlmacen,
 * TicketModal, HistorialCreditoModal) with:
 * - Melting snow icicles draped along the top border (ChristmasSnowMelt)
 * - A distinct full-rigged Duolingo character perched cleanly on top of the modal
 *   (just like Santa perched on Login!) with an optional festive speech pill!
 * - Renders OUTSIDE the card's overflow-y:auto / overflow:hidden box so the
 *   character & icicles are NEVER clipped!
 * - Returns raw children unchanged when Christmas season is inactive (post Jan 6).
 */
export function ModalChristmasCardShell({
  children,
  character = "santa",
  speech = "",
  side = "right",
  topClearance = 0,
  fullWidth = false,
  maxWidth = "",
}) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive) {
    return <>{children}</>;
  }

  const accent = CHARACTER_ACCENTS[character] || "#8B5CF6";

  return (
    <ShellOuter
      $topClearance={topClearance}
      $fullWidth={fullWidth}
      $maxWidth={maxWidth}
      data-christmas-modal-shell={character}
    >
      <CardAnchor>
        {/* Melting Snow Cap draped cleanly across the top border of the modal card */}
        <SnowTopOverlay aria-hidden="true">
          <ChristmasSnowMelt variant="card" />
        </SnowTopOverlay>

        {/* Full-Rigged Character Perched on Top of the Modal Border */}
        <PerchSlot $side={side} aria-hidden="true">
          {speech && (
            <PerchBubble
              $isDark={isDark}
              $accent={accent}
              $side={side}
              initial={shouldAnimate ? { opacity: 0, scale: 0.84, y: 6 } : false}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={SPRING_BOUNCY}
            >
              <span className="dot" />
              <span>{speech}</span>
              <span className="tail" />
            </PerchBubble>
          )}
          <ActorBounce
            initial={shouldAnimate ? { opacity: 0, y: 14, scale: 0.86 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={SPRING_BOUNCY}
          >
            <PerchedCharacterActor
              character={character}
              animate={shouldAnimate}
              isDark={isDark}
              size={76}
            />
          </ActorBounce>
        </PerchSlot>

        {children}
      </CardAnchor>
    </ShellOuter>
  );
}

/**
 * Festive melting snow border + full-rigged character banner for full-screen
 * overlay screens (PantallaCierreCaja, PantallaConteoCaja,
 * PantallaIngresoSalidaDinero, PantallaAbonoCredito, PantallaAperturaCaja).
 * Strictly pointer-events: none and 0% footprint off-season.
 */
export function ModalChristmasOverlayBanner({
  character = "santa",
  speech = "",
  compact = false,
}) {
  const { isChristmasActive, shouldAnimate, isDark } = useChristmas();

  if (!isChristmasActive) return null;

  const accent = CHARACTER_ACCENTS[character] || "#8B5CF6";

  return (
    <>
      <OverlayTopSnow aria-hidden="true">
        <ChristmasSnowMelt variant="section" />
      </OverlayTopSnow>

      <OverlayActorStrip
        aria-hidden="true"
        $compact={compact}
        data-christmas-overlay-banner={character}
      >
        <ActorBounce
          initial={shouldAnimate ? { opacity: 0, y: 12, scale: 0.88 } : false}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={SPRING_BOUNCY}
        >
          <PerchedCharacterActor
            character={character}
            animate={shouldAnimate}
            isDark={isDark}
            size={compact ? 68 : 78}
          />
        </ActorBounce>

        {speech && (
          <BannerBubble
            $isDark={isDark}
            $accent={accent}
            initial={shouldAnimate ? { opacity: 0, x: -10, scale: 0.9 } : false}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={SPRING_BOUNCY}
          >
            <span className="dot" />
            <span>{speech}</span>
          </BannerBubble>
        )}
      </OverlayActorStrip>
    </>
  );
}

/**
 * Lightweight dripping snow cap for individual inner cards (e.g. Cierre de Caja
 * summary tables). Mount inside any `position: relative` card container.
 */
export function CardSnowMeltCap() {
  const { isChristmasActive } = useChristmas();
  if (!isChristmasActive) return null;

  return (
    <InnerSnowCap aria-hidden="true">
      <ChristmasSnowMelt variant="card" />
    </InnerSnowCap>
  );
}

const ShellOuter = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: ${({ $fullWidth }) => ($fullWidth ? "100%" : "fit-content")};
  max-width: ${({ $maxWidth }) => $maxWidth || "92vw"};
  padding-top: ${({ $topClearance }) =>
    $topClearance ? `${$topClearance}px` : "0px"};
  box-sizing: border-box;
  overflow: visible;
`;

const CardAnchor = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  overflow: visible;

  & > .sub-contenedor {
    max-width: 100% !important;
  }
`;

const SnowTopOverlay = styled.div`
  position: absolute;
  top: -4px;
  left: 6px;
  right: 6px;
  height: 22px;
  z-index: 140;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;

const PerchSlot = styled.div`
  position: absolute;
  top: -66px;
  ${({ $side }) => ($side === "left" ? "left: 20px;" : "right: 34px;")}
  z-index: 145;
  pointer-events: none;
  user-select: none;
  display: flex;
  flex-direction: ${({ $side }) => ($side === "left" ? "row-reverse" : "row")};
  align-items: center;
  gap: 8px;

  @media (max-width: 560px) {
    top: -58px;
    ${({ $side }) => ($side === "left" ? "left: 10px;" : "right: 18px;")}
    transform: scale(0.84);
    transform-origin: bottom ${({ $side }) => ($side === "left" ? "left" : "right")};
  }

  @media print {
    display: none;
  }
`;

const ActorBounce = styled(motion.div)`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  flex-shrink: 0;
`;

const PerchBubble = styled(motion.div)`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 196px;
  padding: 5px 10px;
  border-radius: 12px;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.25;
  white-space: nowrap;
  margin-bottom: 10px;
  background: ${({ $isDark }) => ($isDark ? "#18181F" : "#FFFFFF")};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  border: 1.4px solid ${({ $accent }) => `${$accent}77`};
  box-shadow: ${({ $isDark }) =>
    $isDark
      ? "0 10px 24px rgba(0, 0, 0, 0.52)"
      : "0 8px 18px rgba(15, 23, 42, 0.12)"};

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ $accent }) => $accent};
    flex-shrink: 0;
  }

  .tail {
    position: absolute;
    ${({ $side }) => ($side === "left" ? "left: -5px;" : "right: -5px;")}
    top: 50%;
    transform: translateY(-50%) rotate(45deg);
    width: 8px;
    height: 8px;
    background: ${({ $isDark }) => ($isDark ? "#18181F" : "#FFFFFF")};
    ${({ $side, $accent }) =>
      $side === "left"
        ? `border-bottom: 1.4px solid ${$accent}77; border-left: 1.4px solid ${$accent}77;`
        : `border-top: 1.4px solid ${$accent}77; border-right: 1.4px solid ${$accent}77;`}
  }

  @media (max-width: 560px) {
    display: none;
  }
`;

const OverlayTopSnow = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 22px;
  z-index: 6;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;

const OverlayActorStrip = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: ${({ $compact }) => ($compact ? "0 0 -4px" : "2px 0 -4px")};
  pointer-events: none;
  user-select: none;
  flex-shrink: 0;

  @media print {
    display: none;
  }
`;

const BannerBubble = styled(motion.div)`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 13px;
  border-radius: 999px;
  font-family: "Poppins", sans-serif;
  font-size: 12px;
  font-weight: 600;
  background: ${({ $isDark }) => ($isDark ? "#18181F" : "#FFFFFF")};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  border: 1.4px solid ${({ $accent }) => `${$accent}77`};
  box-shadow: ${({ $isDark }) =>
    $isDark
      ? "0 8px 20px rgba(0, 0, 0, 0.45)"
      : "0 6px 16px rgba(15, 23, 42, 0.08)"};

  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${({ $accent }) => $accent};
    flex-shrink: 0;
  }
`;

const InnerSnowCap = styled.div`
  position: absolute;
  top: -3px;
  left: 6px;
  right: 6px;
  height: 20px;
  z-index: 4;
  pointer-events: none;
  user-select: none;

  @media print {
    display: none;
  }
`;
