import { describe, expect, it } from "vitest";
import { ema, rma, rollingExtreme, rollingStdev, sma } from "./math";

describe("sma", () => {
  it("averages a sliding window and leaves the warm-up empty", () => {
    expect(sma([1, 2, 3, 4, 5], 3)).toEqual([null, null, 2, 3, 4]);
  });

  it("skips leading nulls before starting the window", () => {
    expect(sma([null, null, 2, 4, 6], 2)).toEqual([null, null, null, 3, 5]);
  });

  it("returns all nulls when the series is shorter than the period", () => {
    expect(sma([1, 2], 3)).toEqual([null, null]);
  });
});

describe("ema", () => {
  it("seeds with the simple average then applies 2/(n+1)", () => {
    const result = ema([2, 4, 6, 8], 3);
    expect(result.slice(0, 2)).toEqual([null, null]);
    expect(result[2]).toBe(4);
    expect(result[3]).toBe(0.5 * 8 + 0.5 * 4);
  });
});

describe("rma", () => {
  it("uses Wilder smoothing with alpha 1/n", () => {
    const result = rma([3, 3, 3, 9], 3);
    expect(result[2]).toBe(3);
    expect(result[3]).toBeCloseTo((1 / 3) * 9 + (2 / 3) * 3, 10);
  });
});

describe("rollingStdev", () => {
  it("computes the population standard deviation", () => {
    const result = rollingStdev([2, 4, 4, 4, 5, 5, 7, 9], 8);
    expect(result[7]).toBe(2);
  });
});

describe("rollingExtreme", () => {
  it("finds rolling highs and lows", () => {
    expect(rollingExtreme([1, 5, 3, 2], 2, Math.max)).toEqual([null, 5, 5, 3]);
    expect(rollingExtreme([1, 5, 3, 2], 2, Math.min)).toEqual([null, 1, 3, 2]);
  });
});
