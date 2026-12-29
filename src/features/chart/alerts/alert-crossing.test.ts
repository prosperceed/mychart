import { describe, expect, it } from "vitest";
import { crossed } from "./alert-crossing";

describe("crossed", () => {
  it("fires crossing up only when price moves through the level from below", () => {
    expect(crossed("crossing_up", 100, 99, 100)).toBe(true);
    expect(crossed("crossing_up", 100, 99, 101)).toBe(true);
    expect(crossed("crossing_up", 100, 101, 99)).toBe(false);
    expect(crossed("crossing_up", 100, 100, 101)).toBe(false);
  });

  it("fires crossing down only when price moves through the level from above", () => {
    expect(crossed("crossing_down", 100, 101, 100)).toBe(true);
    expect(crossed("crossing_down", 100, 99, 101)).toBe(false);
  });

  it("fires crossing in either direction", () => {
    expect(crossed("crossing", 100, 98, 102)).toBe(true);
    expect(crossed("crossing", 100, 102, 98)).toBe(true);
    expect(crossed("crossing", 100, 101, 102)).toBe(false);
  });
});
