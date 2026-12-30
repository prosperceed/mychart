import { describe, expect, it } from "vitest";
import type { Candle } from "../types/market";
import { aggregateCandles, bucketOf, LiveResampler } from "./resample";
import { resolveTimeframe } from "./timeframes";

const MIN = 60_000;
const candle = (time: number, open: number, high: number, low: number, close: number, volume = 1): Candle => ({
  time,
  open,
  high,
  low,
  close,
  volume,
});

describe("resolveTimeframe", () => {
  it("uses native intervals when the source has them", () => {
    expect(resolveTimeframe("gateio", "4h")).toMatchObject({ native: "4h", interval: "4h", factor: 1, mode: null });
    expect(resolveTimeframe("twelvedata", "45m")).toMatchObject({ native: "45m", factor: 1 });
  });

  it("builds missing timeframes from the largest native one that divides them", () => {
    expect(resolveTimeframe("gateio", "45m")).toMatchObject({ native: "15m", factor: 3 });
    expect(resolveTimeframe("gateio", "6h")).toMatchObject({ native: "1h", factor: 6 });
    expect(resolveTimeframe("twelvedata", "6h")).toMatchObject({ native: "2h", factor: 3 });
  });

  it("groups Twelve Data months by calendar month", () => {
    expect(resolveTimeframe("twelvedata", "3M").mode).toEqual({ kind: "month" });
  });
});

describe("aggregateCandles", () => {
  const mode = { kind: "fixed", baseMs: MIN, bucketMs: 3 * MIN } as const;

  it("combines open, high, low, close and volume per bucket", () => {
    const result = aggregateCandles(
      [candle(0, 10, 12, 9, 11), candle(MIN, 11, 15, 10, 14), candle(2 * MIN, 14, 14, 8, 9, 3)],
      mode,
      3,
    );
    expect(result).toEqual([candle(0, 10, 15, 8, 9, 5)]);
  });

  it("drops a first bucket that starts partway through", () => {
    const result = aggregateCandles(
      [candle(2 * MIN, 1, 1, 1, 1), candle(3 * MIN, 2, 2, 2, 2), candle(4 * MIN, 3, 3, 3, 3)],
      mode,
      3,
    );
    expect(result.map((item) => item.time)).toEqual([3 * MIN]);
  });

  it("groups calendar months into quarters", () => {
    const jan = Date.UTC(2026, 0, 1);
    const apr = Date.UTC(2026, 3, 1);
    expect(bucketOf(Date.UTC(2026, 2, 1), { kind: "month" }, 3)).toBe(jan);
    expect(bucketOf(Date.UTC(2026, 4, 1), { kind: "month" }, 3)).toBe(apr);
  });

  it("keeps the phase of evenly spaced base candles", () => {
    const base = 30 * 86_400_000;
    const phase = 7 * 86_400_000;
    expect(bucketOf(phase + 4 * base, { kind: "fixed", baseMs: base, bucketMs: 3 * base }, 3)).toBe(phase + 3 * base);
  });
});

describe("LiveResampler", () => {
  const mode = { kind: "fixed", baseMs: MIN, bucketMs: 3 * MIN } as const;

  it("extends the seeded bucket and adds volume across base candles", () => {
    const live = new LiveResampler(mode, 3, candle(0, 10, 12, 9, 11, 5));
    expect(live.push(candle(MIN, 11, 13, 10, 12, 2))).toEqual(candle(0, 10, 13, 9, 12, 5));
    expect(live.push(candle(MIN, 11, 14, 10, 13, 4))).toEqual(candle(0, 10, 14, 9, 13, 7));
    expect(live.push(candle(2 * MIN, 13, 13, 7, 8, 1))).toEqual(candle(0, 10, 14, 7, 8, 8));
  });

  it("starts a new bucket when time moves past it", () => {
    const live = new LiveResampler(mode, 3, candle(0, 10, 12, 9, 11, 5));
    expect(live.push(candle(3 * MIN, 8, 9, 7, 8, 2))).toEqual(candle(3 * MIN, 8, 9, 7, 8, 2));
  });
});
