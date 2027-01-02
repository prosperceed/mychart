import { create } from "zustand";
import type { DataStatus } from "../types/engine";

interface LastCandle {
  open: number;
  close: number;
  time: number;
}

interface FeedState {
  status: DataStatus;
  last: LastCandle | null;
  atLatest: boolean;
  setStatus: (status: DataStatus) => void;
  setLast: (last: LastCandle | null) => void;
  setAtLatest: (atLatest: boolean) => void;
}

export const useFeedStore = create<FeedState>((set) => ({
  status: { state: "loading" },
  last: null,
  atLatest: true,
  setStatus: (status) => set({ status }),
  setLast: (last) => set({ last }),
  setAtLatest: (atLatest) => set({ atLatest }),
}));
