import { describe, expect, it } from "vitest";
import { bucketStart, TickCandles } from "./tick-candles";

const at = (iso: string) => Date.parse(iso);

describe("bucketStart", () => {
  it("aligns intraday and daily candles to UTC", () => {
    expect(bucketStart(at("2026-03-04T13:47:12Z"), "15m")).toBe(at("2026-03-04T13:45:00Z"));
    expect(bucketStart(at("2026-03-04T13:47:12Z"), "4h")).toBe(at("2026-03-04T12:00:00Z"));
    expect(bucketStart(at("2026-03-04T13:47:12Z"), "1d")).toBe(at("2026-03-04T00:00:00Z"));
  });

  it("starts weeks on Monday and months on the first", () => {
    expect(bucketStart(at("2026-03-04T13:00:00Z"), "1w")).toBe(at("2026-03-02T00:00:00Z"));
    expect(bucketStart(at("2026-03-04T13:00:00Z"), "1M")).toBe(at("2026-03-01T00:00:00Z"));
    expect(bucketStart(at("2026-05-20T13:00:00Z"), "3M")).toBe(at("2026-04-01T00:00:00Z"));
  });
});

describe("TickCandles", () => {
  it("updates the current candle and opens a new one when time moves on", () => {
    const seed = { time: at("2026-03-04T13:45:00Z"), open: 1.1, high: 1.12, low: 1.09, close: 1.11, volume: 40 };
    const candles = new TickCandles("15m", seed);
    expect(candles.push({ time: at("2026-03-04T13:50:00Z"), price: 1.13 })).toEqual({ ...seed, high: 1.13, close: 1.13 });
    expect(candles.push({ time: at("2026-03-04T14:00:01Z"), price: 1.125 })).toEqual({
      time: at("2026-03-04T14:00:00Z"),
      open: 1.125,
      high: 1.125,
      low: 1.125,
      close: 1.125,
      volume: 0,
    });
  });
});
