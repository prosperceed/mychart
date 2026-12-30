import { create } from "zustand";
import { NO_FILTERS, type ResultFilters } from "../../analytics/metrics/filters";
import type { TradeDraft } from "../hooks/use-trade-draft";

interface TradesUiState {
  accountId: string | null;
  editingTradeId: string | null;
  seed: TradeDraft | null;
  showOnChart: boolean;
  filters: ResultFilters;
  setAccountId: (accountId: string) => void;
  setEditingTradeId: (id: string | null) => void;
  seedTrade: (seed: TradeDraft) => void;
  toggleShowOnChart: () => void;
  setFilters: (patch: Partial<ResultFilters>) => void;
  resetFilters: () => void;
}

export const useTradesUiStore = create<TradesUiState>((set) => ({
  accountId: null,
  editingTradeId: null,
  seed: null,
  showOnChart: true,
  filters: NO_FILTERS,
  setAccountId: (accountId) => set({ accountId }),
  setEditingTradeId: (editingTradeId) => set({ editingTradeId, seed: null }),
  seedTrade: (seed) => set({ seed, editingTradeId: null }),
  toggleShowOnChart: () => set((state) => ({ showOnChart: !state.showOnChart })),
  setFilters: (patch) => set((state) => ({ filters: { ...state.filters, ...patch } })),
  resetFilters: () => set({ filters: NO_FILTERS }),
}));
