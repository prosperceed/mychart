import { describe, expect, it } from "vitest";
import { nudgeFromKey, nudgePoints } from "./nudge";

describe("nudge", () => {
  it("moves one candle sideways or one pixel up and down, ten with Shift", () => {
    expect(nudgeFromKey("ArrowRight", false)).toEqual({ bars: 1, pixels: 0 });
    expect(nudgeFromKey("ArrowUp", true)).toEqual({ bars: 0, pixels: -10 });
    expect(nudgeFromKey("Enter", false)).toBeNull();
  });

  it("only changes the axis that moved, so levels stay exact", () => {
    const points = [{ time: 1_000, price: 100 }, { time: 2_000, price: 110 }];
    const moved = [{ timestamp: 1_600, value: 100.0001 }, { timestamp: 2_600, value: 109.9999 }];
    expect(nudgePoints(points, moved, { bars: 1, pixels: 0 })).toEqual([{ time: 1_600, price: 100 }, { time: 2_600, price: 110 }]);
    expect(nudgePoints(points, moved, { bars: 0, pixels: -1 })).toEqual([{ time: 1_000, price: 100.0001 }, { time: 2_000, price: 109.9999 }]);
  });
});
