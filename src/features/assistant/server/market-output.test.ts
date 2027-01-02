import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { containsTradeInstruction, splitSources } = await import("./market-output");
const { cleanAnswer } = await import("@/lib/ai/groq-search");

describe("market answer checks", () => {
  it("catches answers that turn into trade instructions", () => {
    for (const text of ["You should buy EUR/USD before the data.", "Sell now while it is high.", "Entry at 1.0850 with a stop-loss at 1.0800.", "Our price target is higher.", "Gold will definitely rise.", "EUR/USD could fall 60-90 pips on a strong print."]) {
      expect(containsTradeInstruction(text)).toBe(true);
    }
  });

  it("lets context and conditional scenarios through", () => {
    const text = "If CPI comes in above forecast, the dollar has often strengthened as traders price in higher rates, though the move has faded within hours in some releases. After the March 2024 release the pair fell 80 pips, Reuters reported.";
    expect(containsTradeInstruction(text)).toBe(false);
  });

  it("moves the sources section into a clean, safe list", () => {
    const { body, sources } = splitSources(
      "## In brief\nCalm week.\n\n## Sources\n- [BLS CPI release](https://www.bls.gov/cpi/) (10 Dec)\n- [Bad](javascript:alert(1))",
      [{ title: "Reuters", url: "https://www.reuters.com/markets/" }, { title: "Dup", url: "https://www.bls.gov/cpi/" }],
    );
    expect(body).toBe("## In brief\nCalm week.");
    expect(sources.map((source) => source.title)).toEqual(["BLS CPI release (10 Dec)", "Reuters"]);
  });

  it("drops search snippets before the first heading and citation marks", () => {
    expect(cleanAnswer("...snippets...\n## In brief\nRates held【2†L6-L10】 steady.")).toBe("## In brief\nRates held steady.");
  });

  it("unwraps headings the model put in bold", () => {
    expect(cleanAnswer("## In brief**\nQuiet.\n\n**## What's scheduled**\n- CPI")).toBe("## In brief\nQuiet.\n\n## What's scheduled\n- CPI");
  });
});
