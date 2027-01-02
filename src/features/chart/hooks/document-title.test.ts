import { describe, expect, it } from "vitest";
import { chartTitle } from "./document-title";

describe("chartTitle", () => {
  it("shows the pair and its live price at the symbol's precision", () => {
    expect(chartTitle("EUR/USD", 1.0845, 5)).toBe("EUR/USD 1.08450 · Mychart");
    expect(chartTitle("BTC/USDT", 48990.2, 1)).toBe("BTC/USDT 48,990.2 · Mychart");
  });

  it("shows just the pair while the price loads", () => {
    expect(chartTitle("USD/JPY", null, 3)).toBe("USD/JPY · Mychart");
  });
});
