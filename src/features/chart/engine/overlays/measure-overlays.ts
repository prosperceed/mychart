import type { Chart, Coordinate, OverlayFigure, OverlayTemplate, Point } from "klinecharts";
import { CHART_COLORS } from "../klinechart-theme";
import { boxFigure, fillOpacityOf, formatDuration, formatPercent, formatPrice, labelFigure } from "./shared";

function arrowLine(from: Coordinate, to: Coordinate, color: string): OverlayFigure[] {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const head = [angle - Math.PI / 7, angle + Math.PI / 7].map((a) => ({
    x: to.x - 8 * Math.cos(a),
    y: to.y - 8 * Math.sin(a),
  }));
  return [
    { type: "line", ignoreEvent: true, attrs: { coordinates: [from, to] }, styles: { color } },
    { type: "line", ignoreEvent: true, attrs: { coordinates: [head[0], to, head[1]] }, styles: { color } },
  ];
}

function priceSummary(chart: Chart, start: number, end: number): string {
  const change = end - start;
  return `${formatPrice(chart, change)} (${formatPercent((change / start) * 100)})`;
}

function measure(points: Array<Partial<Point>>) {
  const [a, b] = points;
  if (a?.value === undefined || b?.value === undefined) return null;
  return { a, b, startValue: a.value, endValue: b.value, color: b.value >= a.value ? CHART_COLORS.up : CHART_COLORS.down };
}

export const priceRangeOverlay: OverlayTemplate = {
  name: "mcPriceRange",
  totalStep: 3,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ chart, coordinates, overlay }) => {
    const m = measure(overlay.points);
    if (coordinates.length < 2 || !m) return [];
    const [p0, p1] = coordinates;
    const midX = (p0.x + p1.x) / 2;
    const labelY = m.endValue >= m.startValue ? Math.min(p0.y, p1.y) - 14 : Math.max(p0.y, p1.y) + 14;
    return [
      boxFigure(p0.x, p0.y, p1.x, p1.y, m.color, fillOpacityOf(overlay)),
      ...arrowLine({ x: midX, y: p0.y }, { x: midX, y: p1.y }, m.color),
      labelFigure(midX, labelY, priceSummary(chart, m.startValue, m.endValue), m.color),
    ];
  },
};

export const datePriceRangeOverlay: OverlayTemplate = {
  name: "mcDatePriceRange",
  totalStep: 3,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ chart, coordinates, overlay }) => {
    const m = measure(overlay.points);
    if (coordinates.length < 2 || !m) return [];
    const [p0, p1] = coordinates;
    const midX = (p0.x + p1.x) / 2;
    const midY = (p0.y + p1.y) / 2;
    const bars = Math.abs((m.b.dataIndex ?? 0) - (m.a.dataIndex ?? 0));
    const duration = formatDuration((m.b.timestamp ?? 0) - (m.a.timestamp ?? 0));
    const labelY = m.endValue >= m.startValue ? Math.min(p0.y, p1.y) - 14 : Math.max(p0.y, p1.y) + 14;
    return [
      boxFigure(p0.x, p0.y, p1.x, p1.y, m.color, fillOpacityOf(overlay)),
      ...arrowLine({ x: midX, y: p0.y }, { x: midX, y: p1.y }, m.color),
      ...arrowLine({ x: p0.x, y: midY }, { x: p1.x, y: midY }, m.color),
      labelFigure(
        midX,
        labelY,
        `${priceSummary(chart, m.startValue, m.endValue)} · ${bars} bars, ${duration}`,
        m.color,
      ),
    ];
  },
};
