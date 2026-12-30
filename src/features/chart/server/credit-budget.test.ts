import { describe, expect, it } from "vitest";
import { allowance, CreditBudget } from "./credit-budget";

describe("allowance", () => {
  it("holds back credits from background work so the chart can always refresh", () => {
    expect(allowance("chart", 8, 800)).toEqual({ minute: 8, day: 800 });
    expect(allowance("background", 8, 800)).toEqual({ minute: 5, day: 680 });
  });
});

describe("CreditBudget", () => {
  it("keeps headroom for the chart and refills each minute", async () => {
    let now = 0;
    const budget = new CreditBudget("Twelve Data", 8, 800, () => now);
    for (let index = 0; index < 5; index += 1) await budget.reserve(1, "background");
    expect(budget.canSpend(1, "background")).toBe(false);
    await expect(budget.reserve(1, "background")).rejects.toThrow(/per-minute/);
    await budget.reserve(3, "chart");
    expect(budget.canSpend(1, "chart")).toBe(false);
    now = 60_000;
    expect(budget.remaining().minute).toBe(8);
  });

  it("stops at the daily limit and resets at UTC midnight", async () => {
    let now = 0;
    const budget = new CreditBudget("Twelve Data", 1000, 10, () => now);
    await budget.reserve(10, "chart");
    await expect(budget.reserve(1, "chart")).rejects.toThrow(/daily allowance/);
    now = 86_400_000;
    expect(budget.remaining().day).toBe(10);
  });
});
