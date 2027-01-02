import { create } from "zustand";
import type { SidePanel } from "./workspace-store";

interface MobileState {
  view: SidePanel | null;
  expanded: boolean;
  openView: (view: SidePanel) => void;
  closeView: () => void;
  setExpanded: (expanded: boolean) => void;
}

export const useMobileStore = create<MobileState>((set) => ({
  view: null,
  expanded: false,
  openView: (view) => set({ view }),
  closeView: () => set({ view: null }),
  setExpanded: (expanded) => set({ expanded }),
}));
