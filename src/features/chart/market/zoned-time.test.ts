import { describe, expect, it } from "vitest";
import { zonedToUtc } from "./zoned-time";

describe("zonedToUtc", () => {
  it("reads a date and time in the chart's time zone", () => {
    expect(zonedToUtc("2026-03-04", "09:30", "Etc/UTC")).toBe(Date.parse("2026-03-04T09:30:00Z"));
    expect(zonedToUtc("2026-03-04", "09:30", "Africa/Lagos")).toBe(Date.parse("2026-03-04T08:30:00Z"));
    expect(zonedToUtc("2026-07-01", "09:30", "America/New_York")).toBe(Date.parse("2026-07-01T13:30:00Z"));
    expect(zonedToUtc("2026-01-15", "09:30", "America/New_York")).toBe(Date.parse("2026-01-15T14:30:00Z"));
  });

  it("uses midnight when no time is given and rejects bad input", () => {
    expect(zonedToUtc("2026-03-04", "", "Etc/UTC")).toBe(Date.parse("2026-03-04T00:00:00Z"));
    expect(zonedToUtc("04/03/2026", "09:30", "Etc/UTC")).toBeNull();
  });
});
