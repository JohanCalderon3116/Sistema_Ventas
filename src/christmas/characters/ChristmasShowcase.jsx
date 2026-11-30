import { useEffect, useState } from "react";
import styled from "styled-components";
import { CHRISTMAS_PHASE_LIST } from "../config/christmasCalendar";
import { useChristmas } from "../context/ChristmasContext";
import { useChristmasStore } from "../store/useChristmasStore";
import { SantaCharacter } from "./SantaCharacter";
import { ElfCharacter } from "./ElfCharacter";
import { SnowmanCharacter } from "./SnowmanCharacter";
import { PenguinCharacter } from "./PenguinCharacter";
import { SnowballFightDuo, WinterKidCharacter } from "./WinterKidCharacter";
import { SoftCreateRobotCharacter } from "./SoftCreateRobotCharacter";
import { SantaSleighVehicle } from "./SantaSleighVehicle";
import {
  ELF_STATES,
  PENGUIN_STATES,
  ROBOT_STATES,
  SANTA_STATES,
  SNOWMAN_STATES,
  WINTER_KID_STATES,
} from "./rig/characterStates";
import {
  LivingBells,
  LivingChristmasTrain,
  LivingChristmasTree,
  LivingFireworks,
  LivingGiftBox,
  LivingHotCocoa,
  LivingShootingStar,
  LivingVelitasLantern,
} from "./objects/LivingHolidayObjects";

const STATE_LABELS = {
  idle: "Reposo",
  walk: "Caminar",
  climb: "Trepar",
  sit: "Sentarse",
  wave: "Saludar",
  surprise: "Sorpresa",
  talk: "Hablar (visemas)",
  carryGift: "Cargar regalo",
  trip: "Tropezar",
  repairLights: "Reparar luces",
  sleep: "Dormir",
  loseNose: "Perder nariz",
  meltRebuild: "Derretir/Armar",
  waddle: "Caminar",
  skate: "Patinar",
  celebrate: "Celebrar",
  snowball: "Lanzar bola",
  hit: "Impacto",
  giftStory: "Historia gorro",
};

/**
 * Dev-only interactive Character & Motion QA Gallery (?christmasShowcase=1).
 * Allows inspecting every articulated character, state machine transition,
 * sleigh flyby, snowball fight choreography, and all 8 living objects
 * against both pure Light (#F7F7F8) and Dark (#0D0D0D) SoftCreate backgrounds.
 */
export function ChristmasShowcase() {
  const { isDark: appIsDark, phase, calendar, setPreviewKey } = useChristmas();
  const showcaseOpen = useChristmasStore((s) => s.showcaseOpen);
  const setShowcaseOpen = useChristmasStore((s) => s.setShowcaseOpen);

  const [stageDark, setStageDark] = useState(appIsDark);
  const [playing, setPlaying] = useState(true);

  const [santaState, setSantaState] = useState("talk");
  const [elfState, setElfState] = useState("repairLights");
  const [snowmanState, setSnowmanState] = useState("loseNose");
  const [penguinState, setPenguinState] = useState("skate");
  const [robotState, setRobotState] = useState("giftStory");
  const [kidVariant, setKidVariant] = useState(1);
  const [kidState, setKidState] = useState("snowball");
  const [sleighMode, setSleighMode] = useState("showcase");

  useEffect(() => {
    setStageDark(appIsDark);
  }, [appIsDark]);

  useEffect(() => {
    if (!showcaseOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setShowcaseOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showcaseOpen, setShowcaseOpen]);

  if (!import.meta.env.DEV || !showcaseOpen) return null;

  return (
    <Overlay $isDark={stageDark} role="dialog" aria-label="Galería de Personajes Navidad 2026" data-christmas-showcase="true">
      <Shell>
        <TopHeader $isDark={stageDark}>
          <div>
            <span className="eyebrow">FASE 2 • STUDIO MOTION QA (?christmasShowcase=1)</span>
            <h1>Personajes Articulados &amp; Objetos Vivos — Navidad 2026</h1>
            <p>
              Rigging vectorial jerárquico 2D estilo Duolingo: squash &amp; stretch, anticipación,
              parpadeo natural, mirada orgánica, movimiento secundario y visemas de habla.
            </p>
          </div>
          <HeaderActions>
            <PillBtn
              type="button"
              $isDark={stageDark}
              $active={!stageDark}
              onClick={() => setStageDark(false)}
              data-showcase-theme="light"
            >
              Fondo Claro
            </PillBtn>
            <PillBtn
              type="button"
              $isDark={stageDark}
              $active={stageDark}
              onClick={() => setStageDark(true)}
              data-showcase-theme="dark"
            >
              Fondo Oscuro
            </PillBtn>
            <PillBtn
              type="button"
              $isDark={stageDark}
              $active={playing}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? "Pausar" : "Reanudar"}
            </PillBtn>
            <CloseBtn
              type="button"
              $isDark={stageDark}
              onClick={() => setShowcaseOpen(false)}
            >
              Cerrar ✕
            </CloseBtn>
          </HeaderActions>
        </TopHeader>

        {/* Live Colombia Date Mood Strip */}
        <DateMoodStrip $isDark={stageDark}>
          <span className="strip-label">
            Calendario Colombia ({calendar.effectiveIsoDate} • {phase ? phase.label : "Fuera de temporada"}):
          </span>
          <div className="chips">
            {CHRISTMAS_PHASE_LIST.map((item) => (
              <MiniChip
                key={item.id}
                type="button"
                $isDark={stageDark}
                $selected={calendar.phaseId === item.id}
                $accent={item.accent}
                onClick={() => setPreviewKey(item.id)}
              >
                <span className="dot" style={{ background: item.accent }} />
                {item.shortLabel}
              </MiniChip>
            ))}
          </div>
        </DateMoodStrip>

        {/* SECTION 1: 6 STAR ARTICULATED CHARACTERS */}
        <SectionTitle $isDark={stageDark}>
          1. Personajes Estrella Articulados (Prueba cada máquina de estados)
        </SectionTitle>
        <CharactersGrid>
          {/* 1. SANTA */}
          <Card $isDark={stageDark} data-showcase-card="santa">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Papá Noel</h3>
                <span>Visemas de habla, barba articulada, borla secundaria</span>
              </div>
              <StateTag $isDark={stageDark}>{STATE_LABELS[santaState]}</StateTag>
            </CardHead>
            <Stage $isDark={stageDark} $tall>
              <SantaCharacter
                state={santaState}
                animate={playing}
                isDark={stageDark}
                size={156}
              />
            </Stage>
            <ControlsRow>
              {SANTA_STATES.map((st) => (
                <StateBtn
                  key={st}
                  type="button"
                  $isDark={stageDark}
                  $active={santaState === st}
                  onClick={() => setSantaState(st)}
                >
                  {STATE_LABELS[st] || st}
                </StateBtn>
              ))}
            </ControlsRow>
          </Card>

          {/* 2. ELF */}
          <Card $isDark={stageDark} data-showcase-card="elf">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Duende Navideño</h3>
                <span>Tropezón con estrellas, regalo, luces y siesta</span>
              </div>
              <StateTag $isDark={stageDark}>{STATE_LABELS[elfState]}</StateTag>
            </CardHead>
            <Stage $isDark={stageDark} $tall>
              <ElfCharacter
                state={elfState}
                animate={playing}
                isDark={stageDark}
                size={152}
              />
            </Stage>
            <ControlsRow>
              {ELF_STATES.map((st) => (
                <StateBtn
                  key={st}
                  type="button"
                  $isDark={stageDark}
                  $active={elfState === st}
                  onClick={() => setElfState(st)}
                >
                  {STATE_LABELS[st] || st}
                </StateBtn>
              ))}
            </ControlsRow>
          </Card>

          {/* 3. SNOWMAN */}
          <Card $isDark={stageDark} data-showcase-card="snowman">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Muñeco de Nieve</h3>
                <span>Estornuda la nariz zanahoria y se derrite/rearma</span>
              </div>
              <StateTag $isDark={stageDark}>{STATE_LABELS[snowmanState]}</StateTag>
            </CardHead>
            <Stage $isDark={stageDark} $tall>
              <SnowmanCharacter
                state={snowmanState}
                animate={playing}
                isDark={stageDark}
                size={154}
              />
            </Stage>
            <ControlsRow>
              {SNOWMAN_STATES.map((st) => (
                <StateBtn
                  key={st}
                  type="button"
                  $isDark={stageDark}
                  $active={snowmanState === st}
                  onClick={() => setSnowmanState(st)}
                >
                  {STATE_LABELS[st] || st}
                </StateBtn>
              ))}
            </ControlsRow>
          </Card>

          {/* 4. PENGUIN */}
          <Card $isDark={stageDark} data-showcase-card="penguin">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Pingüino Invernal</h3>
                <span>Balanceo, patinaje sobre hielo, deslizón y salto</span>
              </div>
              <StateTag $isDark={stageDark}>{STATE_LABELS[penguinState]}</StateTag>
            </CardHead>
            <Stage $isDark={stageDark} $tall>
              <PenguinCharacter
                state={penguinState}
                animate={playing}
                isDark={stageDark}
                size={150}
              />
            </Stage>
            <ControlsRow>
              {PENGUIN_STATES.map((st) => (
                <StateBtn
                  key={st}
                  type="button"
                  $isDark={stageDark}
                  $active={penguinState === st}
                  onClick={() => setPenguinState(st)}
                >
                  {STATE_LABELS[st] || st}
                </StateBtn>
              ))}
            </ControlsRow>
          </Card>

          {/* 5. SOFTCREATE ROBOT */}
          <Card $isDark={stageDark} data-showcase-card="robot">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Robot SoftCreate (Navidad)</h3>
                <span>Encuentra regalo, abre caja y se pone gorro Santa</span>
              </div>
              <StateTag $isDark={stageDark}>{STATE_LABELS[robotState]}</StateTag>
            </CardHead>
            <Stage $isDark={stageDark} $tall>
              <SoftCreateRobotCharacter
                state={robotState}
                animate={playing}
                isDark={stageDark}
                size={185}
              />
            </Stage>
            <ControlsRow>
              {ROBOT_STATES.map((st) => (
                <StateBtn
                  key={st}
                  type="button"
                  $isDark={stageDark}
                  $active={robotState === st}
                  onClick={() => setRobotState(st)}
                >
                  {STATE_LABELS[st] || st}
                </StateBtn>
              ))}
            </ControlsRow>
          </Card>

          {/* 6. WINTER KID (Variant 1 & 2) */}
          <Card $isDark={stageDark} data-showcase-card="winter-kid">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Niño de Invierno (Var. 1 y 2)</h3>
                <span>Secuencia: agacharse → armar bola → impulso → lanzar</span>
              </div>
              <StateTag $isDark={stageDark}>Var. {kidVariant}</StateTag>
            </CardHead>
            <Stage $isDark={stageDark} $tall>
              <WinterKidCharacter
                variant={kidVariant}
                state={kidState}
                animate={playing}
                isDark={stageDark}
                size={150}
              />
            </Stage>
            <ControlsRow>
              <StateBtn
                type="button"
                $isDark={stageDark}
                $active={kidVariant === 1}
                onClick={() => setKidVariant(1)}
              >
                Var. 1 (Rojo)
              </StateBtn>
              <StateBtn
                type="button"
                $isDark={stageDark}
                $active={kidVariant === 2}
                onClick={() => setKidVariant(2)}
              >
                Var. 2 (Azul)
              </StateBtn>
              {WINTER_KID_STATES.map((st) => (
                <StateBtn
                  key={st}
                  type="button"
                  $isDark={stageDark}
                  $active={kidState === st}
                  onClick={() => setKidState(st)}
                >
                  {STATE_LABELS[st] || st}
                </StateBtn>
              ))}
            </ControlsRow>
          </Card>
        </CharactersGrid>

        {/* SECTION 2: SNOWBALL FIGHT DUO + NIGHTTIME SANTA SLEIGH */}
        <SectionTitle $isDark={stageDark}>
          2. Coreografías Interactivas (Guerra de Bolas de Nieve y Trineo Nocturno)
        </SectionTitle>
        <WideGrid>
          <Card $isDark={stageDark} data-showcase-card="snowball-duo">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Duelo de Bolas de Nieve (Variante 1 vs Variante 2)</h3>
                <span>
                  Recogen nieve, forman la bola con sus manos, giran el torso, lanzan en arco real y reaccionan al impacto
                </span>
              </div>
            </CardHead>
            <Stage $isDark={stageDark} $tall>
              <SnowballFightDuo animate={playing} isDark={stageDark} />
            </Stage>
          </Card>

          <Card $isDark={stageDark} data-showcase-card="sleigh">
            <CardHead $isDark={stageDark}>
              <div>
                <h3>Trineo Nocturno de Papá Noel (Modo Oscuro)</h3>
                <span>
                  Rodolfo con nariz luminosa, renos galopando, riendas móviles y regalos cayendo con giro y rebote
                </span>
              </div>
              <ControlsInline>
                <StateBtn
                  type="button"
                  $isDark={stageDark}
                  $active={sleighMode === "showcase"}
                  onClick={() => setSleighMode("showcase")}
                >
                  Detalle fijo
                </StateBtn>
                <StateBtn
                  type="button"
                  $isDark={stageDark}
                  $active={sleighMode === "flyby"}
                  onClick={() => setSleighMode("flyby")}
                >
                  Vuelo nocturno
                </StateBtn>
              </ControlsInline>
            </CardHead>
            <NightSkyStage>
              {/* Subtle Crescent Moon & Night Stars */}
              <svg
                viewBox="0 0 560 60"
                width="100%"
                height="60"
                style={{ position: "absolute", top: 6, left: 0, pointerEvents: "none" }}
              >
                <path
                  d="M522 14 A14 14 0 1 0 536 32 A11 11 0 1 1 522 14 Z"
                  fill="#FEF08A"
                  opacity="0.88"
                />
                <circle cx="48" cy="20" r="1.8" fill="#FFFFFF" opacity="0.7" />
                <circle cx="144" cy="14" r="1.4" fill="#A78BFA" opacity="0.8" />
                <circle cx="280" cy="18" r="1.6" fill="#FDE047" opacity="0.75" />
                <circle cx="410" cy="12" r="1.8" fill="#FFFFFF" opacity="0.65" />
              </svg>
              <SantaSleighVehicle
                mode={sleighMode}
                animate={playing}
                width={520}
              />
            </NightSkyStage>
          </Card>
        </WideGrid>

        {/* SECTION 3: 8 LIVING REUSABLE HOLIDAY OBJECTS */}
        <SectionTitle $isDark={stageDark}>
          3. Objetos Vivos Reutilizables (Cada uno con animación física propia)
        </SectionTitle>
        <ObjectsGrid data-showcase-objects="true">
          <ObjectCard $isDark={stageDark}>
            <LivingChristmasTree animate={playing} isDark={stageDark} size={110} />
            <strong>Árbol Navideño</strong>
            <span>Ramas por capas y luces progresivas</span>
          </ObjectCard>
          <ObjectCard $isDark={stageDark}>
            <LivingGiftBox animate={playing} isDark={stageDark} size={102} />
            <strong>Regalo Sorpresa</strong>
            <span>Anticipación, tapa con rebote y destellos</span>
          </ObjectCard>
          <ObjectCard $isDark={stageDark}>
            <LivingChristmasTrain animate={playing} isDark={stageDark} size={166} />
            <strong>Tren Navideño</strong>
            <span>Ruedas giratorias y vapor orgánico</span>
          </ObjectCard>
          <ObjectCard $isDark={stageDark}>
            <LivingBells animate={playing} size={100} />
            <strong>Campanas</strong>
            <span>Péndulo con peso y badajos con retardo</span>
          </ObjectCard>
          <ObjectCard $isDark={stageDark}>
            <LivingVelitasLantern animate={playing} isDark={stageDark} size={118} />
            <strong>Velitas y Farolito</strong>
            <span>Llamas naturales (7–8 dic Colombia)</span>
          </ObjectCard>
          <ObjectCard $isDark={stageDark}>
            <LivingHotCocoa animate={playing} isDark={stageDark} size={100} />
            <strong>Chocolate Caliente</strong>
            <span>Malvaviscos flotantes y vapor orgánico</span>
          </ObjectCard>
          <ObjectCard $isDark={stageDark} $nightAccent>
            <LivingShootingStar animate={playing} size={146} />
            <strong>Estrella Fugaz</strong>
            <span>Estela curva y destello nocturno</span>
          </ObjectCard>
          <ObjectCard $isDark={stageDark} $nightAccent>
            <LivingFireworks animate={playing} size={136} />
            <strong>Fuegos Artificiales</strong>
            <span>Lanzamiento y estallido Fin de Año</span>
          </ObjectCard>
        </ObjectsGrid>
      </Shell>
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px 18px 80px;
  font-family: "Poppins", sans-serif;
  background: ${({ $isDark }) => ($isDark ? "#050505" : "#EEEEF0")};
  color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#111111")};
  transition: background 0.22s ease, color 0.22s ease;
`;

const Shell = styled.div`
  width: min(1340px, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const TopHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px;
  border-radius: 18px;
  background: ${({ $isDark }) => ($isDark ? "#0D0D0D" : "#F7F7F8")};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.09)" : "rgba(17, 17, 17, 0.1)"};

  .eyebrow {
    display: inline-block;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #8b5cf6;
  }

  h1 {
    margin: 4px 0 6px;
    font-size: clamp(18px, 2vw, 24px);
    font-weight: 800;
    letter-spacing: -0.025em;
  }

  p {
    margin: 0;
    font-size: 12.5px;
    color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
    max-width: 720px;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const PillBtn = styled.button`
  padding: 8px 13px;
  border-radius: 10px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid
    ${({ $active, $isDark }) =>
      $active
        ? "#8B5CF6"
        : $isDark
          ? "rgba(255,255,255,0.12)"
          : "rgba(17,17,17,0.12)"};
  background: ${({ $active, $isDark }) =>
    $active
      ? "rgba(139, 92, 246, 0.18)"
      : $isDark
        ? "#141418"
        : "#FFFFFF"};
  color: ${({ $isDark }) => ($isDark ? "#FFFFFF" : "#111111")};
  transition: all 0.16s ease;

  &:hover {
    border-color: #8b5cf6;
  }
`;

const CloseBtn = styled.button`
  padding: 8px 14px;
  border-radius: 10px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid rgba(239, 68, 68, 0.4);
  background: rgba(239, 68, 68, 0.12);
  color: ${({ $isDark }) => ($isDark ? "#FCA5A5" : "#B91C1C")};
`;

const DateMoodStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 14px;
  background: ${({ $isDark }) => ($isDark ? "#0D0D0D" : "#F7F7F8")};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(17, 17, 17, 0.09)"};

  .strip-label {
    font-size: 11.5px;
    font-weight: 600;
    color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
`;

const MiniChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid
    ${({ $selected, $accent, $isDark }) =>
      $selected
        ? $accent
        : $isDark
          ? "rgba(255,255,255,0.1)"
          : "rgba(17,17,17,0.1)"};
  background: ${({ $selected, $accent }) =>
    $selected ? `${$accent}22` : "transparent"};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
`;

const SectionTitle = styled.h2`
  margin: 6px 0 -4px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: ${({ $isDark }) => ($isDark ? "#E4E4E7" : "#18181B")};
`;

const CharactersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 16px;
`;

const WideGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
  gap: 16px;
`;

const ObjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
`;

const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 18px;
  background: ${({ $isDark }) => ($isDark ? "#0D0D0D" : "#F7F7F8")};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.09)" : "rgba(17, 17, 17, 0.1)"};
`;

const CardHead = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;

  h3 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 700;
  }

  span {
    display: block;
    font-size: 11.5px;
    color: ${({ $isDark }) => ($isDark ? "#A1A1AA" : "#52525B")};
  }
`;

const StateTag = styled.span`
  flex-shrink: 0;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 10.5px !important;
  font-weight: 700;
  background: rgba(139, 92, 246, 0.15);
  color: ${({ $isDark }) => ($isDark ? "#C4B5FD !important" : "#6D28D9 !important")};
`;

const Stage = styled.div`
  position: relative;
  min-height: ${({ $tall }) => ($tall ? "244px" : "180px")};
  border-radius: 14px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 16px 12px 12px;
  overflow: hidden;
  background: ${({ $isDark }) => ($isDark ? "#050505" : "#FFFFFF")};
  border: 1px solid
    ${({ $isDark }) =>
      $isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(17, 17, 17, 0.07)"};
`;

const NightSkyStage = styled.div`
  position: relative;
  min-height: 244px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 10px 8px;
  overflow: hidden;
  background: #050505;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

const ControlsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const ControlsInline = styled.div`
  display: flex;
  gap: 6px;
  flex-shrink: 0;
`;

const StateBtn = styled.button`
  padding: 5px 9px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid
    ${({ $active, $isDark }) =>
      $active
        ? "#8B5CF6"
        : $isDark
          ? "rgba(255,255,255,0.1)"
          : "rgba(17,17,17,0.12)"};
  background: ${({ $active, $isDark }) =>
    $active
      ? "rgba(139, 92, 246, 0.2)"
      : $isDark
        ? "rgba(255,255,255,0.03)"
        : "rgba(17,17,17,0.03)"};
  color: ${({ $isDark }) => ($isDark ? "#F4F4F5" : "#18181B")};
  transition: all 0.14s ease;

  &:hover {
    border-color: #8b5cf6;
  }
`;

const ObjectCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 18px 14px 14px;
  border-radius: 16px;
  text-align: center;
  min-height: 196px;
  background: ${({ $isDark, $nightAccent }) =>
    $nightAccent ? "#09090E" : $isDark ? "#0D0D0D" : "#FFFFFF"};
  color: ${({ $isDark, $nightAccent }) =>
    $nightAccent || $isDark ? "#FFFFFF" : "#111111"};
  border: 1px solid
    ${({ $isDark, $nightAccent }) =>
      $nightAccent || $isDark
        ? "rgba(255, 255, 255, 0.09)"
        : "rgba(17, 17, 17, 0.09)"};

  strong {
    font-size: 13px;
    font-weight: 700;
  }

  span {
    font-size: 11px;
    color: ${({ $isDark, $nightAccent }) =>
      $nightAccent || $isDark ? "#A1A1AA" : "#52525B"};
  }
`;
