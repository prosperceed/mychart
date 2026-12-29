import { create } from "zustand";

export type Timeframe = "1m" | "5m" | "15m" | "30m" | "1h" | "4h" | "1d" | "1w";
export type WorkspaceView = "chart" | "journal" | "review";

interface WorkspaceState {
  activeSymbol: string;
  activeTimeframe: Timeframe;
  activeView: WorkspaceView;
  watchlistOpen: boolean;
  setActiveSymbol: (symbol: string) => void;
  setActiveTimeframe: (timeframe: Timeframe) => void;
  setActiveView: (view: WorkspaceView) => void;
  toggleWatchlist: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  activeSymbol: "BTCUSDT",
  activeTimeframe: "4h",
  activeView: "chart",
  watchlistOpen: true,
  setActiveSymbol: (activeSymbol) => set({ activeSymbol }),
  setActiveTimeframe: (activeTimeframe) => set({ activeTimeframe }),
  setActiveView: (activeView) => set({ activeView }),
  toggleWatchlist: () =>
    set((state) => ({ watchlistOpen: !state.watchlistOpen })),
}));
