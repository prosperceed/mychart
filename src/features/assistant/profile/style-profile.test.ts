import { describe, expect, it } from "vitest";
import type { ClosedTrade } from "../patterns/types";
import { buildStyleProfile, sessionOf } from "./style-profile";

const HOUR = 3_600_000;
let n = 0;
const trade = (hourUtc: number, pnl: number, overrides: Partial<ClosedTrade> = {}): ClosedTrade => {
  n += 1;
  const openedAt = Date.UTC(2026, 2, 2 + n, hourUtc);
  return { id: `t${n}`, symbol: "EUR/USD", side: "long", openedAt, closedAt: openedAt + HOUR, pnl, r: pnl > 0 ? 1.5 : -1, holdMs: HOUR, notional: 1000, setup: "breakout", stopWidened: false, hasStopHistory: false, ...overrides };
};

describe("sessionOf", () => {
  it("names the trading session in UTC", () => {
    expect(sessionOf(Date.UTC(2026, 0, 5, 3))).toBe("Asia");
    expect(sessionOf(Date.UTC(2026, 0, 5, 9))).toBe("London");
    expect(sessionOf(Date.UTC(2026, 0, 5, 14))).toBe("London and New York");
    expect(sessionOf(Date.UTC(2026, 0, 5, 18))).toBe("New York");
  });
});

describe("buildStyleProfile", () => {
  it("describes where, when and how the trader usually trades", () => {
    const closed = [
      ...Array.from({ length: 6 }, () => trade(9, 20, { holdMs: 2 * HOUR })),
      ...Array.from({ length: 5 }, () => trade(18, -10, { side: "short", holdMs: 5 * HOUR, symbol: "GBP/USD" })),
    ];
    const profile = buildStyleProfile(closed, []);
    expect(profile.closedTrades).toBe(11);
    expect(profile.topSymbols[0]).toMatchObject({ key: "EUR/USD", trades: 6, winRate: 1 });
    expect(profile.bestSession).toBe("London");
    expect(profile).toMatchObject({ medianHoldHoursWinners: 2, medianHoldHoursLosers: 5, medianRealizedR: 1.5, sizing: "steady" });
    expect(profile.longShare).toBeCloseTo(0.55, 2);
  });

  it("says when there are not enough trades to judge sizing", () => {
    expect(buildStyleProfile([trade(9, 5)], []).sizing).toBe("not enough trades");
  });
});
