import { describe, expect, it } from "vitest";
import { boxTextAnchor, extendLine, lineTextAnchor, splitAroundText } from "./geometry";

const box = { width: 100, height: 100 };

describe("extendLine", () => {
  it("leaves the segment alone without extension", () => {
    expect(extendLine({ x: 20, y: 20 }, { x: 40, y: 40 }, box, false, false)).toEqual([
      { x: 20, y: 20 },
      { x: 40, y: 40 },
    ]);
  });

  it("extends past the second point to the pane edge", () => {
    const [, end] = extendLine({ x: 20, y: 20 }, { x: 40, y: 40 }, box, false, true);
    expect(end.x).toBeCloseTo(100);
    expect(end.y).toBeCloseTo(100);
  });

  it("extends both ways for an extended line", () => {
    const [start, end] = extendLine({ x: 20, y: 50 }, { x: 40, y: 50 }, box, true, true);
    expect(start).toEqual({ x: 0, y: 50 });
    expect(end).toEqual({ x: 100, y: 50 });
  });

  it("extends a vertical segment to the top and bottom", () => {
    const [start, end] = extendLine({ x: 30, y: 40 }, { x: 30, y: 60 }, box, true, true);
    expect(start.y).toBeCloseTo(0);
    expect(end.y).toBeCloseTo(100);
  });
});

describe("lineTextAnchor", () => {
  it("puts centred top text above the middle of a flat line", () => {
    const anchor = lineTextAnchor({ x: 0, y: 50 }, { x: 100, y: 50 }, "center", "top");
    expect(anchor).toMatchObject({ x: 50, y: 42, align: "center", baseline: "bottom", angle: 0 });
  });

  it("anchors left text at the leftmost point whichever way it was drawn", () => {
    const anchor = lineTextAnchor({ x: 100, y: 50 }, { x: 0, y: 50 }, "left", "middle");
    expect(anchor.x).toBe(14);
  });
});

describe("boxTextAnchor", () => {
  it("places text inside the box corners", () => {
    expect(boxTextAnchor({ x: 10, y: 10 }, { x: 90, y: 60 }, "right", "bottom")).toMatchObject({
      x: 82,
      y: 52,
      align: "right",
      baseline: "bottom",
    });
  });
});

describe("splitAroundText", () => {
  it("leaves a gap in the line where middle text sits", () => {
    const anchor = lineTextAnchor({ x: 0, y: 50 }, { x: 100, y: 50 }, "center", "middle");
    const segments = splitAroundText({ x: 0, y: 50 }, { x: 100, y: 50 }, anchor, 20);
    expect(segments).toEqual([
      [{ x: 0, y: 50 }, { x: 34, y: 50 }],
      [{ x: 66, y: 50 }, { x: 100, y: 50 }],
    ]);
  });

  it("keeps the inset for right-aligned text", () => {
    const anchor = lineTextAnchor({ x: 0, y: 50 }, { x: 100, y: 50 }, "right", "top");
    expect(anchor.x).toBe(86);
  });
});
