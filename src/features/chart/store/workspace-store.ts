import { create } from "zustand";
import { DEFAULT_WATCHLIST } from "../data/instruments";
import type { Instrument } from "../types/market";

export type SidePanel = "watchlist" | "trades" | "performance" | "assistant";
export type WorkspaceDialog = "symbol" | "indicators" | "shortcuts" | "layouts" | null;

interface WorkspaceState {
  panel: SidePanel | null;
  dialog: WorkspaceDialog;
  symbolQuery: string;
  watchlist: Instrument[];
  notice: string | null;
  setNotice: (notice: string | null) => void;
  togglePanel: (panel: SidePanel) => void;
  openDialog: (dialog: WorkspaceDialog, symbolQuery?: string) => void;
  setWatchlist: (watchlist: Instrument[]) => void;
  addToWatchlist: (instrument: Instrument) => void;
  removeFromWatchlist: (instrument: Instrument) => void;
}

const sameInstrument = (a: Instrument, b: Instrument) =>
  a.symbol === b.symbol && a.source === b.source;

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  panel: "watchlist",
  dialog: null,
  symbolQuery: "",
  watchlist: DEFAULT_WATCHLIST,
  notice: null,
  setNotice: (notice) => set({ notice }),
  togglePanel: (panel) => set((state) => ({ panel: state.panel === panel ? null : panel })),
  openDialog: (dialog, symbolQuery = "") => set({ dialog, symbolQuery }),
  setWatchlist: (watchlist) => set({ watchlist }),
  addToWatchlist: (instrument) =>
    set((state) =>
      state.watchlist.some((item) => sameInstrument(item, instrument))
        ? state
        : { watchlist: [...state.watchlist, instrument] },
    ),
  removeFromWatchlist: (instrument) =>
    set((state) => ({
      watchlist: state.watchlist.filter((item) => !sameInstrument(item, instrument)),
    })),
}));

export { sameInstrument };
