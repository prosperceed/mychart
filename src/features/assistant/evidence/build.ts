import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { toClosedTrades } from "../patterns/closed-trades";
import { detectPatterns } from "../patterns/detect";
import { mean, median, previousClosed, round, winRate, byClose } from "../patterns/stats";
import { THRESHOLDS } from "../patterns/thresholds";
import type { ClosedTrade } from "../patterns/types";
import type { FactSheet, TradeEvidence, WeeklyEvidence } from "../schemas/evidence.schema";
import { buildStyleProfile, sessionOf } from "../profile/style-profile";
import { briefOf, statsOf, usualSizes } from "./briefs";

const DAY = 86_400_000;

interface Scope {
  results: TradeResult[];
  currency: string;
  timezone: string;
  now: number;
}

function habitScope({ results, timezone, now }: Scope) {
  const dayEnd = Math.ceil(now / DAY) * DAY;
  const since = dayEnd - THRESHOLDS.habitWindowDays * DAY;
  const recent = results.filter((result) => (result.closedAt ?? result.openedAt) >= since);
  const closed = toClosedTrades(recent);
  return {
    dayEnd,
    recent,
    closed,
    findings: detectPatterns(closed, timezone),
    usual: usualSizes(toClosedTrades(results)),
    profile: buildStyleProfile(toClosedTrades(results), results),
  };
}

const shared = (scope: Scope, habits: ReturnType<typeof habitScope>) => ({
  currency: scope.currency,
  timezone: scope.timezone,
  habitWindowDays: THRESHOLDS.habitWindowDays,
  habits: statsOf(habits.recent),
  findings: habits.findings,
  profile: habits.profile,
});

export function buildWeeklyEvidence(scope: Scope): WeeklyEvidence {
  const habits = habitScope(scope);
  const weekStart = habits.dayEnd - 7 * DAY;
  const week = scope.results.filter((result) => (result.closedAt ?? result.openedAt) >= weekStart);
  return {
    kind: "weekly",
    ...shared(scope, habits),
    weekStart,
    weekEnd: habits.dayEnd,
    week: statsOf(week),
    trades: week.slice(-150).map((result) => briefOf(result, habits.usual)),
  };
}

function styleComparison(target: ClosedTrade | undefined, result: TradeResult, profile: ReturnType<typeof buildStyleProfile>) {
  const session = sessionOf(result.openedAt);
  const setup = profile.setups.find((group) => group.key === result.trade.setup);
  return {
    session,
    inBestSession: profile.bestSession === null ? "no clear best session yet" : profile.bestSession === session,
    holdVsTypicalWinner: target && profile.medianHoldHoursWinners ? round(target.holdMs / 3_600_000 / profile.medianHoldHoursWinners) : "unknown",
    usualPlannedRewardToRisk: profile.plannedRewardToRisk ?? "not enough trades with a stop and target",
    setupWinRate: setup ? setup.winRate : "no record for this setup",
  };
}

function tradeContext(target: ClosedTrade | undefined, closed: ClosedTrade[], result: TradeResult) {
  const trade = result.trade;
  const sorted = byClose(closed);
  const previous = previousClosed(sorted, result.openedAt, trade.id);
  const stop = trade.stopLoss ? Number(trade.stopLoss) : null;
  const take = trade.takeProfit ? Number(trade.takeProfit) : null;
  const entry = result.averageEntry.toNumber();
  const exit = result.averageExit?.toNumber() ?? null;
  const sameSymbol = closed.filter((item) => item.symbol === trade.symbol && item.id !== trade.id);
  return {
    holdVsMedianHold: target && closed.length ? round(target.holdMs / (median(closed.map((item) => item.holdMs)) || 1)) : "unknown",
    openedAfterLoss: previous !== null && previous.pnl < 0,
    minutesSincePreviousClose: previous ? round((result.openedAt - previous.closedAt) / 60_000, 0) : "none",
    plannedRewardToRisk: stop !== null && take !== null && entry !== stop ? round(Math.abs(take - entry) / Math.abs(entry - stop)) : "no stop or target",
    exitedAtTarget: exit !== null && take !== null && Math.abs(exit - take) <= Math.abs(take) * 1e-6,
    exitedAtStop: exit !== null && stop !== null && Math.abs(exit - stop) <= Math.abs(stop) * 1e-6,
    stopChanges: trade.stopChanges?.length ?? 0,
    stopWidened: target?.stopWidened ?? false,
    sameSymbolTrades: sameSymbol.length,
    sameSymbolWinRate: sameSymbol.length ? round(winRate(sameSymbol)) : "no other trades",
    sameSymbolAverageResult: sameSymbol.length ? round(mean(sameSymbol.map((item) => item.pnl))) : "no other trades",
  };
}

export function buildTradeEvidence(scope: Scope, tradeId: string): TradeEvidence | null {
  const result = scope.results.find((item) => item.trade.id === tradeId);
  if (!result) return null;
  const habits = habitScope(scope);
  const allClosed = toClosedTrades(scope.results);
  return {
    kind: "trade",
    ...shared(scope, habits),
    findings: habits.findings.filter((finding) => finding.evidence.includes(tradeId)),
    trade: briefOf(result, habits.usual),
    context: {
      ...tradeContext(allClosed.find((item) => item.id === tradeId), allClosed, result),
      ...styleComparison(allClosed.find((item) => item.id === tradeId), result, habits.profile),
    },
  };
}

function segments(closed: ClosedTrade[], keyOf: (trade: ClosedTrade) => string, limit: number) {
  const groups = new Map<string, ClosedTrade[]>();
  closed.forEach((trade) => groups.set(keyOf(trade), [...(groups.get(keyOf(trade)) ?? []), trade]));
  return [...groups.entries()]
    .map(([key, list]) => ({ key, trades: list.length, winRate: round(winRate(list)), netResult: round(list.reduce((total, trade) => total + trade.pnl, 0)) }))
    .sort((a, b) => b.trades - a.trades)
    .slice(0, limit);
}

export function buildFactSheet(scope: Scope): FactSheet {
  const habits = habitScope(scope);
  const closed = toClosedTrades(scope.results);
  const hour = (trade: ClosedTrade) =>
    `${new Intl.DateTimeFormat("en-GB", { timeZone: scope.timezone, hour: "2-digit", hourCycle: "h23" }).format(trade.openedAt)}:00`;
  const latest = [...scope.results].sort((a, b) => (b.closedAt ?? b.openedAt) - (a.closedAt ?? a.openedAt)).slice(0, 40);
  return {
    ...shared(scope, habits),
    allTime: statsOf(scope.results),
    bySymbol: segments(closed, (trade) => trade.symbol, 30),
    byHour: segments(closed, hour, 24).sort((a, b) => a.key.localeCompare(b.key)),
    recentTrades: latest.map((result) => briefOf(result, habits.usual)),
  };
}
