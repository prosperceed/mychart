import { describe, expect, it } from "vitest";
import { appearanceSchema } from "../schemas/workspace.schema";
import { DEFAULT_APPEARANCE } from "../types/appearance";
import { buildStyles } from "./klinechart-styles";
import { readableOn } from "./klinechart-theme";

const build = (lastPriceColor: string | null) =>
  buildStyles({
    theme: "dark",
    chartType: "candle",
    font: "Inter",
    appearance: {
      ...DEFAULT_APPEARANCE,
      symbol: { ...DEFAULT_APPEARANCE.symbol, body: { visible: true, up: "#ffffff", down: "#000000" } },
      scales: { ...DEFAULT_APPEARANCE.scales, lastPriceColor },
    },
  });

describe("last price colour", () => {
  it("follows the candle colours by default", () => {
    const last = build(null).candle?.priceMark?.last;
    expect([last?.upColor, last?.downColor]).toEqual(["#ffffff", "#000000"]);
  });

  it("uses one colour whichever way price moves, with readable label text", () => {
    const last = build("#5b8def").candle?.priceMark?.last;
    expect([last?.upColor, last?.downColor, last?.noChangeColor]).toEqual(["#5b8def", "#5b8def", "#5b8def"]);
    expect(last?.text?.color).toBe("#ffffff");
    expect(build("#ffeb3b").candle?.priceMark?.last?.text?.color).toBe("#111312");
  });

  it("picks dark text on light colours and light text on dark ones", () => {
    expect(readableOn("#ffffff")).toBe("#111312");
    expect(readableOn("#131722")).toBe("#ffffff");
  });
});

describe("saved settings", () => {
  it("keeps older settings and defaults the last price colour to the candles", () => {
    const { lastPriceColor, ...olderScales } = DEFAULT_APPEARANCE.scales;
    const parsed = appearanceSchema.parse({ ...DEFAULT_APPEARANCE, scales: olderScales });
    expect(lastPriceColor).toBeNull();
    expect(parsed.scales.lastPriceColor).toBeNull();
    expect(parsed.symbol).toEqual(DEFAULT_APPEARANCE.symbol);
  });
});
