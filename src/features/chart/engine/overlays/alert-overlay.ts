import type { OverlayTemplate } from "klinecharts";
import { formatPrice, labelFigure } from "./shared";

export interface AlertExtend {
  color: string;
  label: string;
}

const readAlert = (data: unknown): AlertExtend =>
  typeof data === "object" && data !== null
    ? (data as AlertExtend)
    : { color: "#e0a84f", label: "Alert" };

export const alertLineOverlay: OverlayTemplate = {
  name: "mcAlertLine",
  totalStep: 2,
  needDefaultPointFigure: false,
  needDefaultXAxisFigure: false,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ chart, coordinates, overlay, bounding }) => {
    const value = overlay.points[0]?.value;
    if (coordinates.length < 1 || value === undefined) return [];
    const { color, label } = readAlert(overlay.extendData);
    const { y } = coordinates[0];
    return [
      {
        type: "line",
        attrs: { coordinates: [{ x: 0, y }, { x: bounding.width, y }] },
        styles: { color, style: "dashed", dashedValue: [6, 4], size: 1 },
      },
      labelFigure(bounding.width - 8, y, `${label} · ${formatPrice(chart, value)}`, color, "right"),
    ];
  },
};
