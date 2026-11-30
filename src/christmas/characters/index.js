export { SantaCharacter } from "./SantaCharacter";
export { ElfCharacter } from "./ElfCharacter";
export { SnowmanCharacter } from "./SnowmanCharacter";
export { PenguinCharacter } from "./PenguinCharacter";
export { WinterKidCharacter, SnowballFightDuo } from "./WinterKidCharacter";
export { SoftCreateRobotCharacter } from "./SoftCreateRobotCharacter";
export { SantaSleighVehicle } from "./SantaSleighVehicle";
export {
  SANTA_STATES,
  ELF_STATES,
  SNOWMAN_STATES,
  PENGUIN_STATES,
  WINTER_KID_STATES,
  ROBOT_STATES,
} from "./rig/characterStates";
export {
  LivingChristmasTree,
  LivingGiftBox,
  LivingChristmasTrain,
  LivingBells,
  LivingVelitasLantern,
  LivingHotCocoa,
  LivingShootingStar,
  LivingFireworks,
} from "./objects/LivingHolidayObjects";
export { ChristmasShowcase } from "./ChristmasShowcase";
export {
  DuolingoEyes,
  ExpressiveBrows,
  VisemeMouth,
  GroundShadow,
  DecorativeSpeechBubble,
} from "./rig/CharacterPrimitives";
export {
  useNaturalBlink,
  useEyeGaze,
  useVisemeLipSync,
  useBeatSequence,
} from "./rig/useCharacterRig";
export {
  RIG_PALETTE,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
  SPRING_SOFT,
  SPRING_SECONDARY,
  EASE_OVERSHOOT,
  EASE_SMOOTH,
  EASE_SNAP,
} from "./rig/motionPhysics";

export const CHRISTMAS_CHARACTER_REGISTRY = {
  santa: "SantaCharacter",
  elf: "ElfCharacter",
  snowman: "SnowmanCharacter",
  penguin: "PenguinCharacter",
  winterKid: "WinterKidCharacter",
  softCreateRobot: "SoftCreateRobotCharacter",
  santaSleigh: "SantaSleighVehicle",
};
