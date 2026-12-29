import type { Chart, PaneOptions } from "klinecharts";
import type { PriceScaleMode } from "../types/engine";

const CANDLE_PANE = "candle_pane";
const SCALE_AXES: Record<PriceScaleMode, string> = { normal: "normal", log: "logarithm", percent: "percentage" };

export function applyPriceScale(chart: Chart, mode: PriceScaleMode) {
  chart.overrideYAxis({ paneId: CANDLE_PANE, name: SCALE_AXES[mode] });
}

export function applyAxisPosition(chart: Chart, position: "left" | "right") {
  chart.setLayoutOptions({ yAxis: { position } });
  const panes = chart.getPaneOptions();
  const list = Array.isArray(panes) ? panes : panes ? [panes] : [];
  list
    .filter((pane: PaneOptions) => pane.id !== "x_axis_pane")
    .forEach((pane) => chart.overrideYAxis({ paneId: pane.id, position }));
}
