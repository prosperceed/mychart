import type { Chart, Overlay, OverlayFigure } from "klinecharts";
import { alpha, CHART_COLORS } from "../klinechart-theme";

export function overlayText(overlay: Overlay<unknown>): string | undefined {
  const data = overlay.extendData;
  if (typeof data === "object" && data !== null && "text" in data && typeof data.text === "string") {
    return data.text;
  }
  return undefined;
}

export function overlayColor(overlay: Overlay<unknown>): string {
  const color = overlay.styles?.line?.color;
  return typeof color === "string" ? color : CHART_COLORS.accent;
}

export function formatPrice(chart: Chart, value: number): string {
  const precision = chart.getSymbol()?.pricePrecision ?? 2;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function labelFigure(
  x: number,
  y: number,
  text: string,
  background: string,
  align: CanvasTextAlign = "center",
  baseline: CanvasTextBaseline = "middle",
): OverlayFigure {
  return {
    type: "text",
    ignoreEvent: true,
    attrs: { x, y, text, align, baseline },
    styles: {
      color: "#ffffff",
      size: 11,
      backgroundColor: background,
      borderColor: background,
      borderRadius: 3,
      paddingLeft: 6,
      paddingRight: 6,
      paddingTop: 4,
      paddingBottom: 4,
    },
  };
}

export function boxFigure(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  fillOpacity = 0.12,
): OverlayFigure {
  return {
    type: "polygon",
    attrs: {
      coordinates: [
        { x: x1, y: y1 },
        { x: x2, y: y1 },
        { x: x2, y: y2 },
        { x: x1, y: y2 },
      ],
    },
    styles: { style: "stroke_fill", color: alpha(color, fillOpacity), borderColor: alpha(color, 0.6), borderSize: 1 },
  };
}

export function formatDuration(ms: number): string {
  const minutes = Math.round(Math.abs(ms) / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  return [days ? `${days}d` : "", hours ? `${hours}h` : "", mins ? `${mins}m` : ""]
    .filter(Boolean)
    .join(" ") || "0m";
}
