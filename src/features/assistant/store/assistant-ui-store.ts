import { create } from "zustand";

export type AssistantTab = "review" | "ask";

interface AssistantUiState {
  tab: AssistantTab;
  reviewTradeId: string | null;
  setTab: (tab: AssistantTab) => void;
  reviewTrade: (tradeId: string | null) => void;
}

export const useAssistantUiStore = create<AssistantUiState>((set) => ({
  tab: "review",
  reviewTradeId: null,
  setTab: (tab) => set({ tab }),
  reviewTrade: (reviewTradeId) => set({ reviewTradeId, tab: "review" }),
}));
