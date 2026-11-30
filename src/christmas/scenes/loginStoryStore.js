import { create } from "zustand";

/**
 * Lightweight internal coordinator store synchronizing the Login sky layer
 * and the Login card-anchored lateral flanks so ChristmasStoryDirector guarantees
 * at most 1 major active story across the entire Login screen at once.
 */
export const useLoginStoryStore = create((set) => ({
  activeStoryId: null,
  stage: "idle",
  setLoginStory: (activeStoryId, stage) => set({ activeStoryId, stage }),
}));
