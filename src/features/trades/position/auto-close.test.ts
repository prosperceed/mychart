import { describe, expect, it } from "vitest";
import type { Trade } from "../types/trade";
import { closeAtOutcome, planFor } from "./auto-close";

const HOUR = 3_600_000;
const trade = (overrides: Partial<Trade> = {}): Trade => ({
  id: "t",
  accountId: "a",
  symbol: "BTC/USDT",
  side: "long",
  currency: "USDT",
  source: "manual",
  drawingId: "6f1c3c1e-8d7a-4b9e-9a51-0d2f3b8c7a11",
  setup: "",
  tags: [],
  leverage: "1",
  stopLoss: "95",
  takeProfit: "110",
  note: "",
  createdAt: 0,
  updatedAt: 0,
  fills: [{ id: "f", action: "buy", quantity: "0.5", price: "100", fee: "0", feeCurrency: "USDT", executedAt: 10 * HOUR + 600_000 }],
  ...overrides,
});

describe("planFor", () => {
  it("watches open position trades from the candle that holds the entry", () => {
    expect(planFor(trade(), HOUR)).toEqual({ side: "long", entry: 100, target: 110, stop: 95, from: 10 * HOUR });
  });

  it("leaves manual, closed or inconsistent trades alone", () => {
    expect(planFor(trade({ drawingId: undefined }), HOUR)).toBeNull();
    expect(planFor(trade({ stopLoss: undefined }), HOUR)).toBeNull();
    expect(planFor(trade({ stopLoss: "105" }), HOUR)).toBeNull();
    const closed = trade();
    closed.fills.push({ ...closed.fills[0], id: "g", action: "sell", executedAt: 11 * HOUR });
    expect(planFor(closed, HOUR)).toBeNull();
  });
});

describe("closeAtOutcome", () => {
  it("adds an exit for the open size at the level that was hit", () => {
    const closed = closeAtOutcome(trade(), { state: "target", price: 110, time: 12 * HOUR }, 20 * HOUR);
    expect(closed?.fills.at(-1)).toMatchObject({ action: "sell", quantity: "0.5", price: "110", executedAt: 12 * HOUR });
    expect(closed?.updatedAt).toBe(20 * HOUR);
  });

  it("never dates the exit before the entry and ignores open outcomes", () => {
    const closed = closeAtOutcome(trade(), { state: "stop", price: 95, time: 10 * HOUR }, 20 * HOUR);
    expect(closed?.fills.at(-1)).toMatchObject({ price: "95", executedAt: 10 * HOUR + 600_000 });
    expect(closeAtOutcome(trade(), { state: "open", price: 101, time: 12 * HOUR }, 20 * HOUR)).toBeNull();
  });
});
