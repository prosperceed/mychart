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
  setStatus: (status: DataStatus) => void;
  setLast: (last: LastCandle | null) => void;
}

export const useFeedStore = create<FeedState>((set) => ({
  status: { state: "loading" },
  last: null,
  setStatus: (status) => set({ status }),
  setLast: (last) => set({ last }),
}));
