import Decimal from "decimal.js";
import type { TradeResult } from "./trade-result";

export interface PerformanceSummary {
  closedTrades: number;
  openTrades: number;
  unconverted: number;
  netPnl: Decimal;
  grossProfit: Decimal;
  grossLoss: Decimal;
  fees: Decimal;
  wins: number;
  losses: number;
  breakeven: number;
  winRate: Decimal | null;
  averageWin: Decimal | null;
  averageLoss: Decimal | null;
  profitFactor: Decimal | null;
  expectancy: Decimal | null;
  averageR: Decimal | null;
  rSample: number;
  longestWinStreak: number;
  longestLossStreak: number;
  currentStreak: { kind: "win" | "loss" | "none"; length: number };
}

const ZERO = new Decimal(0);
const sum = (values: Decimal[]) => values.reduce((total, value) => total.plus(value), ZERO);

export function summarise(results: TradeResult[]): PerformanceSummary {
  const closed = results
    .filter((result) => result.status === "closed" && result.netPnlBase !== null)
    .sort((a, b) => (a.closedAt ?? 0) - (b.closedAt ?? 0));
  const pnls = closed.map((result) => result.netPnlBase as Decimal);
  const winning = pnls.filter((pnl) => pnl.gt(0));
  const losing = pnls.filter((pnl) => pnl.lt(0));
  const grossProfit = sum(winning);
  const grossLoss = sum(losing);
  const rValues = closed.flatMap((result) => (result.rMultiple ? [result.rMultiple] : []));

  let longestWin = 0;
  let longestLoss = 0;
  let run = 0;
  let runKind: "win" | "loss" | "none" = "none";
  for (const pnl of pnls) {
    const kind = pnl.gt(0) ? "win" : pnl.lt(0) ? "loss" : "none";
    run = kind !== "none" && kind === runKind ? run + 1 : kind === "none" ? 0 : 1;
    runKind = kind;
    if (kind === "win") longestWin = Math.max(longestWin, run);
    if (kind === "loss") longestLoss = Math.max(longestLoss, run);
  }

  const count = closed.length;
  return {
    closedTrades: count,
    openTrades: results.filter((result) => result.status === "open").length,
    unconverted: results.filter((result) => result.status === "closed" && result.netPnlBase === null).length,
    netPnl: sum(pnls),
    grossProfit,
    grossLoss,
    fees: sum(closed.flatMap((result) => (result.fees ? [result.fees] : []))),
    wins: winning.length,
    losses: losing.length,
    breakeven: count - winning.length - losing.length,
    winRate: count ? new Decimal(winning.length).div(count) : null,
    averageWin: winning.length ? grossProfit.div(winning.length) : null,
    averageLoss: losing.length ? grossLoss.div(losing.length) : null,
    profitFactor: losing.length ? grossProfit.div(grossLoss.abs()) : null,
    expectancy: count ? sum(pnls).div(count) : null,
    averageR: rValues.length ? sum(rValues).div(rValues.length) : null,
    rSample: rValues.length,
    longestWinStreak: longestWin,
    longestLossStreak: longestLoss,
    currentStreak: { kind: runKind, length: runKind === "none" ? 0 : run },
  };
}
