import { useMemo } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { useChristmas } from "../context/ChristmasContext";
import { useChristmasStoryDirector } from "./ChristmasStoryDirector";
import { SoftCreateRobotCharacter } from "../characters/SoftCreateRobotCharacter";
import { ElfCharacter } from "../characters/ElfCharacter";
import { PenguinCharacter } from "../characters/PenguinCharacter";
import { SnowmanCharacter } from "../characters/SnowmanCharacter";
import { SantaSleighVehicle } from "../characters/SantaSleighVehicle";
import {
  LivingChristmasTrain,
  LivingChristmasTree,
  LivingFireworks,
  LivingShootingStar,
} from "../characters/objects/LivingHolidayObjects";
import { ColombiaCelebrationScene } from "./ColombiaCelebrationScenes";

const SPECIAL_COLOMBIA_PHASES = new Set([
  "velitas",
  "taller",
  "novenas",
  "nochebuena",
  "navidad",
  "inocentes",
  "findeano",
  "anonuevo",
  "reyes",
]);

const HOME_CAMEO_STORIES = [
  {
    id: "home_colombia_phase",
    theme: "both",
    weight: 2.4,
    boostPhases: [
      "velitas",
      "taller",
      "novenas",
      "nochebuena",
      "navidad",
      "inocentes",
      "findeano",
      "anonuevo",
      "reyes",
    ],
    enterMs: 550,
    actMs: 11500,
    exitMs: 550,
  },
  {
    id: "home_elf_tree",
    theme: "both",
    weight: 1.7,
    boostPhases: ["preparacion", "taller"],
    enterMs: 550,
    actMs: 9500,
    exitMs: 550,
  },
  {
    id: "home_day_train",
    theme: "light",
    weight: 1.6,
    boostPhases: ["taller", "preparacion"],
    enterMs: 550,
    actMs: 8500,
    exitMs: 550,
  },
  {
    id: "home_day_penguin",
    theme: "light",
    weight: 1.3,
    enterMs: 550,
    actMs: 8000,
    exitMs: 550,
  },
  {
    id: "home_night_sleigh",
    theme: "dark",
    weight: 1.9,
    boostPhases: ["nochebuena", "navidad"],
    enterMs: 550,
    actMs: 14000,
    exitMs: 550,
  },
  {
    id: "home_night_magic",
    theme: "dark",
    weight: 1.4,
    boostPhases: ["velitas", "findeano", "anonuevo", "reyes"],
    enterMs: 550,
    actMs: 8500,
    exitMs: 550,
  },
];

/**
 * Renovated Home Hero Christmas Portada Stage!
 * Embedded visually beside the Home Hero copy inside MainPosBanner without altering
 * any buttons, routes, session metrics, or functional responsive layout.
 *
 * Protagonist: SoftCreate Robot opening its gift box & equipping its Santa hat,
 * co-starring an Elf decorating a glowing tree + alternating Day (Train/Penguin)
 * and Night (Mini Sleigh/Shooting Star/Velitas) cameos via ChristmasStoryDirector!
 */
export function HomeChristmasHeroStage() {
  const { isChristmasActive, calendar, shouldAnimate, isDark, phase, phaseId } =
    useChristmas();
  const seasonYear = calendar?.seasonYear || new Date().getFullYear();

  const stories = useMemo(() => HOME_CAMEO_STORIES, []);

  const { activeStoryId, stage } = useChristmasStoryDirector({
    stories,
    enabled: isChristmasActive,
    animate: shouldAnimate,
    phaseId,
    isDark,
    initialDelayMs: 600,
    restRangeMs: [2000, 3400],
  });

  if (!isChristmasActive) return null;

  const isSpecialColombiaPhase = SPECIAL_COLOMBIA_PHASES.has(phaseId);
  const isNewYear = phaseId === "findeano" || phaseId === "anonuevo";

  return (
    <StageFrame
      $isDark={isDark}
      aria-hidden="true"
      data-christmas-home-stage={isDark ? "night" : "day"}
    >
      {/* Subtle Night Sky Strip (Dark Mode) vs Soft Winter Horizon (Light Mode) */}
      {isDark && (
        <SkyLayer>
          <svg viewBox="0 0 320 56" width="100%" style={{ height: "auto", display: "block" }}>
            <path
              d="M284 12 A11 11 0 1 0 295 27 A8.5 8.5 0 1 1 284 12 Z"
              fill="#FEF08A"
              opacity="0.88"
            />
            <circle cx="28" cy="18" r="1.5" fill="#FFFFFF" opacity="0.65" />
            <circle cx="96" cy="12" r="1.3" fill="#A78BFA" opacity="0.8" />
            <circle cx="176" cy="20" r="1.6" fill="#FDE047" opacity="0.7" />
            <circle cx="232" cy="14" r="1.3" fill="#FFFFFF" opacity="0.6" />
          </svg>

          <AnimatePresence>
            {activeStoryId === "home_night_sleigh" && (
              <MiniSleighTrack
                key="home-sleigh"
                initial={{ opacity: 0 }}
                animate={{ opacity: stage === "exiting" ? 0 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                <SantaSleighVehicle
                  mode="flyby"
                  animate={shouldAnimate}
                  width={260}
                  showFallingGifts={false}
                />
              </MiniSleighTrack>
            )}
            {activeStoryId === "home_night_magic" && (
              <SkyAccent
                key="home-sky-magic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                {isNewYear ? (
                  <LivingFireworks animate={shouldAnimate} size={96} />
                ) : (
                  <LivingShootingStar animate={shouldAnimate} size={108} />
                )}
              </SkyAccent>
            )}
          </AnimatePresence>
        </SkyLayer>
      )}

      {/* Main Illustrated Cast Row: SoftCreate Robot + Tree/Elf or Cameo */}
      <CastRow>
        {/* Star Protagonist: SoftCreate Robot Mascot unboxing Santa Hat */}
        <RobotSlot>
          <SoftCreateRobotCharacter
            state="giftStory"
            animate={shouldAnimate}
            isDark={isDark}
            size={146}
          />
        </RobotSlot>

        {/* Right Companion Slot driven cleanly by ChristmasStoryDirector & ColombiaCalendar */}
        <CompanionSlot>
          <AnimatePresence mode="wait">
            {activeStoryId === "home_colombia_phase" || isSpecialColombiaPhase ? (
              <CompanionPair
                key={`home-colombia-${phaseId}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: stage === "exiting" && !isSpecialColombiaPhase ? 0 : 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.45 }}
              >
                <ColombiaCelebrationScene
                  phaseId={phaseId}
                  animate={shouldAnimate}
                  isDark={isDark}
                  width={186}
                />
              </CompanionPair>
            ) : activeStoryId === "home_day_penguin" ? (
              <motion.div
                key="home-penguin"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: stage === "exiting" ? 0 : 1, x: 0 }}
                exit={{ opacity: 0, x: 14 }}
                transition={{ duration: 0.45 }}
              >
                <PenguinCharacter
                  state="celebrate"
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={104}
                />
              </motion.div>
            ) : activeStoryId === "home_elf_tree" ? (
              <CompanionPair
                key="home-elf-tree"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: stage === "exiting" ? 0 : 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.45 }}
              >
                <ElfCharacter
                  state="repairLights"
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={96}
                />
                <LivingChristmasTree
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={84}
                />
              </CompanionPair>
            ) : (
              <CompanionPair
                key="home-default-companion"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                <SnowmanCharacter
                  state="wave"
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={92}
                />
                <LivingChristmasTree
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={82}
                />
              </CompanionPair>
            )}
          </AnimatePresence>
        </CompanionSlot>
      </CastRow>

      {/* Subtle Ground Snow Strip + Animated Train Track in Light Mode */}
      <GroundTrack $isDark={isDark}>
        <AnimatePresence>
          {(!isDark && activeStoryId === "home_day_train") && (
            <TrainPass
              key="home-train"
              initial={{ x: -160, opacity: 0 }}
              animate={{ x: [-160, 260], opacity: [0, 1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 6.2, ease: "linear" }}
            >
              <LivingChristmasTrain
                animate={shouldAnimate}
                isDark={isDark}
                size={112}
              />
            </TrainPass>
          )}
        </AnimatePresence>
      </GroundTrack>

      <StageCaption $isDark={isDark}>
        <span className="cap-dot" style={{ background: phase?.accent || "#8B5CF6" }} />
        <span>
          {phase?.label
            ? `Navidad ${seasonYear} • ${phase.label}`
            : `SoftCreate Navidad ${seasonYear}`}
        </span>
      </StageCaption>
    </StageFrame>
  );
}

const StageFrame = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 214px;
  padding: 16px 14px 12px;
  border-radius: 16px;
  pointer-events: none;
  user-select: none;
  overflow: hidden;
  background: ${({ $isDark }) =>
    $isDark
      ? "radial-gradient(ellipse 90% 80% at 50% 20%, rgba(139, 92, 246, 0.11), rgba(5, 5, 5, 0.92))"
      : "radial-gradient(ellipse 90% 80% at 50% 20%, rgba(139, 92, 246, 0.06), rgba(238, 238, 240, 0.65))"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(17, 17, 17, 0.08)"};

  @media print {
    display: none;
  }
`;

const SkyLayer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 76px;
  pointer-events: none;
`;

const MiniSleighTrack = styled(motion.div)`
  position: absolute;
  top: 4px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
`;

const SkyAccent = styled(motion.div)`
  position: absolute;
  top: 4px;
  left: 14px;
`;

const CastRow = styled.div`
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 2px;
  margin-top: 26px;
`;

const RobotSlot = styled.div`
  flex-shrink: 0;
`;

const CompanionSlot = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-width: 110px;

  @media (max-width: 440px) {
    display: none;
  }
`;

const CompanionPair = styled(motion.div)`
  display: flex;
  align-items: flex-end;
  gap: 0px;
`;

const GroundTrack = styled.div`
  position: relative;
  height: 10px;
  margin: -4px -14px 4px;
  border-radius: 50% 50% 0 0;
  background: ${({ $isDark }) =>
    $isDark ? "rgba(226, 232, 240, 0.09)" : "rgba(255, 255, 255, 0.82)"};
  border-top: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(186, 230, 253, 0.14)" : "rgba(148, 163, 184, 0.28)"};
`;

const TrainPass = styled(motion.div)`
  position: absolute;
  bottom: 2px;
  left: 0;
  z-index: 3;
`;

const StageCaption = styled.div`
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  align-self: center;
  gap: 6px;
  margin-top: 4px;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
  background: ${({ $isDark }) =>
    $isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(255, 255, 255, 0.78)"};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(17, 17, 17, 0.08)"};

  .cap-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
`;
