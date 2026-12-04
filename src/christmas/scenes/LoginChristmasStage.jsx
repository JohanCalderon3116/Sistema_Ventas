import { useEffect, useMemo } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { useChristmas } from "../context/ChristmasContext";
import { useChristmasStoryDirector } from "./ChristmasStoryDirector";
import { useLoginStoryStore } from "./loginStoryStore";
import { ChristmasGarland } from "./ChristmasGarland";
import { ElfCharacter } from "../characters/ElfCharacter";
import { SnowmanCharacter } from "../characters/SnowmanCharacter";
import { PenguinCharacter } from "../characters/PenguinCharacter";
import { SoftCreateRobotCharacter } from "../characters/SoftCreateRobotCharacter";
import { SnowballFightDuo } from "../characters/WinterKidCharacter";
import { SantaSleighVehicle } from "../characters/SantaSleighVehicle";
import {
  LivingBells,
  LivingChristmasTree,
  LivingFireworks,
  LivingGiftBox,
  LivingHotCocoa,
  LivingShootingStar,
  LivingVelitasLantern,
} from "../characters/objects/LivingHolidayObjects";
import { ColombiaCelebrationScene } from "./ColombiaCelebrationScenes";

const LOGIN_CELEBRATION_FLANK_PHASES = new Set([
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

const LOGIN_STORIES = [
  // FULL-WIDTH SKY SLEIGH FLYBY (BOTH THEMES — flies visibly from -38vw to +112vw ABOVE .card!)
  {
    id: "sky_sleigh_full_pass",
    theme: "both",
    weight: 2.8,
    boostPhases: ["preparacion", "nochebuena", "navidad", "velitas"],
    enterMs: 400,
    actMs: 18500,
    exitMs: 500,
  },
  // FULL-WIDTH SOFTCREATE ROBOT HOVER PATROL (BOTH THEMES — flagship mascot crossing the entire screen!)
  {
    id: "parade_robot_hover",
    theme: "both",
    weight: 2.4,
    boostPhases: ["preparacion", "taller", "navidad", "anonuevo"],
    enterMs: 400,
    actMs: 15500,
    exitMs: 500,
  },
  // FULL-WIDTH WORKSHOP ELF CARRYING GIFTS ACROSS SCREEN (BOTH THEMES — never distorts Tree or Cocoa!)
  {
    id: "parade_elf_walk",
    theme: "both",
    weight: 2.1,
    boostPhases: ["preparacion", "taller", "nochebuena"],
    enterMs: 400,
    actMs: 15500,
    exitMs: 500,
  },
  // FULL-WIDTH WINTER PENGUIN SKATING ACROSS SCREEN (BOTH THEMES)
  {
    id: "parade_penguin_skate",
    theme: "both",
    weight: 1.9,
    enterMs: 400,
    actMs: 14500,
    exitMs: 500,
  },
  // COMEDIC SNOWMAN NOSE-SNEEZE STORY (BOTH THEMES)
  {
    id: "snowman_comedy",
    theme: "both",
    weight: 1.4,
    boostPhases: ["inocentes", "navidad"],
    enterMs: 650,
    actMs: 12800,
    exitMs: 650,
  },
  // DAYLIGHT SNOWBALL FIGHT DUO (LIGHT MODE)
  {
    id: "day_snowball_fight",
    theme: "light",
    weight: 1.6,
    boostPhases: ["navidad", "inocentes"],
    enterMs: 650,
    actMs: 13200,
    exitMs: 700,
  },
  // NIGHT SKY SHOOTING STAR & FIREWORKS (DARK MODE)
  {
    id: "night_sky_magic",
    theme: "dark",
    weight: 1.3,
    boostPhases: ["findeano", "anonuevo", "reyes", "velitas"],
    enterMs: 600,
    actMs: 9200,
    exitMs: 650,
  },
];

/**
 * Sky, Full-Width Parade Lanes, and single ChristmasStoryDirector controller for Login.
 * - Luxury architectural fairy string lights along top edge
 * - UNOBSTRUCTED full-viewport Santa Sleigh flyby (-38vw -> +112vw) flying cleanly across the top sky!
 * - Full-viewport lower parade corridor for SoftCreate Robot, Workshop Elf & Skating Penguin!
 * - Zero interference with .card, buttons, or inputs (100% pointer-events: none)
 */
export function LoginChristmasStage() {
  const { isChristmasActive, calendar, shouldAnimate, isDark, phaseId } =
    useChristmas();
  const seasonYear = calendar?.seasonYear || new Date().getFullYear();
  const setLoginStory = useLoginStoryStore((s) => s.setLoginStory);

  const stories = useMemo(() => LOGIN_STORIES, []);

  const { activeStoryId, stage } = useChristmasStoryDirector({
    stories,
    enabled: isChristmasActive,
    animate: shouldAnimate,
    phaseId,
    isDark,
    initialDelayMs: 600,
    restRangeMs: [2000, 3400],
  });

  useEffect(() => {
    setLoginStory(activeStoryId, stage);
  }, [activeStoryId, stage, setLoginStory]);

  useEffect(() => {
    return () => setLoginStory(null, "idle");
  }, [setLoginStory]);

  if (!isChristmasActive) return null;

  const isNewYear = phaseId === "findeano" || phaseId === "anonuevo";

  return (
    <>
      {/* Luxury Architectural Fairy String Lights along top edge */}
      <ChristmasGarland />

      {/* Background Night Sky Layer (Moon, Shooting Star, Fireworks — behind .card) */}
      <StageRoot
        aria-hidden="true"
        data-christmas-login-stage={isDark ? "night" : "day"}
      >
        {isDark && (
          <>
            <MoonCorner>
              <svg
                viewBox="0 0 120 96"
                width="108"
                style={{ height: "auto", overflow: "visible" }}
              >
                <circle cx="42" cy="40" r="24" fill="#FEF08A" opacity="0.08" />
                <path
                  d="M46 20 A18 18 0 1 0 64 46 A14 14 0 1 1 46 20 Z"
                  fill="#FEF08A"
                  opacity="0.9"
                />
                <circle cx="84" cy="24" r="2" fill="#FFFFFF" opacity="0.7" />
                <circle cx="102" cy="48" r="1.6" fill="#A78BFA" opacity="0.85" />
                <circle cx="22" cy="74" r="1.5" fill="#FDE047" opacity="0.65" />
                <circle cx="76" cy="68" r="1.4" fill="#FFFFFF" opacity="0.55" />
              </svg>
            </MoonCorner>

            <AnimatePresence>
              {(activeStoryId === "night_sky_magic" || isNewYear) && (
                <SkyMagicSlot
                  key="sky-magic"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65 }}
                >
                  <LivingShootingStar animate={shouldAnimate} size={152} />
                  {isNewYear && (
                    <FireworksFloat>
                      <LivingFireworks animate={shouldAnimate} size={144} />
                    </FireworksFloat>
                  )}
                </SkyMagicSlot>
              )}
            </AnimatePresence>
          </>
        )}
      </StageRoot>

      {/* UNOBSTRUCTED FULL-VIEWPORT SKY & PARADE CORRIDORS (z-index: 4, pointer-events: none) */}
      <FullScreenPassLayer aria-hidden="true">
        {/* 1) Full-Width Santa's Sleigh & Reindeer flying ALL THE WAY across the top sky! */}
        <AnimatePresence>
          {activeStoryId === "sky_sleigh_full_pass" && (
            <SleighCorridor
              key="login-sleigh-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage === "exiting" ? 0 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
            >
              <SleighFlightTrack
                initial={{ x: "-380px", y: 6 }}
                animate={{
                  x: "105vw",
                  y: [6, -12, 8, -10, 4],
                }}
                transition={{
                  x: { duration: 18, ease: "linear" },
                  y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
                }}
              >
                <SantaSleighVehicle
                  mode="showcase"
                  animate={shouldAnimate}
                  width={360}
                  showFallingGifts
                />
              </SleighFlightTrack>
            </SleighCorridor>
          )}
        </AnimatePresence>

        {/* 2) Full-Width SoftCreate Robot Mascot hovering proudly across the lower corridor */}
        <AnimatePresence>
          {activeStoryId === "parade_robot_hover" && (
            <BottomParadeCorridor
              key="login-robot-pass"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage === "exiting" ? 0 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ParadeTrack
                initial={{ x: "102vw" }}
                animate={{ x: "-160px" }}
                transition={{ duration: 15, ease: "linear" }}
              >
                <ParadePill $isDark={isDark}>
                  ¡SoftCreate Navidad {seasonYear}!
                </ParadePill>
                <SoftCreateRobotCharacter
                  state="hoverFly"
                  wearingHatAlways
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={104}
                />
              </ParadeTrack>
            </BottomParadeCorridor>
          )}
        </AnimatePresence>

        {/* 3) Full-Width Workshop Elf trotting across carrying a stacked holiday gift */}
        <AnimatePresence>
          {activeStoryId === "parade_elf_walk" && (
            <BottomParadeCorridor
              key="login-elf-pass"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage === "exiting" ? 0 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ParadeTrack
                initial={{ x: "-120px" }}
                animate={{ x: "104vw" }}
                transition={{ duration: 15, ease: "linear" }}
              >
                <ElfCharacter
                  state="carryGift"
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={98}
                />
              </ParadeTrack>
            </BottomParadeCorridor>
          )}
        </AnimatePresence>

        {/* 4) Full-Width Skating Penguin gliding playfully across the entire width */}
        <AnimatePresence>
          {activeStoryId === "parade_penguin_skate" && (
            <BottomParadeCorridor
              key="login-penguin-pass"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage === "exiting" ? 0 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ParadeTrack
                initial={{ x: "-120px" }}
                animate={{ x: "104vw" }}
                transition={{ duration: 14, ease: "linear" }}
              >
                <PenguinCharacter
                  state="skate"
                  animate={shouldAnimate}
                  isDark={isDark}
                  size={96}
                />
              </ParadeTrack>
            </BottomParadeCorridor>
          )}
        </AnimatePresence>
      </FullScreenPassLayer>
    </>
  );
}

/**
 * Lateral Login scenes anchored flush to the bottom baseline of `.card`,
 * resting symmetrically right above "Esta es una página segura de SoftCreate..."
 * in BOTH Light and Dark modes.
 * - Completely decoupled from full-width parades so Tree & Hot Cocoa are NEVER distorted!
 */
export function LoginCardFlanks({ celebrationSlot = null }) {
  const { isChristmasActive, shouldAnimate, isDark, phaseId } = useChristmas();
  const activeStoryId = useLoginStoryStore((s) => s.activeStoryId);
  const stage = useLoginStoryStore((s) => s.stage);

  if (!isChristmasActive) return null;

  const isVelitasOrNovenas = phaseId === "velitas" || phaseId === "novenas";
  const showPhaseCelebration =
    Boolean(celebrationSlot) || LOGIN_CELEBRATION_FLANK_PHASES.has(phaseId);

  return (
    <>
      {/* ==================== LEFT GROUNDED FLANK (flush above footer) ==================== */}
      <LeftFlank aria-hidden="true" data-christmas-login-flank="left">
        {isDark ? (
          <FixedAnchorCenter>
            <FixedItem>
              <LivingChristmasTree animate={shouldAnimate} isDark size={116} />
            </FixedItem>
            <FixedItem>
              {isVelitasOrNovenas ? (
                <LivingVelitasLantern animate={shouldAnimate} isDark size={96} />
              ) : (
                <LivingHotCocoa animate={shouldAnimate} isDark size={64} />
              )}
            </FixedItem>
          </FixedAnchorCenter>
        ) : (
          <DayFlankCenter>
            <AnimatePresence mode="wait">
              {activeStoryId === "day_snowball_fight" ? (
                <DayWideActor
                  key="snowball-duo"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: stage === "exiting" ? 0 : 1, y: 0 }}
                  exit={{ opacity: 0, y: 14 }}
                  transition={{ duration: 0.6 }}
                >
                  <SnowballFightDuo animate={shouldAnimate} isDark={false} />
                </DayWideActor>
              ) : (
                <FixedRow
                  key="day-left-anchor"
                  as={motion.div}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <FixedItem>
                    <LivingChristmasTree
                      animate={shouldAnimate}
                      isDark={false}
                      size={116}
                    />
                  </FixedItem>
                  <FixedItem>
                    {isVelitasOrNovenas ? (
                      <LivingVelitasLantern
                        animate={shouldAnimate}
                        isDark={false}
                        size={98}
                      />
                    ) : (
                      <LivingGiftBox
                        animate={shouldAnimate}
                        isDark={false}
                        size={74}
                        boxColor="#EF4444"
                        ribbonColor="#FBBF24"
                      />
                    )}
                  </FixedItem>
                </FixedRow>
              )}
            </AnimatePresence>
          </DayFlankCenter>
        )}
      </LeftFlank>

      {/* ==================== RIGHT GROUNDED FLANK (flush above footer) ==================== */}
      <RightFlank aria-hidden="true" data-christmas-login-flank="right">
        {showPhaseCelebration ? (
          <CelebrationWrap>
            {celebrationSlot || (
              <ColombiaCelebrationScene
                phaseId={phaseId}
                animate={shouldAnimate}
                isDark={isDark}
                width={265}
              />
            )}
          </CelebrationWrap>
        ) : isDark ? (
          <>
            <BellFloat>
              <LivingBells animate={shouldAnimate} size={66} />
            </BellFloat>
            <FixedAnchorCenter>
              <FixedItem>
                <LivingGiftBox
                  animate={shouldAnimate}
                  isDark
                  size={76}
                  boxColor="#8B5CF6"
                  ribbonColor="#FDE047"
                />
              </FixedItem>
              <FixedItem>
                <SnowmanCharacter
                  state={
                    activeStoryId === "sky_sleigh_full_pass"
                      ? "wave"
                      : activeStoryId === "snowman_comedy"
                        ? "loseNose"
                        : "idle"
                  }
                  animate={shouldAnimate}
                  isDark
                  size={122}
                />
              </FixedItem>
            </FixedAnchorCenter>
          </>
        ) : (
          <DayFlankCenter>
            <AnimatePresence mode="wait">
              {activeStoryId === "snowman_comedy" ? (
                <StoryActor
                  key="day-snowman"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: stage === "exiting" ? 0 : 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.6 }}
                >
                  <SnowmanCharacter
                    state="loseNose"
                    animate={shouldAnimate}
                    isDark={false}
                    size={128}
                  />
                </StoryActor>
              ) : (
                <FixedRow
                  key="day-right-calm"
                  as={motion.div}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <FixedItem>
                    <PenguinCharacter
                      state={
                        activeStoryId === "sky_sleigh_full_pass"
                          ? "celebrate"
                          : "idle"
                      }
                      animate={shouldAnimate}
                      isDark={false}
                      size={112}
                    />
                  </FixedItem>
                  <FixedItem>
                    <LivingHotCocoa
                      animate={shouldAnimate}
                      isDark={false}
                      size={64}
                    />
                  </FixedItem>
                </FixedRow>
              )}
            </AnimatePresence>
          </DayFlankCenter>
        )}
      </RightFlank>
    </>
  );
}

const StageRoot = styled.div`
  position: fixed;
  inset: 0;
  pointer-events: none;
  user-select: none;
  z-index: 1;
  overflow: hidden;

  @media print {
    display: none;
  }
`;

const FullScreenPassLayer = styled.div`
  position: fixed;
  inset: 0;
  pointer-events: none;
  user-select: none;
  z-index: 4;
  overflow: hidden;

  @media print {
    display: none;
  }
`;

const MoonCorner = styled.div`
  position: absolute;
  top: 46px;
  left: 34px;
  opacity: 0.92;

  @media (max-width: 960px) {
    display: none;
  }
`;

const SleighCorridor = styled(motion.div)`
  position: absolute;
  top: 16px;
  left: 0;
  right: 0;
  height: 145px;
  pointer-events: none;
  overflow: hidden;

  @media (max-width: 720px) {
    top: 10px;
    transform: scale(0.68);
    transform-origin: top left;
  }
`;

const SleighFlightTrack = styled(motion.div)`
  position: absolute;
  top: 6px;
  left: 0;
  will-change: transform;
`;

const BottomParadeCorridor = styled(motion.div)`
  position: absolute;
  bottom: 52px;
  left: 0;
  right: 0;
  height: 132px;
  pointer-events: none;
  overflow: hidden;

  @media (max-width: 900px) {
    display: none;
  }
`;

const ParadeTrack = styled(motion.div)`
  position: absolute;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  will-change: transform;
`;

const ParadePill = styled.div`
  margin-bottom: -4px;
  padding: 4px 11px;
  border-radius: 999px;
  font-family: "Poppins", sans-serif;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ $isDark }) => ($isDark ? "#FAFAFA" : "#18181B")};
  background: ${({ $isDark }) =>
    $isDark ? "rgba(18, 18, 24, 0.92)" : "rgba(255, 255, 255, 0.94)"};
  border: 1.2px solid rgba(139, 92, 246, 0.45);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
`;

const SkyMagicSlot = styled(motion.div)`
  position: absolute;
  top: 48px;
  right: 92px;
  display: flex;
  align-items: flex-start;
  gap: 12px;

  @media (max-width: 960px) {
    display: none;
  }
`;

const FireworksFloat = styled.div`
  margin-top: 8px;
`;

const LeftFlank = styled.div`
  position: absolute;
  bottom: -4px;
  right: calc(100% + 26px);
  width: clamp(296px, calc(50vw - 252px), 420px);
  height: 224px;
  pointer-events: none;
  user-select: none;
  z-index: 1;

  @media (max-width: 1079px) {
    display: none;
  }

  @media print {
    display: none;
  }
`;

const RightFlank = styled.div`
  position: absolute;
  bottom: -4px;
  left: calc(100% + 26px);
  width: clamp(280px, calc(50vw - 252px), 410px);
  height: 224px;
  pointer-events: none;
  user-select: none;
  z-index: 1;

  @media (max-width: 1079px) {
    display: none;
  }

  @media print {
    display: none;
  }
`;

const FixedAnchorCenter = styled.div`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 14px;
  flex-shrink: 0;
`;

const DayFlankCenter = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

const FixedRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 12px;
  flex-shrink: 0;
`;

const FixedItem = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
`;

const StoryActor = styled(motion.div)`
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

const DayWideActor = styled(motion.div)`
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  transform: scale(0.84);
  transform-origin: bottom center;
`;

const BellFloat = styled.div`
  position: absolute;
  top: 4px;
  right: 18px;
  opacity: 0.92;
`;

const CelebrationWrap = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;
