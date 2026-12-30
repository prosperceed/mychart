import { describe, expect, it } from "vitest";
import { CreditBudget } from "./credit-budget";

describe("CreditBudget", () => {
  it("keeps headroom for the chart and refills after a minute", () => {
    let now = 0;
    const budget = new CreditBudget(8, 800, () => now);
    for (let index = 0; index < 5; index += 1) budget.spend(1, "background", "Twelve Data");
    expect(budget.canSpend(1, "background")).toBe(false);
    expect(() => budget.spend(1, "background", "Twelve Data")).toThrow(/per-minute/);
    budget.spend(3, "chart", "Twelve Data");
    expect(budget.canSpend(1, "chart")).toBe(false);
    now = 60_000;
    expect(budget.remaining().minute).toBe(8);
  });

  it("stops at the daily limit and resets at UTC midnight", () => {
    let now = 0;
    const budget = new CreditBudget(1000, 10, () => now);
    budget.spend(10, "chart", "Twelve Data");
    expect(() => budget.spend(1, "chart", "Twelve Data")).toThrow(/daily allowance/);
    now = 86_400_000;
    expect(budget.remaining().day).toBe(10);
  });
});
