import { describe, expect, it } from "vitest";
import { isMarketOpen } from "./market-hours";

const at = (iso: string) => Date.parse(iso);
const eurusd = { source: "twelvedata", symbol: "EUR/USD", assetClass: "forex" } as const;
const aapl = { source: "twelvedata", symbol: "AAPL", assetClass: "stocks", exchange: "NASDAQ" } as const;
const dax = { source: "twelvedata", symbol: "GDAXI", assetClass: "indices", exchange: "XETR" } as const;

describe("isMarketOpen", () => {
  it("keeps crypto open all the time", () => {
    expect(isMarketOpen({ source: "gateio", symbol: "BTC/USDT" }, at("2026-03-07T12:00:00Z"))).toBe(true);
  });

  it("closes forex from Friday 17:00 to Sunday 17:00 in New York", () => {
    expect(isMarketOpen(eurusd, at("2026-03-06T21:00:00Z"))).toBe(true);
    expect(isMarketOpen(eurusd, at("2026-03-06T22:30:00Z"))).toBe(false);
    expect(isMarketOpen(eurusd, at("2026-03-07T12:00:00Z"))).toBe(false);
    expect(isMarketOpen(eurusd, at("2026-03-08T20:00:00Z"))).toBe(false);
    expect(isMarketOpen(eurusd, at("2026-03-08T22:30:00Z"))).toBe(true);
    expect(isMarketOpen({ source: "oanda", symbol: "SPX500/USD" }, at("2026-03-07T12:00:00Z"))).toBe(false);
  });

  it("follows each exchange's regular session in its own time zone", () => {
    expect(isMarketOpen(aapl, at("2026-03-04T15:00:00Z"))).toBe(true);
    expect(isMarketOpen(aapl, at("2026-03-04T13:00:00Z"))).toBe(false);
    expect(isMarketOpen(aapl, at("2026-03-04T21:10:00Z"))).toBe(true);
    expect(isMarketOpen(aapl, at("2026-03-04T21:30:00Z"))).toBe(false);
    expect(isMarketOpen(aapl, at("2026-03-07T15:00:00Z"))).toBe(false);
    expect(isMarketOpen(dax, at("2026-03-04T09:00:00Z"))).toBe(true);
    expect(isMarketOpen(dax, at("2026-03-04T18:00:00Z"))).toBe(false);
  });

  it("polls as usual when it cannot tell what market an item is in", () => {
    expect(isMarketOpen({ source: "twelvedata", symbol: "AAPL" }, at("2026-03-07T15:00:00Z"))).toBe(true);
  });
});
