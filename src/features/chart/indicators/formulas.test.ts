import { describe, expect, it } from "vitest";
import type { Candle } from "../types/market";
import {
  averageTrueRange,
  bollingerBands,
  exponentialAverage,
  heikinAshi,
  macd,
  movingAverage,
  relativeStrength,
  sessionVwap,
  stochastic,
  volumeAverage,
} from "./formulas";

const DAY = 86_400_000;

function bar(partial: Partial<Candle>, index = 0): Candle {
  const close = partial.close ?? 0;
  return {
    time: index * 60_000,
    open: close,
    high: close,
    low: close,
    close,
    volume: 1,
    ...partial,
  };
}

const fromCloses = (values: number[]) => values.map((close, i) => bar({ close }, i));

describe("moving averages", () => {
  it("MA averages closes", () => {
    expect(movingAverage(fromCloses([1, 2, 3, 4]), 2)).toEqual([null, 1.5, 2.5, 3.5]);
  });

  it("EMA lags a linear series by (n-1)/2", () => {
    const result = exponentialAverage(fromCloses([1, 2, 3, 4, 5, 6]), 3);
    expect(result[5]).toBeCloseTo(5, 10);
  });
});

describe("bollingerBands", () => {
  it("places bands mult standard deviations from the basis", () => {
    const bands = bollingerBands(fromCloses([2, 4, 4, 4, 5, 5, 7, 9]), 8, 2);
    expect(bands.basis[7]).toBe(5);
    expect(bands.upper[7]).toBe(9);
    expect(bands.lower[7]).toBe(1);
    expect(bands.upper[6]).toBeNull();
  });
});

describe("relativeStrength", () => {
  it("uses Wilder averages of gains and losses", () => {
    const rsi = relativeStrength(fromCloses([10, 11, 10, 12]), 2);
    expect(rsi[1]).toBeNull();
    expect(rsi[2]).toBe(50);
    expect(rsi[3]).toBeCloseTo(100 - 100 / 6, 10);
  });

  it("returns 100 when there are no losses", () => {
    expect(relativeStrength(fromCloses([1, 2, 3, 4]), 2)[3]).toBe(100);
  });
});

describe("macd", () => {
  it("returns fast minus slow, its signal and the histogram", () => {
    const result = macd(fromCloses([1, 2, 3, 4, 5, 6, 7, 8]), 2, 3, 2);
    expect(result.line[1]).toBeNull();
    expect(result.line[2]).toBeCloseTo(0.5, 10);
    expect(result.signal[3]).toBeCloseTo(0.5, 10);
    expect(result.histogram[3]).toBeCloseTo(0, 10);
  });
});

describe("stochastic", () => {
  it("measures the close within the high-low range", () => {
    const bars = [
      bar({ high: 10, low: 8, close: 9 }, 0),
      bar({ high: 12, low: 9, close: 12 }, 1),
      bar({ high: 11, low: 7, close: 7 }, 2),
    ];
    const result = stochastic(bars, 2, 1, 2);
    expect(result.k).toEqual([null, 100, 0]);
    expect(result.d[2]).toBe(50);
  });
});

describe("averageTrueRange", () => {
  it("smooths the true range with Wilder averaging", () => {
    const bars = [
      bar({ high: 10, low: 8, close: 9 }, 0),
      bar({ high: 12, low: 9, close: 11 }, 1),
      bar({ high: 11, low: 7, close: 8 }, 2),
    ];
    const atr = averageTrueRange(bars, 2);
    expect(atr[1]).toBe(2.5);
    expect(atr[2]).toBe(3.25);
  });
});

describe("sessionVwap", () => {
  it("weights typical price by volume and resets each UTC day", () => {
    const bars = [
      { ...bar({ high: 10, low: 10, close: 10, volume: 1 }), time: 0 },
      { ...bar({ high: 20, low: 20, close: 20, volume: 3 }), time: 60_000 },
      { ...bar({ high: 30, low: 30, close: 30, volume: 5 }), time: DAY },
    ];
    expect(sessionVwap(bars)).toEqual([10, 17.5, 30]);
  });
});

describe("volumeAverage", () => {
  it("averages volume", () => {
    const bars = [1, 3, 5].map((volume, i) => bar({ volume }, i));
    expect(volumeAverage(bars, 2)).toEqual([null, 2, 4]);
  });
});

describe("heikinAshi", () => {
  it("derives smoothed candles from the previous HA candle", () => {
    const result = heikinAshi([
      bar({ open: 10, high: 12, low: 9, close: 11 }, 0),
      bar({ open: 11, high: 13, low: 10, close: 12 }, 1),
    ]);
    expect(result[0]).toMatchObject({ open: 10.5, close: 10.5, high: 12, low: 9 });
    expect(result[1]).toMatchObject({ open: 10.5, close: 11.5, high: 13, low: 10 });
  });
});
