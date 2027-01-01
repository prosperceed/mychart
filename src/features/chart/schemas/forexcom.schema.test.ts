import { describe, expect, it, vi } from "vitest";
import { forexComBarsSchema, forexComSessionSchema } from "./forexcom.schema";

vi.mock("server-only", () => ({}));
const { toSymbol } = await import("../server/forexcom/forexcom-markets");

describe("FOREX.com responses", () => {
  it("reads price bars with WCF dates, including the forming bar", () => {
    const parsed = forexComBarsSchema.parse({
      PriceBars: [{ BarDate: "/Date(1400770798000)/", Open: 1.1, High: 1.2, Low: 1.0, Close: 1.15 }],
      PartialPriceBar: { BarDate: "/Date(1400771698000+0000)/", Open: 1.15, High: 1.16, Low: 1.14, Close: 1.155 },
    });
    expect(parsed.PriceBars[0].BarDate).toBe(1400770798000);
    expect(parsed.PartialPriceBar?.BarDate).toBe(1400771698000);
  });

  it("accepts a session token and flags problems on sign-in", () => {
    expect(forexComSessionSchema.parse({ Session: "5998CBE8-3594-4232-A57E-09EC3A4E7AA8", PasswordChangeRequired: false }).Session).toHaveLength(36);
    expect(forexComSessionSchema.parse({ Session: null, Is2FAEnabled: true }).Is2FAEnabled).toBe(true);
  });

  it("turns market names into safe app symbols", () => {
    expect(toSymbol("EUR/USD")).toBe("EUR/USD");
    expect(toSymbol("UK 100 (per 1.0)")).toBe("UK-100-per-1.0");
    expect(toSymbol("  US Crude Oil  ")).toBe("US-Crude-Oil");
  });
});
