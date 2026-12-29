import { create } from "zustand";
import { DEFAULT_APPEARANCE, type ChartAppearance } from "../types/appearance";

type Section = keyof ChartAppearance;

interface AppearanceState {
  appearance: ChartAppearance;
  update: <S extends Section>(section: S, patch: Partial<ChartAppearance[S]>) => void;
  setAppearance: (appearance: ChartAppearance) => void;
  reset: (section?: Section) => void;
}

export const useAppearanceStore = create<AppearanceState>((set) => ({
  appearance: DEFAULT_APPEARANCE,
  update: (section, patch) =>
    set((state) => ({
      appearance: { ...state.appearance, [section]: { ...state.appearance[section], ...patch } },
    })),
  setAppearance: (appearance) => set({ appearance }),
  reset: (section) =>
    set((state) => ({
      appearance: section
        ? { ...state.appearance, [section]: DEFAULT_APPEARANCE[section] }
        : DEFAULT_APPEARANCE,
    })),
}));
