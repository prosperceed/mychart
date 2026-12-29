import type { Chart } from "klinecharts";
import { INDICATORS } from "../indicators/catalog";
import type { IndicatorInstance } from "../types/indicator";
import { indicatorName } from "./klinechart-indicators";

const CANDLE_PANE = "candle_pane";
const EXTRA_COLORS = ["#f0883e", "#3fb7a5", "#e06c9f", "#5b8def", "#a77bf3"];

export function syncIndicators(
  chart: Chart,
  previous: IndicatorInstance[],
  next: IndicatorInstance[],
  pricePrecision: number,
) {
  const keep = new Set(next.map((item) => item.id));
  for (const existing of previous) {
    if (!keep.has(existing.id)) chart.removeIndicator({ id: existing.id });
  }
  const seen = new Map<string, number>();
  for (const item of next) {
    const ordinal = seen.get(item.type) ?? 0;
    seen.set(item.type, ordinal + 1);
    const definition = INDICATORS[item.type];
    const colors = Object.fromEntries(
      definition.outputs.map((output, i) => [
        output.key,
        ordinal === 0 ? output.color : EXTRA_COLORS[(ordinal + i) % EXTRA_COLORS.length],
      ]),
    );
    const config = {
      id: item.id,
      name: indicatorName(item.type),
      calcParams: definition.params.map((param) => item.params[param.key] ?? param.defaultValue),
      visible: item.visible,
      extendData: { colors },
      precision: ["RSI", "STOCH", "VOL"].includes(item.type) ? 2 : pricePrecision,
    };
    if (chart.getIndicators({ id: item.id }).length > 0) {
      chart.overrideIndicator(config);
    } else {
      const overlay = definition.placement === "overlay";
      chart.createIndicator({ ...config, paneId: overlay ? CANDLE_PANE : `pane_${item.id}` }, overlay);
    }
  }
}
