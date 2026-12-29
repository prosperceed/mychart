import type { Chart, OverlayFigure, OverlayTemplate, YAxis } from "klinecharts";
import { alpha } from "../klinechart-theme";
import type { DrawingStyle } from "../../types/engine";
import { formatPrice } from "./shared";
import { readStyle } from "./style";

const LEVEL_COLORS: Record<number, string> = {
  0: "#787b86",
  0.236: "#f23645",
  0.382: "#ff9800",
  0.5: "#4caf50",
  0.618: "#089981",
  0.786: "#00bcd4",
  1: "#787b86",
  1.618: "#2962ff",
  2.618: "#9c27b0",
};

const RETRACEMENT_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618];
const EXTENSION_LEVELS = [0, 0.382, 0.618, 1, 1.618, 2.618];

interface LevelFrame {
  chart: Chart;
  yAxis: YAxis;
  width: number;
  style: DrawingStyle;
}

function levelFigures(
  { chart, yAxis, width, style }: LevelFrame,
  levels: number[],
  priceAt: (level: number) => number,
  x1: number,
  x2: number,
): OverlayFigure[] {
  const left = style.extendLeft ? 0 : Math.min(x1, x2);
  const right = style.extendRight ? width : Math.max(x1, x2);
  const opacity = style.fill ? style.fillOpacity : 0;
  const rows = levels.map((level) => {
    const price = priceAt(level);
    return { level, price, y: yAxis.convertToPixel(price), color: LEVEL_COLORS[level] ?? "#787b86" };
  });
  const fills: OverlayFigure[] = rows.slice(1).map((row, i) => ({
    type: "polygon",
    ignoreEvent: true,
    attrs: {
      coordinates: [
        { x: left, y: rows[i].y },
        { x: right, y: rows[i].y },
        { x: right, y: row.y },
        { x: left, y: row.y },
      ],
    },
    styles: { style: "fill", color: alpha(row.color, opacity) },
  }));
  const lines: OverlayFigure[] = rows.map((row) => ({
    type: "line",
    attrs: { coordinates: [{ x: left, y: row.y }, { x: right, y: row.y }] },
    styles: { color: row.color, size: 1 },
  }));
  const labels: OverlayFigure[] = rows.map((row) => ({
    type: "text",
    ignoreEvent: true,
    attrs: { x: left + 4, y: row.y - 2, text: `${row.level} (${formatPrice(chart, row.price)})`, align: "left", baseline: "bottom" },
    styles: { color: row.color, size: 11, backgroundColor: "transparent", paddingLeft: 0, paddingRight: 0 },
  }));
  return [...fills, ...lines, ...labels];
}

export const fibRetracementOverlay: OverlayTemplate = {
  name: "mcFibRetracement",
  totalStep: 3,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ chart, coordinates, overlay, yAxis, bounding }) => {
    const startValue = overlay.points[0]?.value;
    const endValue = overlay.points[1]?.value;
    if (coordinates.length < 2 || !yAxis || startValue === undefined || endValue === undefined) {
      return [];
    }
    const range = startValue - endValue;
    const trend: OverlayFigure = {
      type: "line",
      attrs: { coordinates: [coordinates[0], coordinates[1]] },
      styles: { style: "dashed", color: "rgba(128,128,128,0.6)" },
    };
    return [
      trend,
      ...levelFigures({ chart, yAxis, width: bounding.width, style: readStyle(overlay) }, RETRACEMENT_LEVELS, (level) => endValue + range * level, coordinates[0].x, coordinates[1].x),
    ];
  },
};

export const fibExtensionOverlay: OverlayTemplate = {
  name: "mcFibExtension",
  totalStep: 4,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ chart, coordinates, overlay, yAxis, bounding }) => {
    const trend: OverlayFigure = {
      type: "line",
      attrs: { coordinates },
      styles: { style: "dashed", color: "rgba(128,128,128,0.6)" },
    };
    const [a, b, c] = overlay.points.map((point) => point?.value);
    if (coordinates.length < 3 || !yAxis || a === undefined || b === undefined || c === undefined) {
      return coordinates.length > 1 ? [trend] : [];
    }
    const move = b - a;
    const width = Math.max(60, Math.abs(coordinates[1].x - coordinates[0].x));
    return [
      trend,
      ...levelFigures({ chart, yAxis, width: bounding.width, style: readStyle(overlay) }, EXTENSION_LEVELS, (level) => c + move * level, coordinates[2].x, coordinates[2].x + width),
    ];
  },
};
