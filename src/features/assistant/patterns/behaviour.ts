import { localDay } from "@/features/analytics/metrics/daily";
import { mean, median, round } from "./stats";
import { THRESHOLDS } from "./thresholds";
import type { ClosedTrade, Finding } from "./types";

const HOUR = 3_600_000;

export function overtrading(trades: ClosedTrade[], timeZone: string): Finding {
  const { dayMultiple, minExtraTrades, minActiveDays, minHeavyDays } = THRESHOLDS.overtrading;
  const days = new Map<string, ClosedTrade[]>();
  trades.forEach((trade) => {
    const day = localDay(trade.openedAt, timeZone);
    days.set(day, [...(days.get(day) ?? []), trade]);
  });
  const base = { pattern: "overtrading" as const, sampleSize: days.size };
  if (days.size < minActiveDays) {
    return { ...base, status: "insufficient", evidence: [], facts: { activeDays: days.size, needed: minActiveDays }, summary: `Trades on only ${days.size} days so far. At least ${minActiveDays} are needed.` };
  }
  const usual = median([...days.values()].map((list) => list.length));
  const limit = Math.max(usual * dayMultiple, usual + minExtraTrades);
  const heavy = [...days.entries()].filter(([, list]) => list.length >= limit);
  const normal = [...days.entries()].filter(([, list]) => list.length < limit);
  const dayResult = (list: ClosedTrade[]) => list.reduce((total, trade) => total + trade.pnl, 0);
  const facts = {
    activeDays: days.size,
    usualTradesPerDay: usual,
    busyDayThreshold: limit,
    busyDays: heavy.length,
    averageBusyDayResult: round(mean(heavy.map(([, list]) => dayResult(list)))),
    averageNormalDayResult: round(mean(normal.map(([, list]) => dayResult(list)))),
  };
  const found = heavy.length >= minHeavyDays;
  return {
    ...base,
    status: found ? "found" : "not_found",
    evidence: heavy.flatMap(([, list]) => list.map((trade) => trade.id)),
    facts,
    summary: found
      ? `${heavy.length} days had ${limit} or more trades against your usual ${usual}. Those days averaged ${facts.averageBusyDayResult} against ${facts.averageNormalDayResult} on normal days.`
      : `Your number of trades per day stayed steady (usually ${usual}).`,
  };
}

export function holdingLosers(trades: ClosedTrade[]): Finding {
  const { holdRatio, minEach } = THRESHOLDS.holding;
  const winners = trades.filter((trade) => trade.pnl > 0);
  const losers = trades.filter((trade) => trade.pnl < 0);
  const base = { pattern: "holding_losers" as const, sampleSize: winners.length + losers.length };
  if (winners.length < minEach || losers.length < minEach) {
    return { ...base, status: "insufficient", evidence: [], facts: { winners: winners.length, losers: losers.length, neededEach: minEach }, summary: `Needs at least ${minEach} winners and ${minEach} losers (you have ${winners.length} and ${losers.length}).` };
  }
  const winnerHold = median(winners.map((trade) => trade.holdMs));
  const loserHold = median(losers.map((trade) => trade.holdMs));
  const facts = { winners: winners.length, losers: losers.length, medianWinnerHoldHours: round(winnerHold / HOUR), medianLoserHoldHours: round(loserHold / HOUR) };
  const found = winnerHold > 0 && loserHold >= winnerHold * holdRatio;
  return {
    ...base,
    status: found ? "found" : "not_found",
    evidence: found ? losers.filter((trade) => trade.holdMs >= winnerHold * holdRatio).map((trade) => trade.id) : [],
    facts,
    summary: found
      ? `Your median loser was held ${facts.medianLoserHoldHours} h against ${facts.medianWinnerHoldHours} h for your median winner.`
      : `Losers and winners were held for similar times (${facts.medianLoserHoldHours} h against ${facts.medianWinnerHoldHours} h).`,
  };
}

export function movedStops(trades: ClosedTrade[]): Finding {
  const tracked = trades.filter((trade) => trade.hasStopHistory);
  const widened = tracked.filter((trade) => trade.stopWidened);
  const base = { pattern: "moved_stops" as const, sampleSize: tracked.length };
  if (tracked.length === 0) {
    return { ...base, status: "insufficient", evidence: [], facts: { tradesWithStopHistory: 0 }, summary: "No stop changes recorded yet. Changes are recorded when you edit a trade's stop." };
  }
  const found = widened.length >= THRESHOLDS.movedStops.minEvents;
  return {
    ...base,
    status: found ? "found" : "not_found",
    evidence: widened.map((trade) => trade.id),
    facts: { tradesWithStopHistory: tracked.length, widenedStops: widened.length },
    summary: found
      ? `${widened.length} of ${tracked.length} trades with a recorded stop change had the stop moved further away after entry.`
      : `None of the ${tracked.length} recorded stop changes moved a stop further away.`,
  };
}
