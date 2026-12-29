import type { CandleTooltipLegendsCustomCallback, TooltipLegend } from "klinecharts";
import type { ChartAppearance } from "../types/appearance";

export function candleLegend(appearance: ChartAppearance): CandleTooltipLegendsCustomCallback {
  const { statusLine, symbol } = appearance;
  return ({ current }) => {
    const color = current && current.close < current.open ? symbol.body.down : symbol.body.up;
    const value = (text: string) => ({ text, color });
    const legends: TooltipLegend[] = [];
    if (statusLine.ohlc) {
      legends.push(
        { title: "O ", value: value("{open}") },
        { title: "H ", value: value("{high}") },
        { title: "L ", value: value("{low}") },
        { title: "C ", value: value("{close}") },
      );
    }
    if (statusLine.change) legends.push({ title: "", value: "{change}" });
    if (statusLine.volume) legends.push({ title: "Vol ", value: "{volume}" });
    return legends;
  };
}
