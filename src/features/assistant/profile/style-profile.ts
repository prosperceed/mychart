import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { median, round, winRate } from "../patterns/stats";
import type { ClosedTrade } from "../patterns/types";

export const SESSIONS = [
  { label: "Asia", from: 0, to: 7 },
  { label: "London", from: 7, to: 12 },
  { label: "London and New York", from: 12, to: 16 },
  { label: "New York", from: 16, to: 21 },
  { label: "Late hours", from: 21, to: 24 },
] as const;

export type SessionLabel = (typeof SESSIONS)[number]["label"];

export function sessionOf(time: number): SessionLabel {
  const hour = new Date(time).getUTCHours();
  return (SESSIONS.find((session) => hour >= session.from && hour < session.to) ?? SESSIONS[0]).label;
}

const HOUR = 3_600_000;

type Sizing = "steady" | "varies a lot" | "not enough trades";
const STEADY_SIZE_SPREAD = 0.35;

interface Group {
  key: string;
  trades: number;
  winRate: number;
  netResult: number;
}

function groups(trades: ClosedTrade[], keyOf: (trade: ClosedTrade) => string, limit: number): Group[] {
  const map = new Map<string, ClosedTrade[]>();
  trades.forEach((trade) => map.set(keyOf(trade), [...(map.get(keyOf(trade)) ?? []), trade]));
  return [...map.entries()]
    .map(([key, list]) => ({ key, trades: list.length, winRate: round(winRate(list)), netResult: round(list.reduce((total, trade) => total + trade.pnl, 0)) }))
    .sort((a, b) => b.trades - a.trades)
    .slice(0, limit);
}

function plannedRewardToRisk(results: TradeResult[]): number | null {
  const ratios = results.flatMap((result) => {
    const { stopLoss, takeProfit } = result.trade;
    const entry = result.averageEntry.toNumber();
    if (!stopLoss || !takeProfit || Number(stopLoss) === entry) return [];
    return [Math.abs(Number(takeProfit) - entry) / Math.abs(entry - Number(stopLoss))];
  });
  return ratios.length ? round(median(ratios)) : null;
}

function sizeSpread(trades: ClosedTrade[]): number | null {
  const bySymbol = new Map<string, number>();
  groups(trades, (trade) => trade.symbol, 100).forEach((group) => bySymbol.set(group.key, median(trades.filter((trade) => trade.symbol === group.key).map((trade) => trade.notional))));
  const relative = trades.map((trade) => trade.notional / (bySymbol.get(trade.symbol) || trade.notional || 1));
  if (relative.length < 3) return null;
  const mean = relative.reduce((total, value) => total + value, 0) / relative.length;
  const spread = Math.sqrt(relative.reduce((total, value) => total + (value - mean) ** 2, 0) / relative.length) / (mean || 1);
  return round(spread);
}

export function buildStyleProfile(closed: ClosedTrade[], results: TradeResult[]) {
  const winners = closed.filter((trade) => trade.pnl > 0);
  const losers = closed.filter((trade) => trade.pnl < 0);
  const rValues = closed.flatMap((trade) => (trade.r === null ? [] : [trade.r]));
  const spread = sizeSpread(closed);
  const sessions = groups(closed, (trade) => sessionOf(trade.openedAt), SESSIONS.length);
  return {
    closedTrades: closed.length,
    topSymbols: groups(closed, (trade) => trade.symbol, 5),
    sessions,
    bestSession: sessions.filter((group) => group.trades >= 5).sort((a, b) => b.netResult - a.netResult)[0]?.key ?? null,
    setups: groups(closed.filter((trade) => trade.setup), (trade) => trade.setup, 5),
    medianHoldHoursWinners: winners.length ? round(median(winners.map((trade) => trade.holdMs)) / HOUR) : null,
    medianHoldHoursLosers: losers.length ? round(median(losers.map((trade) => trade.holdMs)) / HOUR) : null,
    plannedRewardToRisk: plannedRewardToRisk(results.filter((result) => result.status === "closed")),
    medianRealizedR: rValues.length ? round(median(rValues)) : null,
    longShare: closed.length ? round(closed.filter((trade) => trade.side === "long").length / closed.length) : null,
    sizeSpread: spread,
    sizing: (spread === null ? "not enough trades" : spread <= STEADY_SIZE_SPREAD ? "steady" : "varies a lot") as Sizing,
  };
}

export type StyleProfile = ReturnType<typeof buildStyleProfile>;
