import { describe, expect, it } from "vitest";
import { arcThrough, ellipsePoints, quadraticCurve, rotatedRectangle } from "./shape-geometry";

const near = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  expect(a.x).toBeCloseTo(b.x, 6);
  expect(a.y).toBeCloseTo(b.y, 6);
};

describe("ellipsePoints", () => {
  it("stays inside the bounding box and touches its sides", () => {
    const points = ellipsePoints({ x: 0, y: 0 }, { x: 100, y: 40 });
    near(points[0], { x: 100, y: 20 });
    expect(Math.min(...points.map((p) => p.x))).toBeCloseTo(0, 6);
    expect(Math.max(...points.map((p) => p.y))).toBeCloseTo(40, 6);
  });
});

describe("rotatedRectangle", () => {
  it("uses the third point as the depth perpendicular to the first side", () => {
    const corners = rotatedRectangle({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 4 });
    near(corners[2], { x: 10, y: 4 });
    near(corners[3], { x: 0, y: 4 });
  });
});

describe("quadraticCurve", () => {
  it("starts and ends on the end points and bends toward the control", () => {
    const points = quadraticCurve({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 100 });
    near(points[0], { x: 0, y: 0 });
    near(points.at(-1)!, { x: 100, y: 0 });
    near(points[32], { x: 50, y: 50 });
  });
});

describe("arcThrough", () => {
  it("draws a circular arc that passes through the middle point", () => {
    const points = arcThrough({ x: -10, y: 0 }, { x: 10, y: 0 }, { x: 0, y: -10 });
    near(points[0], { x: -10, y: 0 });
    near(points.at(-1)!, { x: 10, y: 0 });
    expect(points.some((p) => Math.abs(p.x) < 0.6 && Math.abs(p.y + 10) < 0.1)).toBe(true);
    expect(points.every((p) => p.y <= 1e-6)).toBe(true);
  });

  it("falls back to a straight segment for collinear points", () => {
    expect(arcThrough({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 0 })).toHaveLength(2);
  });
});
