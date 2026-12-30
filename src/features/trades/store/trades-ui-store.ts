import { create } from "zustand";
import { NO_FILTERS, type ResultFilters } from "../../analytics/metrics/filters";

interface TradesUiState {
  accountId: string | null;
  editingTradeId: string | null;
  showOnChart: boolean;
  filters: ResultFilters;
  setAccountId: (accountId: string) => void;
  setEditingTradeId: (id: string | null) => void;
  toggleShowOnChart: () => void;
  setFilters: (patch: Partial<ResultFilters>) => void;
  resetFilters: () => void;
}

export const useTradesUiStore = create<TradesUiState>((set) => ({
  accountId: null,
  editingTradeId: null,
  showOnChart: true,
  filters: NO_FILTERS,
  setAccountId: (accountId) => set({ accountId }),
  setEditingTradeId: (editingTradeId) => set({ editingTradeId }),
  toggleShowOnChart: () => set((state) => ({ showOnChart: !state.showOnChart })),
  setFilters: (patch) => set((state) => ({ filters: { ...state.filters, ...patch } })),
  resetFilters: () => set({ filters: NO_FILTERS }),
}));
