import { describe, expect, it } from "vitest";
import { clampOffset, fromFraction, parseFraction, toFraction } from "./floating-position";

const free = { width: 400, height: 200 };

describe("floating position", () => {
  it("keeps the card inside the chart with a small margin", () => {
    expect(clampOffset(-50, 900, free)).toEqual({ left: 8, top: 208 });
  });

  it("stores the spot as a share of the free space so it survives resizing", () => {
    const fraction = toFraction(208, 108, free);
    expect(fraction).toEqual({ x: 0.5, y: 0.5 });
    expect(fromFraction(fraction, { width: 800, height: 100 })).toEqual({ left: 408, top: 58 });
  });

  it("reads saved positions safely", () => {
    expect(parseFraction('{"x":0.2,"y":1.4}')).toEqual({ x: 0.2, y: 1 });
    expect(parseFraction("not json")).toBeNull();
    expect(parseFraction('{"x":"a"}')).toBeNull();
    expect(parseFraction(null)).toBeNull();
  });
});
