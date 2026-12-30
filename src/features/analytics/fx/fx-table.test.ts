import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import { createFxTable, rateOn } from "./fx-table";

const day = (iso: string) => Date.parse(`${iso}T12:00:00Z`);

const rates = {
  EUR: [
    ["2026-12-01", 0.9],
    ["2026-12-04", 0.95],
  ] as Array<[string, number]>,
  GBP: [["2026-12-01", 0.8]] as Array<[string, number]>,
};

describe("rateOn", () => {
  it("uses the latest published rate on or before the day", () => {
    expect(rateOn(rates.EUR, "2026-12-03")).toBe(0.9);
    expect(rateOn(rates.EUR, "2026-12-04")).toBe(0.95);
    expect(rateOn(rates.EUR, "2026-11-30")).toBeNull();
  });
});

describe("createFxTable", () => {
  const table = createFxTable(rates, false);

  it("leaves amounts in the same currency untouched", () => {
    expect(table.convert(new Decimal(10), "USDT", "USDT", day("2026-12-02"))?.toString()).toBe("10");
  });

  it("converts through US dollars", () => {
    expect(table.convert(new Decimal(90), "EUR", "USD", day("2026-12-02"))?.toString()).toBe("100");
    expect(table.convert(new Decimal(90), "EUR", "GBP", day("2026-12-02"))?.toString()).toBe("80");
  });

  it("returns null instead of guessing when a rate is missing", () => {
    expect(table.convert(new Decimal(1), "USDT", "USD", day("2026-12-02"))).toBeNull();
    expect(table.convert(new Decimal(1), "EUR", "USD", day("2026-11-01"))).toBeNull();
  });

  it("treats stablecoins as dollars only when the account says so", () => {
    const pegged = createFxTable(rates, true);
    expect(pegged.convert(new Decimal(5), "USDT", "USD", day("2026-12-02"))?.toString()).toBe("5");
    expect(pegged.convert(new Decimal(100), "USDC", "EUR", day("2026-12-02"))?.toString()).toBe("90");
  });
});
