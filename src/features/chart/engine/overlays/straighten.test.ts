import { describe, expect, it } from "vitest";
import { straighten } from "./straighten";

const points = [
  { time: 1_000, price: 100 },
  { time: 5_000, price: 112 },
];

describe("straighten", () => {
  it("levels a gently sloped line at the starting price", () => {
    expect(straighten(points, [{ x: 0, y: 100 }, { x: 200, y: 60 }])).toEqual([
      { time: 1_000, price: 100 },
      { time: 5_000, price: 100 },
    ]);
  });

  it("stands a steep line upright at the starting time", () => {
    expect(straighten(points, [{ x: 0, y: 200 }, { x: 30, y: 20 }])).toEqual([
      { time: 1_000, price: 100 },
      { time: 1_000, price: 112 },
    ]);
  });

  it("leaves incomplete lines alone", () => {
    expect(straighten(points.slice(0, 1), [{ x: 0, y: 0 }])).toEqual(points.slice(0, 1));
  });
});
