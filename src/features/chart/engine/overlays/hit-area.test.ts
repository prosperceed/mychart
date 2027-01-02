import { describe, expect, it } from "vitest";
import { distanceToSegment, nearPolyline, withHitArea } from "./hit-area";

describe("hit areas", () => {
  it("measures the distance from a point to a segment", () => {
    expect(distanceToSegment({ x: 5, y: 3 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(3);
    expect(distanceToSegment({ x: 14, y: 0 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(4);
    expect(distanceToSegment({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 0, y: 0 })).toBe(5);
  });

  it("treats a point a few pixels off a thin line as on it", () => {
    const line = [{ x: 0, y: 0 }, { x: 100, y: 100 }];
    expect(nearPolyline({ x: 50, y: 56 }, line, 8)).toBe(true);
    expect(nearPolyline({ x: 50, y: 70 }, line, 8)).toBe(false);
  });

  it("adds an invisible grab zone for each line in a drawing", () => {
    const template = withHitArea({
      name: "test",
      createPointFigures: () => [
        { type: "line", attrs: { coordinates: [{ x: 0, y: 0 }, { x: 10, y: 0 }] } },
        { type: "line", attrs: [{ coordinates: [{ x: 0, y: 5 }, { x: 10, y: 5 }] }, { coordinates: [{ x: 0, y: 9 }, { x: 10, y: 9 }] }] },
        { type: "line", ignoreEvent: true, attrs: { coordinates: [{ x: 0, y: 20 }, { x: 10, y: 20 }] } },
        { type: "polygon", attrs: { coordinates: [] } },
      ],
    });
    const figures = template.createPointFigures?.({} as never) as Array<{ type: string }>;
    expect(figures.filter((figure) => figure.type === "mcHitLine")).toHaveLength(3);
  });
});
