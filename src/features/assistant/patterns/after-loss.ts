import { byClose, mean, median, percent, previousClosed, round, winRate } from "./stats";
import { THRESHOLDS } from "./thresholds";
import type { ClosedTrade, Finding } from "./types";

function symbolMedians(trades: ClosedTrade[]): Map<string, number> {
  const groups = new Map<string, number[]>();
  trades.forEach((trade) => groups.set(trade.symbol, [...(groups.get(trade.symbol) ?? []), trade.notional]));
  return new Map([...groups].map(([symbol, sizes]) => [symbol, median(sizes)]));
}

export function oversizingAfterLoss(trades: ClosedTrade[]): Finding {
  const { sizeRatio, minTradesAfterLoss, minEvents } = THRESHOLDS.oversizing;
  const sorted = byClose(trades);
  const medians = symbolMedians(trades);
  const relative = (trade: ClosedTrade) => trade.notional / (medians.get(trade.symbol) || trade.notional || 1);
  const afterLoss = trades.filter((trade) => (previousClosed(sorted, trade.openedAt, trade.id)?.pnl ?? 0) < 0);
  const afterOther = trades.filter((trade) => !afterLoss.includes(trade));
  const oversized = afterLoss.filter((trade) => relative(trade) >= sizeRatio);
  const base = { pattern: "oversizing_after_loss" as const, sampleSize: afterLoss.length };
  if (afterLoss.length < minTradesAfterLoss) {
    return { ...base, status: "insufficient", evidence: [], facts: { tradesAfterLoss: afterLoss.length, needed: minTradesAfterLoss }, summary: `Only ${afterLoss.length} trades followed a loss. At least ${minTradesAfterLoss} are needed.` };
  }
  const facts = {
    tradesAfterLoss: afterLoss.length,
    oversizedTrades: oversized.length,
    averageSizeAfterLoss: round(mean(afterLoss.map(relative))),
    averageSizeOtherwise: round(mean(afterOther.map(relative))),
    winRateOfOversized: round(winRate(oversized)),
  };
  const found = oversized.length >= minEvents;
  return {
    ...base,
    status: found ? "found" : "not_found",
    evidence: oversized.map((trade) => trade.id),
    facts,
    summary: found
      ? `${oversized.length} of ${afterLoss.length} trades after a loss were at least ${sizeRatio}× your usual size. They won ${percent(facts.winRateOfOversized)} of the time.`
      : `Your size after a loss stayed close to normal (${facts.averageSizeAfterLoss}× against ${facts.averageSizeOtherwise}× otherwise).`,
  };
}

export function revengeTrading(trades: ClosedTrade[]): Finding {
  const { windowMs, minEvents } = THRESHOLDS.revenge;
  const sorted = byClose(trades);
  const losses = sorted.filter((trade) => trade.pnl < 0);
  const quick = trades.filter((trade) => {
    const previous = previousClosed(sorted, trade.openedAt, trade.id);
    return previous !== null && previous.pnl < 0 && trade.openedAt - previous.closedAt <= windowMs;
  });
  const base = { pattern: "revenge_trading" as const, sampleSize: losses.length };
  if (losses.length < minEvents) {
    return { ...base, status: "insufficient", evidence: [], facts: { losses: losses.length, needed: minEvents }, summary: `Only ${losses.length} losing trades so far. At least ${minEvents} are needed.` };
  }
  const facts = {
    losses: losses.length,
    quickTrades: quick.length,
    windowMinutes: windowMs / 60_000,
    winRateOfQuickTrades: round(winRate(quick)),
    overallWinRate: round(winRate(trades)),
    averageResultOfQuickTrades: round(mean(quick.map((trade) => trade.pnl))),
  };
  const found = quick.length >= minEvents;
  return {
    ...base,
    status: found ? "found" : "not_found",
    evidence: quick.map((trade) => trade.id),
    facts,
    summary: found
      ? `${quick.length} trades were opened within ${facts.windowMinutes} minutes of a loss. They won ${percent(facts.winRateOfQuickTrades)} against ${percent(facts.overallWinRate)} overall.`
      : `You rarely opened a new trade within ${facts.windowMinutes} minutes of a loss (${quick.length} times).`,
  };
}
