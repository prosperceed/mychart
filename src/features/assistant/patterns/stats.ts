import type { ClosedTrade } from "./types";

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function mean(values: number[]): number {
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0;
}

export function winRate(trades: ClosedTrade[]): number {
  return trades.length ? trades.filter((trade) => trade.pnl > 0).length / trades.length : 0;
}

export const round = (value: number, places = 2) => Number(value.toFixed(places));

export const percent = (value: number) => `${Math.round(value * 100)}%`;

export function byClose(trades: ClosedTrade[]): ClosedTrade[] {
  return [...trades].sort((a, b) => a.closedAt - b.closedAt);
}

export function previousClosed(sorted: ClosedTrade[], openedAt: number, self: string): ClosedTrade | null {
  let found: ClosedTrade | null = null;
  for (const trade of sorted) {
    if (trade.closedAt > openedAt) break;
    if (trade.id !== self) found = trade;
  }
  return found;
}
