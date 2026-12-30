import { summarise } from "@/features/analytics/metrics/summary";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { median, round } from "../patterns/stats";
import type { ClosedTrade } from "../patterns/types";
import type { Stats, TradeBrief } from "../schemas/evidence.schema";

const num = (value: { toNumber(): number } | null) => (value ? round(value.toNumber(), 4) : null);

export function statsOf(results: TradeResult[]): Stats {
  const summary = summarise(results);
  return {
    closedTrades: summary.closedTrades,
    wins: summary.wins,
    losses: summary.losses,
    winRate: num(summary.winRate),
    netResult: round(summary.netPnl.toNumber()),
    expectancy: num(summary.expectancy),
    profitFactor: num(summary.profitFactor),
    averageR: num(summary.averageR),
  };
}

export function usualSizes(closed: ClosedTrade[]): Map<string, number> {
  const groups = new Map<string, number[]>();
  closed.forEach((trade) => groups.set(trade.symbol, [...(groups.get(trade.symbol) ?? []), trade.notional]));
  return new Map([...groups].map(([symbol, sizes]) => [symbol, median(sizes)]));
}

export function briefOf(result: TradeResult, usual: Map<string, number>): TradeBrief {
  const notional = result.openedQuantity.times(result.averageEntry).toNumber();
  const typical = usual.get(result.trade.symbol);
  return {
    id: result.trade.id,
    symbol: result.trade.symbol,
    side: result.trade.side,
    status: result.status,
    openedAt: result.openedAt,
    closedAt: result.closedAt,
    result: num(result.status === "closed" ? result.netPnlBase : null),
    r: num(result.rMultiple),
    holdHours: result.holdMs === null ? null : round(result.holdMs / 3_600_000),
    sizeVsUsual: typical ? round(notional / typical) : null,
    setup: result.trade.setup.slice(0, 60),
    note: result.trade.note.slice(0, 500),
  };
}
