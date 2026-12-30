import type { Chart, Coordinate, Overlay, OverlayTemplate, Point } from "klinecharts";
import { boxFigure, fillOpacityOf, formatPercent, formatPrice, labelFigure } from "./shared";
import { outcomeLabel, outcomeOnChart, progressFigures } from "./position-progress";
import { isEmphasised, readStyle } from "./style";

const DEFAULT_WIDTH_PX = 140;
const DEFAULT_RISK_PX = 40;
const DEFAULT_REWARD_RATIO = 2;

function createPositionOverlay(name: string, side: "long" | "short"): OverlayTemplate {
  return {
    name,
    totalStep: 2,
    needDefaultPointFigure: true,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures: ({ chart, coordinates, overlay }) => {
      const [entry, target, stop] = overlay.points.map((point) => point?.value);
      if (coordinates.length < 3 || entry === undefined || target === undefined || stop === undefined) {
        return [];
      }
      const [pEntry, pTarget, pStop] = coordinates;
      const right = Math.max(pTarget.x, pStop.x);
      const reward = Math.abs(target - entry);
      const risk = Math.abs(entry - stop);
      const ratio = risk === 0 ? "—" : (reward / risk).toFixed(2);
      const pct = (value: number) => formatPercent(((value - entry) / entry) * 100 * (side === "long" ? 1 : -1));
      const midX = (pEntry.x + right) / 2;
      const { targetColor, stopColor } = readStyle(overlay);
      const opacity = fillOpacityOf(overlay);
      const levels = { side, entry, target, stop };
      const outcome = outcomeOnChart(chart, overlay, levels);
      const zones = [
        boxFigure(pEntry.x, pEntry.y, right, pTarget.y, targetColor, opacity),
        boxFigure(pEntry.x, pEntry.y, right, pStop.y, stopColor, opacity),
        ...progressFigures(chart, overlay, outcome, pEntry, { target: targetColor, stop: stopColor }, levels, opacity),
        {
          type: "line",
          attrs: { coordinates: [{ x: pEntry.x, y: pEntry.y }, { x: right, y: pEntry.y }] },
          styles: { color: "rgba(128,128,128,0.8)" },
        },
      ];
      if (!isEmphasised(overlay)) return zones;
      return [
        ...zones,
        labelFigure(midX, pTarget.y + (pTarget.y < pEntry.y ? -12 : 12), `Target ${formatPrice(chart, target)} (${pct(target)})`, targetColor),
        labelFigure(midX, pStop.y + (pStop.y < pEntry.y ? -12 : 12), `Stop ${formatPrice(chart, stop)} (${pct(stop)})`, stopColor),
        labelFigure(midX, pEntry.y, [`${side === "long" ? "Long" : "Short"} · R:R ${ratio}`, outcomeLabel(outcome, levels)].filter(Boolean).join(" · "), "#4c524e"),
      ];
    },
  };
}

export const longPositionOverlay = createPositionOverlay("mcLongPosition", "long");
export const shortPositionOverlay = createPositionOverlay("mcShortPosition", "short");

export function defaultPositionPoints(chart: Chart, overlay: Overlay<unknown>): Array<Partial<Point>> | null {
  const entry = overlay.points[0];
  if (!entry) return null;
  const entryPixel = chart.convertToPixel(entry, { paneId: overlay.paneId }) as Partial<Coordinate>;
  if (entryPixel.x === undefined || entryPixel.y === undefined) return null;
  const direction = overlay.name === "mcLongPosition" ? -1 : 1;
  const toPoint = (y: number) =>
    (
      chart.convertFromPixel([{ x: (entryPixel.x ?? 0) + DEFAULT_WIDTH_PX, y }], {
        paneId: overlay.paneId,
      }) as Array<Partial<Point>>
    )[0];
  return [
    entry,
    toPoint(entryPixel.y + direction * DEFAULT_RISK_PX * DEFAULT_REWARD_RATIO),
    toPoint(entryPixel.y - direction * DEFAULT_RISK_PX),
  ];
}
