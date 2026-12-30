import { describe, expect, it } from "vitest";
import { oversizingAfterLoss, revengeTrading } from "./after-loss";
import { holdingLosers, movedStops, overtrading } from "./behaviour";
import { detectPatterns } from "./detect";
import { weakSegments } from "./segments";
import type { ClosedTrade } from "./types";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
let counter = 0;

function trade(openedAt: number, pnl: number, overrides: Partial<ClosedTrade> = {}): ClosedTrade {
  counter += 1;
  return {
    id: `t${counter}`,
    symbol: "BTC/USDT",
    side: "long",
    openedAt,
    closedAt: openedAt + HOUR,
    pnl,
    r: null,
    holdMs: HOUR,
    notional: 1000,
    setup: "",
    stopWidened: false,
    hasStopHistory: false,
    ...overrides,
  };
}

describe("oversizingAfterLoss", () => {
  it("flags trades after a loss that are far bigger than usual", () => {
    const trades = Array.from({ length: 6 }, (_, index) => [
      trade(index * DAY, -10),
      trade(index * DAY + 2 * HOUR, 5, { notional: index < 3 ? 2000 : 1000 }),
    ]).flat();
    const finding = oversizingAfterLoss(trades);
    expect(finding.status).toBe("found");
    expect(finding.evidence).toHaveLength(3);
    expect(finding.sampleSize).toBe(6);
  });

  it("says when there are too few trades after a loss", () => {
    expect(oversizingAfterLoss([trade(0, -1), trade(2 * HOUR, 1)]).status).toBe("insufficient");
  });
});

describe("revengeTrading", () => {
  it("counts trades opened soon after closing a loss", () => {
    const trades = [0, 1, 2].flatMap((day) => [trade(day * DAY, -5), trade(day * DAY + HOUR + 10 * MIN, -3)]);
    const finding = revengeTrading(trades);
    expect(finding.status).toBe("found");
    expect(finding.evidence).toHaveLength(3);
  });
});

describe("overtrading", () => {
  it("flags days with far more trades than usual", () => {
    const quiet = [0, 1, 2, 3, 4].map((day) => trade(day * DAY + 9 * HOUR, 1));
    const busy = [5, 6].flatMap((day) => Array.from({ length: 6 }, (_, index) => trade(day * DAY + (9 + index) * HOUR, -1)));
    const finding = overtrading([...quiet, ...busy], "Etc/UTC");
    expect(finding.status).toBe("found");
    expect(finding.facts.busyDays).toBe(2);
    expect(finding.evidence).toHaveLength(12);
  });
});

describe("holdingLosers", () => {
  it("compares median hold times of losers and winners", () => {
    const winners = Array.from({ length: 5 }, (_, index) => trade(index * DAY, 10, { holdMs: HOUR }));
    const losers = Array.from({ length: 5 }, (_, index) => trade(index * DAY + HOUR, -10, { holdMs: 3 * HOUR }));
    const finding = holdingLosers([...winners, ...losers]);
    expect(finding.status).toBe("found");
    expect(finding.facts).toMatchObject({ medianWinnerHoldHours: 1, medianLoserHoldHours: 3 });
    expect(holdingLosers(winners).status).toBe("insufficient");
  });
});

describe("movedStops", () => {
  it("only judges trades that have a recorded stop change", () => {
    expect(movedStops([trade(0, 1)]).status).toBe("insufficient");
    const finding = movedStops([trade(0, -1, { hasStopHistory: true, stopWidened: true }), trade(DAY, 1, { hasStopHistory: true })]);
    expect(finding).toMatchObject({ status: "found", sampleSize: 2, evidence: [expect.any(String)] });
  });
});

describe("weakSegments", () => {
  it("names symbols that lose more often than the trader's average", () => {
    const strong = Array.from({ length: 6 }, (_, index) => trade(index * DAY, 10, { symbol: "ETH/USDT" }));
    const weak = Array.from({ length: 5 }, (_, index) => trade(index * DAY + HOUR, index === 0 ? 2 : -4, { symbol: "SOL/USDT" }));
    const finding = weakSegments([...strong, ...weak], "weak_symbols", "Etc/UTC");
    expect(finding.status).toBe("found");
    expect(finding.facts.weak1).toBe("SOL/USDT");
    expect(finding.evidence).toHaveLength(5);
  });
});

describe("detectPatterns", () => {
  it("returns one result per pattern and never invents findings from no data", () => {
    const findings = detectPatterns([], "Etc/UTC");
    expect(findings).toHaveLength(7);
    expect(findings.every((finding) => finding.status === "insufficient")).toBe(true);
  });
});
