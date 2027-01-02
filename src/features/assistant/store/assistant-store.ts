import { create } from "zustand";
import type { SavedConversation, Turn } from "../schemas/conversation.schema";
import type { MarketRequest } from "../schemas/market.schema";

export type { MarketResult, ReviewResult, Turn } from "../schemas/conversation.schema";

export type AssistantMode = "trading" | "markets";

interface AssistantState {
  conversationId: string;
  turns: Turn[];
  pending: boolean;
  error: string | null;
  expanded: boolean;
  mode: AssistantMode;
  saveFailed: boolean;
  push: (turn: Turn) => void;
  patch: (id: string, change: Partial<Turn>) => void;
  setPending: (pending: boolean) => void;
  setError: (error: string | null) => void;
  setExpanded: (expanded: boolean) => void;
  reviewWeek: () => void;
  reviewTrade: (tradeId: string) => void;
  showHabits: () => void;
  setMode: (mode: AssistantMode) => void;
  setSaveFailed: (saveFailed: boolean) => void;
  askMarket: (request: MarketRequest) => void;
  open: (conversation: SavedConversation) => void;
  reset: () => void;
}

const id = () => crypto.randomUUID();

export const useAssistantStore = create<AssistantState>((set) => ({
  conversationId: id(),
  turns: [],
  pending: false,
  error: null,
  expanded: false,
  mode: "trading",
  saveFailed: false,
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
  setSaveFailed: (saveFailed) => set({ saveFailed }),
  askMarket: (request) =>
    set((state) => ({
      turns: [...state.turns, ...(request.question ? [{ id: id(), kind: "user" as const, content: request.question }] : []), { id: id(), kind: "market", request }],
      error: null,
    })),
  open: (conversation) => set({ conversationId: conversation.id, turns: conversation.turns, pending: false, error: null }),
  reset: () => set({ conversationId: id(), turns: [], pending: false, error: null }),
}));
