import { create } from "zustand";
import {
  DEFAULT_DRAWING_STYLE,
  type Drawing,
  type DrawingStyle,
  type DrawingTool,
  type MagnetMode,
} from "../types/engine";

const HISTORY_LIMIT = 100;
const EDIT_BURST_MS = 800;

export const DRAWING_COLORS = [
  "#63b56c",
  "#5b8def",
  "#e0a84f",
  "#ef5350",
  "#a77bf3",
  "#3fb7a5",
  "#e06c9f",
  "#a6ada8",
];

interface DrawingState {
  activeTool: DrawingTool | null;
  style: DrawingStyle;
  magnet: MagnetMode;
  visible: boolean;
  locked: boolean;
  keepDrawing: boolean;
  selected: Drawing | null;
  present: Drawing[];
  past: Drawing[][];
  future: Drawing[][];
  revision: number;
  burstUntil: number;
  burstOpen: boolean;
  markEdit: () => void;
  setActiveTool: (tool: DrawingTool | null) => void;
  setStyle: (patch: Partial<DrawingStyle>) => void;
  setMagnet: (magnet: MagnetMode) => void;
  toggleVisible: () => void;
  toggleLocked: () => void;
  toggleKeepDrawing: () => void;
  setSelected: (drawing: Drawing | null) => void;
  reset: (drawings: Drawing[]) => void;
  commit: (drawings: Drawing[]) => void;
  undo: () => Drawing[] | null;
  redo: () => Drawing[] | null;
}

const same = (a: Drawing[], b: Drawing[]) => JSON.stringify(a) === JSON.stringify(b);

export const useDrawingStore = create<DrawingState>((set, get) => ({
  activeTool: null,
  style: DEFAULT_DRAWING_STYLE,
  magnet: "off",
  visible: true,
  locked: false,
  keepDrawing: false,
  selected: null,
  present: [],
  past: [],
  future: [],
  revision: 0,
  burstUntil: 0,
  burstOpen: false,
  markEdit: () => set({ burstUntil: Date.now() + EDIT_BURST_MS }),
  setActiveTool: (activeTool) => set({ activeTool }),
  setStyle: (patch) => set((state) => ({ style: { ...state.style, ...patch } })),
  setMagnet: (magnet) => set({ magnet }),
  toggleVisible: () => set((state) => ({ visible: !state.visible })),
  toggleLocked: () => set((state) => ({ locked: !state.locked, selected: null })),
  toggleKeepDrawing: () => set((state) => ({ keepDrawing: !state.keepDrawing })),
  setSelected: (selected) => set({ selected }),
  reset: (present) => set({ present, past: [], future: [], selected: null, burstUntil: 0, burstOpen: false }),
  commit: (drawings) => {
    const { present, past, burstUntil, burstOpen, revision } = get();
    if (same(present, drawings)) return;
    const inBurst = Date.now() < burstUntil;
    if (inBurst && burstOpen) {
      set({ present: drawings, future: [], revision: revision + 1 });
      return;
    }
    set({
      present: drawings,
      past: [...past, present].slice(-HISTORY_LIMIT),
      future: [],
      revision: revision + 1,
      burstOpen: inBurst,
    });
  },
  undo: () => {
    const { past, present, future } = get();
    const previous = past.at(-1);
    if (!previous) return null;
    set((state) => ({ present: previous, past: past.slice(0, -1), future: [present, ...future], selected: null, revision: state.revision + 1 }));
    return previous;
  },
  redo: () => {
    const { past, present, future } = get();
    const next = future[0];
    if (!next) return null;
    set((state) => ({ present: next, past: [...past, present], future: future.slice(1), selected: null, revision: state.revision + 1 }));
    return next;
  },
}));
