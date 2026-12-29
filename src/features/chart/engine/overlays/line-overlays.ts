import type { OverlayTemplate } from "klinecharts";
import { extendLine } from "./geometry";
import { lineText, readStyle } from "./style";

const ARROW_SIZE = 12;

const base = {
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
};

export const lineOverlay: OverlayTemplate = {
  ...base,
  name: "mcLine",
  totalStep: 3,
  createPointFigures: ({ coordinates, overlay, bounding }) => {
    if (coordinates.length < 2) return [];
    const style = readStyle(overlay);
    const [start, end] = extendLine(coordinates[0], coordinates[1], bounding, style.extendLeft, style.extendRight);
    return [{ type: "line", attrs: { coordinates: [start, end] } }, ...lineText(coordinates[0], coordinates[1], style)];
  },
};

export const arrowOverlay: OverlayTemplate = {
  ...base,
  name: "mcArrow",
  totalStep: 3,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const style = readStyle(overlay);
    const [from, to] = coordinates;
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const head = [angle - Math.PI / 7, angle + Math.PI / 7].map((a) => ({
      x: to.x - (ARROW_SIZE + style.lineWidth) * Math.cos(a),
      y: to.y - (ARROW_SIZE + style.lineWidth) * Math.sin(a),
    }));
    return [
      { type: "line", attrs: { coordinates: [from, to] } },
      { type: "polygon", attrs: { coordinates: [to, head[0], head[1]] }, styles: { style: "fill", color: style.color } },
      ...lineText(from, to, style),
    ];
  },
};

export const horizontalLineOverlay: OverlayTemplate = {
  ...base,
  name: "mcHorizontalLine",
  totalStep: 2,
  createPointFigures: ({ coordinates, overlay, bounding }) => {
    if (coordinates.length < 1) return [];
    const { y } = coordinates[0];
    const start = { x: 0, y };
    const end = { x: bounding.width, y };
    return [{ type: "line", attrs: { coordinates: [start, end] } }, ...lineText(start, end, readStyle(overlay))];
  },
};

export const horizontalRayOverlay: OverlayTemplate = {
  ...base,
  name: "mcHorizontalRay",
  totalStep: 2,
  createPointFigures: ({ coordinates, overlay, bounding }) => {
    if (coordinates.length < 1) return [];
    const start = coordinates[0];
    const end = { x: bounding.width, y: start.y };
    return [{ type: "line", attrs: { coordinates: [start, end] } }, ...lineText(start, end, readStyle(overlay))];
  },
};

export const verticalLineOverlay: OverlayTemplate = {
  ...base,
  name: "mcVerticalLine",
  totalStep: 2,
  createPointFigures: ({ coordinates, overlay, bounding }) => {
    if (coordinates.length < 1) return [];
    const { x } = coordinates[0];
    const style = readStyle(overlay);
    const along = { top: 0, middle: 0.5, bottom: 1 }[style.textVerticalAlign];
    const y = 24 + (bounding.height - 48) * along;
    const figures = [{ type: "line", attrs: { coordinates: [{ x, y: 0 }, { x, y: bounding.height }] } }];
    if (!style.text) return figures;
    const align = style.textAlign === "left" ? "top" : style.textAlign === "right" ? "bottom" : "middle";
    return [
      ...figures,
      ...lineText({ x, y: y + 1 }, { x, y }, { ...style, textAlign: "center", textVerticalAlign: align }),
    ];
  },
};
