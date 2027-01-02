import { create } from "zustand";
import type { MarketBriefing, MarketRequest } from "../schemas/market.schema";
import type { StoredReport } from "../schemas/report.schema";

export type ReviewResult = { status: "loading" } | { status: "done"; report: StoredReport; cached: boolean } | { status: "error"; message: string };

export type MarketResult = { status: "loading" } | { status: "done"; briefing: MarketBriefing; cached: boolean } | { status: "error"; message: string };

export type AssistantMode = "trading" | "markets";

export type Turn =
  | { id: string; kind: "user"; content: string }
  | { id: string; kind: "answer"; content: string; done: boolean }
  | { id: string; kind: "review"; scope: "weekly"; result?: ReviewResult }
  | { id: string; kind: "review"; scope: "trade"; tradeId: string; result?: ReviewResult }
  | { id: string; kind: "habits" }
  | { id: string; kind: "market"; request: MarketRequest; result?: MarketResult };

interface AssistantState {
  turns: Turn[];
  pending: boolean;
  error: string | null;
  expanded: boolean;
  mode: AssistantMode;
  push: (turn: Turn) => void;
  patch: (id: string, change: Partial<Turn>) => void;
  setPending: (pending: boolean) => void;
  setError: (error: string | null) => void;
  setExpanded: (expanded: boolean) => void;
  reviewWeek: () => void;
  reviewTrade: (tradeId: string) => void;
  showHabits: () => void;
  setMode: (mode: AssistantMode) => void;
  askMarket: (request: MarketRequest) => void;
  reset: () => void;
}

const id = () => crypto.randomUUID();

export const useAssistantStore = create<AssistantState>((set) => ({
  turns: [],
  pending: false,
  error: null,
  expanded: false,
  mode: "trading",
  push: (turn) => set((state) => ({ turns: [...state.turns, turn], error: null })),
  patch: (turnId, change) =>
    set((state) => ({ turns: state.turns.map((turn) => (turn.id === turnId ? ({ ...turn, ...change } as Turn) : turn)) })),
  setPending: (pending) => set({ pending }),
  setError: (error) => set({ error }),
  setExpanded: (expanded) => set({ expanded }),
  reviewWeek: () => set((state) => ({ turns: [...state.turns, { id: id(), kind: "review", scope: "weekly" }], error: null })),
  reviewTrade: (tradeId) => set((state) => ({ turns: [...state.turns, { id: id(), kind: "review", scope: "trade", tradeId }], error: null })),
  showHabits: () => set((state) => ({ turns: [...state.turns, { id: id(), kind: "habits" }], error: null })),
  setMode: (mode) => set({ mode }),
  askMarket: (request) =>
    set((state) => ({
      turns: [...state.turns, ...(request.question ? [{ id: id(), kind: "user" as const, content: request.question }] : []), { id: id(), kind: "market", request }],
      error: null,
    })),
  reset: () => set({ turns: [], pending: false, error: null }),
}));
