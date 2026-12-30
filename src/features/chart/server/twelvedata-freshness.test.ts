import { describe, expect, it } from "vitest";
import { latestFreshness, latestWindow } from "./twelvedata-freshness";

describe("Twelve Data freshness", () => {
  it("refreshes short timeframes more often than long ones", () => {
    expect(latestFreshness("1min").freshMs).toBe(60_000);
    expect(latestFreshness("4h").freshMs).toBe(300_000);
    expect(latestFreshness("1day").freshMs).toBe(900_000);
  });

  it("puts first loads and small refreshes in the same shared window", () => {
    expect(latestWindow(500)).toBe(1000);
    expect(latestWindow(2)).toBe(1000);
    expect(latestWindow(1503)).toBe(5000);
  });
});
