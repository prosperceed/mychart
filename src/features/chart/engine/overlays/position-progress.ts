import type { Chart, Coordinate, Overlay, OverlayFigure } from "klinecharts";
import { positionOutcome, type PositionOutcome } from "../../positions/position-outcome";
import { alpha } from "../klinechart-theme";
import { formatPercent } from "./shared";

interface Levels {
  side: "long" | "short";
  entry: number;
  target: number;
  stop: number;
}

export function outcomeOnChart(chart: Chart, overlay: Overlay<unknown>, levels: Levels): PositionOutcome {
  const [entryPoint, targetPoint, stopPoint] = overlay.points;
  const from = entryPoint?.timestamp;
  if (from === undefined) return { state: "waiting" };
  const until = Math.max(targetPoint?.timestamp ?? from, stopPoint?.timestamp ?? from);
  const data = chart.getDataList();
  const start = data.findIndex((item) => item.timestamp >= from);
  if (start < 0) return { state: "waiting" };
  const candles = [];
  for (let index = start; index < data.length && data[index].timestamp <= until; index += 1) {
    const item = data[index];
    candles.push({ time: item.timestamp, high: item.high, low: item.low, close: item.close });
  }
  return positionOutcome({ ...levels, from, until }, candles);
}

export function progressFigures(
  chart: Chart,
  overlay: Overlay<unknown>,
  outcome: PositionOutcome,
  entry: Coordinate,
  colors: { target: string; stop: string },
  levels: Levels,
  fillOpacity: number,
): OverlayFigure[] {
  if (outcome.state === "waiting") return [];
  const point = chart.convertToPixel({ timestamp: outcome.time, value: outcome.price }, { paneId: overlay.paneId }) as Partial<Coordinate>;
  if (point.x === undefined || point.y === undefined) return [];
  const gain = levels.side === "long" ? outcome.price >= levels.entry : outcome.price <= levels.entry;
  const color = outcome.state === "target" || (outcome.state === "open" && gain) ? colors.target : colors.stop;
  const opacity = Math.min(0.55, Math.max(0.2, fillOpacity * 2.5));
  const x = Math.max(point.x, entry.x);
  return [
    {
      type: "polygon",
      ignoreEvent: true,
      attrs: {
        coordinates: [
          { x: entry.x, y: entry.y },
          { x, y: entry.y },
          { x, y: point.y },
          { x: entry.x, y: point.y },
        ],
      },
      styles: { style: "fill", color: alpha(color, opacity) },
    },
    {
      type: "line",
      ignoreEvent: true,
      attrs: { coordinates: [{ x: entry.x, y: entry.y }, { x, y: point.y }] },
      styles: { style: "dashed", dashedValue: [4, 3], color: alpha(color, 0.9), size: 1 },
    },
  ];
}

export function outcomeLabel(outcome: PositionOutcome, levels: Levels): string | null {
  if (outcome.state === "waiting") return null;
  const change = ((outcome.price - levels.entry) / levels.entry) * 100 * (levels.side === "long" ? 1 : -1);
  if (outcome.state === "target") return `Target hit ${formatPercent(change)}`;
  if (outcome.state === "stop") return `Stop hit ${formatPercent(change)}`;
  return `Open ${formatPercent(change)}`;
}
