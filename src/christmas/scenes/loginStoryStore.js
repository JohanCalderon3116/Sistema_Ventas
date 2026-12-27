import { create } from "zustand";

export const useLoginStoryStore = create((set) => ({
  activeStoryId: null,
  stage: "idle",
  setLoginStory: (activeStoryId, stage) => set({ activeStoryId, stage }),
}));
