import type { TradeSide } from "../../trades/types/trade";
import type { TradeResult } from "./trade-result";

export interface ResultFilters {
  from: number | null;
  to: number | null;
  symbol: string | null;
  setup: string | null;
  side: TradeSide | null;
}

export const NO_FILTERS: ResultFilters = { from: null, to: null, symbol: null, setup: null, side: null };

export function filterResults(results: TradeResult[], filters: ResultFilters): TradeResult[] {
  return results.filter(({ trade, openedAt, closedAt }) => {
    const time = closedAt ?? openedAt;
    if (filters.from !== null && time < filters.from) return false;
    if (filters.to !== null && time > filters.to) return false;
    if (filters.symbol && trade.symbol !== filters.symbol) return false;
    if (filters.setup && trade.setup !== filters.setup) return false;
    if (filters.side && trade.side !== filters.side) return false;
    return true;
  });
}
