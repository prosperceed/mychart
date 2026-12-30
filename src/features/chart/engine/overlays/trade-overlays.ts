import type { OverlayTemplate } from "klinecharts";
import { CHART_COLORS } from "../klinechart-theme";
import { labelFigure } from "./shared";

export interface TradeFillExtend {
  action: "buy" | "sell";
  label: string;
}

export interface TradeLinkExtend {
  outcome: "win" | "loss" | "open";
}

const readFill = (data: unknown): TradeFillExtend =>
  typeof data === "object" && data !== null ? (data as TradeFillExtend) : { action: "buy", label: "" };

export const tradeFillOverlay: OverlayTemplate = {
  name: "mcTradeFill",
  totalStep: 2,
  needDefaultPointFigure: false,
  needDefaultXAxisFigure: false,
  needDefaultYAxisFigure: false,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 1) return [];
    const { action, label } = readFill(overlay.extendData);
    const { x, y } = coordinates[0];
    const buy = action === "buy";
    const color = buy ? CHART_COLORS.up : CHART_COLORS.down;
    const tip = buy ? y + 4 : y - 4;
    const base = buy ? tip + 9 : tip - 9;
    return [
      { type: "polygon", attrs: { coordinates: [{ x, y: tip }, { x: x - 6, y: base }, { x: x + 6, y: base }] }, styles: { style: "fill", color } },
      labelFigure(x, buy ? base + 10 : base - 10, label, color),
    ];
  },
};

export const tradeLinkOverlay: OverlayTemplate = {
  name: "mcTradeLink",
  totalStep: 3,
  needDefaultPointFigure: false,
  needDefaultXAxisFigure: false,
  needDefaultYAxisFigure: false,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const outcome = (overlay.extendData as TradeLinkExtend | null)?.outcome ?? "open";
    const color = outcome === "win" ? CHART_COLORS.up : outcome === "loss" ? CHART_COLORS.down : "#787b86";
    return [{ type: "line", attrs: { coordinates: [coordinates[0], coordinates[1]] }, styles: { color, style: "dashed", dashedValue: [4, 3], size: 1 } }];
  },
};
