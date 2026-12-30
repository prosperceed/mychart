import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import type { Trade, TradingAccount } from "../../trades/types/trade";
import { createFxTable } from "../fx/fx-table";
import { dailyResults, localDay } from "./daily";
import { buildEquity } from "./equity";
import { filterResults, NO_FILTERS } from "./filters";
import { summarise } from "./summary";
import type { TradeResult } from "./trade-result";

const HOUR = 3_600_000;

function closed(pnl: number, at: number, overrides: Partial<TradeResult> = {}): TradeResult {
  return {
    trade: { symbol: "BTC/USDT", setup: "breakout", side: "long" } as Trade,
    status: "closed",
    openedAt: at - HOUR,
    closedAt: at,
    openedQuantity: new Decimal(1),
    openQuantity: new Decimal(0),
    averageEntry: new Decimal(100),
    averageExit: new Decimal(100 + pnl),
    realizedPnl: new Decimal(pnl),
    fees: new Decimal(0),
    netPnl: new Decimal(pnl),
    netPnlBase: new Decimal(pnl),
    risk: null,
    rMultiple: null,
    roi: null,
    holdMs: HOUR,
    ...overrides,
  };
}

describe("summarise", () => {
  const results = [closed(30, 1), closed(-10, 2), closed(20, 3), closed(-10, 4), closed(-5, 5), closed(0, 6)];
  const summary = summarise(results);

  it("counts wins, losses and break-even trades", () => {
    expect([summary.wins, summary.losses, summary.breakeven]).toEqual([2, 3, 1]);
    expect(summary.winRate?.toFixed(4)).toBe("0.3333");
  });

  it("works out averages, profit factor and expectancy", () => {
    expect(summary.netPnl.toString()).toBe("25");
    expect(summary.averageWin?.toString()).toBe("25");
    expect(summary.averageLoss?.toFixed(4)).toBe("-8.3333");
    expect(summary.profitFactor?.toString()).toBe("2");
    expect(summary.expectancy?.toFixed(4)).toBe("4.1667");
  });

  it("tracks streaks and lets a break-even trade end one", () => {
    expect(summary.longestWinStreak).toBe(1);
    expect(summary.longestLossStreak).toBe(2);
    expect(summary.currentStreak).toEqual({ kind: "none", length: 0 });
  });

  it("leaves out trades it could not convert and says how many", () => {
    const report = summarise([closed(10, 1), closed(10, 2, { netPnlBase: null })]);
    expect(report.closedTrades).toBe(1);
    expect(report.unconverted).toBe(1);
  });

  it("has no profit factor until there is a loss", () => {
    expect(summarise([closed(5, 1)]).profitFactor).toBeNull();
  });
});

describe("buildEquity", () => {
  const account: TradingAccount = {
    id: "a",
    name: "Main",
    baseCurrency: "USD",
    initialBalance: "1000",
    stablecoinsAsUsd: true,
    createdAt: 0,
    cashflows: [{ id: "c", type: "deposit", amount: "500", currency: "USD", occurredAt: 2.5, note: "" }],
  };
  const fx = createFxTable({}, true);

  it("measures drawdown on trading results only and ROI on capital", () => {
    const report = buildEquity(account, [closed(200, 1), closed(-300, 2), closed(50, 3)], fx);
    expect(report.maxDrawdown.toString()).toBe("300");
    expect(report.maxDrawdownPercent?.toFixed(4)).toBe("0.2500");
    expect(report.points[0].equity.toString()).toBe("1000");
    expect(report.points.at(-1)?.equity.toString()).toBe("1450");
    expect(report.roi?.toFixed(4)).toBe("-0.0333");
  });
});

describe("dailyResults", () => {
  it("groups by the trader's own calendar day", () => {
    const lateUtc = Date.parse("2026-03-01T23:30:00Z");
    expect(localDay(lateUtc, "Africa/Lagos")).toBe("2026-03-02");
    const days = dailyResults([closed(10, lateUtc), closed(-4, lateUtc + 60_000)], "Africa/Lagos");
    expect(days.get("2026-03-02")).toEqual({ pnl: new Decimal(6), trades: 2 });
  });
});

describe("filterResults", () => {
  it("filters by date, symbol, setup and side", () => {
    const results = [closed(1, 10), closed(2, 20, { trade: { symbol: "ETH/USDT", setup: "range", side: "short" } as Trade })];
    expect(filterResults(results, { ...NO_FILTERS, from: 15 })).toHaveLength(1);
    expect(filterResults(results, { ...NO_FILTERS, side: "short" })[0].trade.symbol).toBe("ETH/USDT");
    expect(filterResults(results, { ...NO_FILTERS, setup: "breakout" })).toHaveLength(1);
  });
});
