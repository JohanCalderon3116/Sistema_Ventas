import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { useChristmas } from "../context/ChristmasContext";
import { useChristmasStoryDirector } from "./ChristmasStoryDirector";
import { SantaCharacter } from "../characters/SantaCharacter";
import { ElfCharacter } from "../characters/ElfCharacter";
import { PenguinCharacter } from "../characters/PenguinCharacter";
import { SnowmanCharacter } from "../characters/SnowmanCharacter";
import { SoftCreateRobotCharacter } from "../characters/SoftCreateRobotCharacter";
import { SnowballFightDuo } from "../characters/WinterKidCharacter";
import { SantaSleighVehicle } from "../characters/SantaSleighVehicle";
import { LivingGiftBox } from "../characters/objects/LivingHolidayObjects";
import { ColombiaCelebrationScene } from "./ColombiaCelebrationScenes";

const AMBIENT_WORLD_STORIES = [
  {
    id: "ambient_robot_patrol",
    theme: "both",
    weight: 2.8,
    boostPhases: ["preparacion", "taller", "navidad", "anonuevo"],
    enterMs: 450,
    actMs: 15000,
    exitMs: 550,
  },

  {
    id: "ambient_santa_delivery",
    theme: "both",
    weight: 2.5,
    boostPhases: ["preparacion", "nochebuena", "navidad"],
    enterMs: 500,
    actMs: 18000,
    exitMs: 600,
  },

  {
    id: "ambient_sleigh_full",
    theme: "both",
    weight: 2.4,
    boostPhases: ["nochebuena", "navidad", "velitas"],
    enterMs: 450,
    actMs: 18000,
    exitMs: 550,
  },

  {
    id: "ambient_elf_gift_run",
    theme: "both",
    weight: 2.0,
    boostPhases: ["taller", "preparacion"],
    enterMs: 450,
    actMs: 15000,
    exitMs: 550,
  },

  {
    id: "ambient_penguin_skate",
    theme: "both",
    weight: 1.9,
    enterMs: 450,
    actMs: 14500,
    exitMs: 550,
  },

  {
    id: "ambient_snowman_comedy",
    theme: "both",
    weight: 1.5,
    boostPhases: ["inocentes", "navidad"],
    enterMs: 600,
    actMs: 12000,
    exitMs: 650,
  },

  {
    id: "ambient_kids_snowball",
    theme: "both",
    weight: 1.4,
    boostPhases: ["navidad", "inocentes"],
    enterMs: 600,
    actMs: 12500,
    exitMs: 650,
  },

  {
    id: "ambient_colombia_cameo",
    theme: "both",
    weight: 1.8,
    boostPhases: [
      "velitas",
      "novenas",
      "inocentes",
      "findeano",
      "anonuevo",
      "reyes",
    ],
    enterMs: 600,
    actMs: 12500,
    exitMs: 650,
  },
];

function SantaGiftDeliveryWalk({ animate, isDark }) {
  const [beat, setBeat] = useState("walkIn");

  useEffect(() => {
    if (!animate) return undefined;
    const t1 = setTimeout(() => setBeat("drop"), 5200);
    const t2 = setTimeout(() => setBeat("wave"), 7200);
    const t3 = setTimeout(() => setBeat("walkOut"), 11600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [animate]);

  const santaState =
    beat === "wave" ? "wave" : beat === "drop" ? "idle" : "walk";

  return (
    <WalkCorridor>
      <AnimatePresence>
        {(beat === "drop" || beat === "wave" || beat === "walkOut") && (
          <DroppedGiftSlot
            key="santa-dropped-gift"
            initial={{ opacity: 0, y: -18, scale: 0.45 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
          >
            <LivingGiftBox
              animate={animate}
              isDark={isDark}
              size={56}
              boxColor="#8B5CF6"
              ribbonColor="#FDE047"
            />
          </DroppedGiftSlot>
        )}
      </AnimatePresence>

      <WalkerTrack
        initial={{ x: "-14vw" }}
        animate={
          beat === "walkIn"
            ? { x: "34vw" }
            : beat === "drop" || beat === "wave"
              ? { x: "34vw" }
              : { x: "106vw" }
        }
        transition={{
          duration: beat === "walkIn" ? 5.1 : beat === "walkOut" ? 5.8 : 0.4,
          ease: "easeInOut",
        }}
      >
        <AnimatePresence>
          {beat === "wave" && (
            <GreetingBubble
              key="santa-ambient-hi"
              $isDark={isDark}
              initial={{ opacity: 0, y: 6, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.85 }}
              transition={{ duration: 0.35 }}
            >
              ¡Jo jo jo! ¡Felices ventas!
            </GreetingBubble>
          )}
        </AnimatePresence>
        <SantaCharacter
          state={santaState}
          animate={animate}
          isDark={isDark}
          size={94}
        />
      </WalkerTrack>
    </WalkCorridor>
  );
}

export function ChristmasAmbientWorldLayer() {
  const location = useLocation();
  const { isChristmasActive, calendar, shouldAnimate, isDark, phaseId } =
    useChristmas();
  const seasonYear = calendar?.seasonYear || new Date().getFullYear();

  const path = location.pathname.toLowerCase();
  const isDisabledRoute = path.startsWith("/login") || path.startsWith("/pos");

  const enabled = isChristmasActive && !isDisabledRoute;
  const stories = useMemo(() => AMBIENT_WORLD_STORIES, []);

  const { activeStoryId, stage } = useChristmasStoryDirector({
    stories,
    enabled,
    animate: shouldAnimate,
    phaseId,
    isDark,
    initialDelayMs: 1100,
    restRangeMs: [2800, 5200],
  });

  if (!enabled || !shouldAnimate) return null;

  return (
    <WorldRoot
      aria-hidden="true"
      data-christmas-ambient-world={activeStoryId || "rest"}
    >
      <AnimatePresence>
        {activeStoryId === "ambient_robot_patrol" && (
          <LowerBand
            key="story-robot"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === "exiting" ? 0 : 0.96 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
          >
            <HorizontalPass
              initial={{ x: "102vw" }}
              animate={{ x: "-160px" }}
              transition={{ duration: 14.5, ease: "linear" }}
            >
              <RobotBadge $isDark={isDark}>
                ¡SoftCreate Navidad {seasonYear}!
              </RobotBadge>
              <SoftCreateRobotCharacter
                state="hoverFly"
                wearingHatAlways
                animate={shouldAnimate}
                isDark={isDark}
                size={96}
              />
            </HorizontalPass>
          </LowerBand>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStoryId === "ambient_santa_delivery" && (
          <LowerBand
            key="story-santa"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === "exiting" ? 0 : 0.95 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
          >
            <SantaGiftDeliveryWalk animate={shouldAnimate} isDark={isDark} />
          </LowerBand>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStoryId === "ambient_sleigh_full" && (
          <UpperSkyBand
            key="story-sleigh"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === "exiting" ? 0 : 0.9 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
          >
            <SleighPassTrack
              initial={{ x: "-370px", y: 6 }}
              animate={{
                x: "105vw",
                y: [6, -10, 8, -8, 4],
              }}
              transition={{
                x: { duration: 17.5, ease: "linear" },
                y: { duration: 4.4, repeat: Infinity, ease: "easeInOut" },
              }}
            >
              <SantaSleighVehicle
                mode="showcase"
                animate={shouldAnimate}
                width={345}
                showFallingGifts
              />
            </SleighPassTrack>
          </UpperSkyBand>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStoryId === "ambient_elf_gift_run" && (
          <LowerBand
            key="story-elf"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === "exiting" ? 0 : 0.95 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
          >
            <HorizontalPass
              initial={{ x: "102vw" }}
              animate={{ x: "-160px" }}
              transition={{ duration: 14.5, ease: "linear" }}
            >
              <ElfCharacter
                state="carryGift"
                animate={shouldAnimate}
                isDark={isDark}
                size={90}
              />
            </HorizontalPass>
          </LowerBand>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStoryId === "ambient_penguin_skate" && (
          <LowerBand
            key="story-penguin"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === "exiting" ? 0 : 0.95 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
          >
            <HorizontalPass
              initial={{ x: "-120px" }}
              animate={{ x: "104vw" }}
              transition={{ duration: 14, ease: "linear" }}
            >
              <PenguinCharacter
                state="skate"
                animate={shouldAnimate}
                isDark={isDark}
                size={88}
              />
            </HorizontalPass>
          </LowerBand>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStoryId === "ambient_snowman_comedy" && (
          <CornerCameo
            key="story-snowman"
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{
              opacity: stage === "exiting" ? 0 : 0.95,
              y: stage === "exiting" ? 20 : 0,
              scale: 1,
            }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.6 }}
          >
            <SnowmanCharacter
              state="loseNose"
              animate={shouldAnimate}
              isDark={isDark}
              size={104}
            />
          </CornerCameo>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStoryId === "ambient_kids_snowball" && (
          <CornerCameoWide
            key="story-kids"
            initial={{ opacity: 0, y: 24 }}
            animate={{
              opacity: stage === "exiting" ? 0 : 0.94,
              y: stage === "exiting" ? 20 : 0,
            }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.6 }}
          >
            <SnowballFightDuo animate={shouldAnimate} isDark={isDark} />
          </CornerCameoWide>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeStoryId === "ambient_colombia_cameo" && (
          <CornerCameo
            key={`story-colombia-${phaseId}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{
              opacity: stage === "exiting" ? 0 : 0.94,
              y: stage === "exiting" ? 20 : 0,
            }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.65 }}
          >
            <ColombiaCelebrationScene
              phaseId={phaseId}
              animate={shouldAnimate}
              isDark={isDark}
              width={186}
            />
          </CornerCameo>
        )}
      </AnimatePresence>
    </WorldRoot>
  );
}

const WorldRoot = styled.div`
  position: fixed;
  inset: 0;
  left: 88px;
  pointer-events: none;
  user-select: none;
  z-index: 16;
  overflow: hidden;

  @media (max-width: 960px) {
    display: none;
  }

  @media print {
    display: none;
  }
`;

const LowerBand = styled(motion.div)`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 4px;
  height: 146px;
  pointer-events: none;
  overflow: visible;
`;

const UpperSkyBand = styled(motion.div)`
  position: absolute;
  top: 8px;
  left: 0;
  right: 0;
  height: 140px;
  pointer-events: none;
  overflow: hidden;
`;

const SleighPassTrack = styled(motion.div)`
  position: absolute;
  top: 4px;
  left: 0;
  will-change: transform;
`;

const WalkCorridor = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
`;

const WalkerTrack = styled(motion.div)`
  position: absolute;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  will-change: transform;
`;

const HorizontalPass = styled(motion.div)`
  position: absolute;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  will-change: transform;
`;

const DroppedGiftSlot = styled(motion.div)`
  position: absolute;
  bottom: 4px;
  left: calc(34vw - 44px);
`;

const GreetingBubble = styled(motion.div)`
  margin-bottom: -4px;
  padding: 4px 10px;
  border-radius: 999px;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ $isDark }) => ($isDark ? "#FAFAFA" : "#18181B")};
  background: ${({ $isDark }) =>
    $isDark ? "rgba(18, 18, 22, 0.92)" : "rgba(255, 255, 255, 0.94)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(17, 17, 17, 0.12)"};
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
`;

const RobotBadge = styled.div`
  margin-bottom: -4px;
  padding: 4px 11px;
  border-radius: 999px;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ $isDark }) => ($isDark ? "#FAFAFA" : "#18181B")};
  background: ${({ $isDark }) =>
    $isDark ? "rgba(18, 18, 26, 0.94)" : "rgba(255, 255, 255, 0.95)"};
  border: 1.2px solid rgba(139, 92, 246, 0.45);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
`;

const CornerCameo = styled(motion.div)`
  position: absolute;
  bottom: 12px;
  right: 26px;
  pointer-events: none;
`;

const CornerCameoWide = styled(motion.div)`
  position: absolute;
  bottom: 8px;
  right: 18px;
  transform: scale(0.76);
  transform-origin: bottom right;
  pointer-events: none;
`;
