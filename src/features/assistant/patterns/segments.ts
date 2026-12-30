import { mean, percent, round, winRate } from "./stats";
import { THRESHOLDS } from "./thresholds";
import type { ClosedTrade, Finding } from "./types";

type Kind = "weak_symbols" | "weak_hours";

function hourOf(time: number, timeZone: string): string {
  const hour = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(time);
  return `${hour}:00`;
}

export function weakSegments(trades: ClosedTrade[], kind: Kind, timeZone: string): Finding {
  const { minTrades, winRateGap, maxReported } = THRESHOLDS.weakSegments;
  const keyOf = (trade: ClosedTrade) => (kind === "weak_symbols" ? trade.symbol : hourOf(trade.openedAt, timeZone));
  const groups = new Map<string, ClosedTrade[]>();
  trades.forEach((trade) => groups.set(keyOf(trade), [...(groups.get(keyOf(trade)) ?? []), trade]));
  const eligible = [...groups.entries()].filter(([, list]) => list.length >= minTrades);
  const base = { pattern: kind, sampleSize: eligible.reduce((total, [, list]) => total + list.length, 0) };
  const label = kind === "weak_symbols" ? "symbol" : "hour";
  if (eligible.length < 2) {
    return { ...base, status: "insufficient", evidence: [], facts: { groupsWithEnoughTrades: eligible.length, minTradesPerGroup: minTrades }, summary: `Needs at least two ${label}s with ${minTrades} or more trades each.` };
  }
  const overall = winRate(trades);
  const weak = eligible
    .map(([key, list]) => ({ key, list, average: mean(list.map((trade) => trade.pnl)), rate: winRate(list) }))
    .filter((group) => group.average < 0 && group.rate <= overall - winRateGap)
    .sort((a, b) => a.average - b.average)
    .slice(0, maxReported);
  const facts: Record<string, number | string> = { overallWinRate: round(overall), groupsCompared: eligible.length };
  weak.forEach((group, index) => {
    facts[`weak${index + 1}`] = group.key;
    facts[`weak${index + 1}Trades`] = group.list.length;
    facts[`weak${index + 1}WinRate`] = round(group.rate);
    facts[`weak${index + 1}AverageResult`] = round(group.average);
  });
  return {
    ...base,
    status: weak.length ? "found" : "not_found",
    evidence: weak.flatMap((group) => group.list.map((trade) => trade.id)),
    facts,
    summary: weak.length
      ? weak.map((group) => `${group.key}: ${group.list.length} trades, ${percent(group.rate)} won, average ${round(group.average)}`).join(". ") + `. Overall you win ${percent(overall)}.`
      : `No ${label} stands out as clearly weaker than your overall ${percent(overall)} win rate.`,
  };
}
