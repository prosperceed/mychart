import type { OverlayTemplate } from "klinecharts";
import { ellipsePoints, rotatedRectangle } from "./shape-geometry";
import { boxText, closedShape, readStyle } from "./style";
import type { Pt } from "./geometry";

const base = {
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
};

function bounds(points: Pt[]): [Pt, Pt] {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return [
    { x: Math.min(...xs), y: Math.min(...ys) },
    { x: Math.max(...xs), y: Math.max(...ys) },
  ];
}

function shapeWithText(corners: Pt[], overlay: Parameters<typeof readStyle>[0]) {
  const style = readStyle(overlay);
  const [topLeft, bottomRight] = bounds(corners);
  return [...closedShape(corners, style), ...boxText(topLeft, bottomRight, style)];
}

export const rotatedRectangleOverlay: OverlayTemplate = {
  ...base,
  name: "mcRotatedRectangle",
  totalStep: 4,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    if (coordinates.length < 3) return [{ type: "line", attrs: { coordinates } }];
    return shapeWithText(rotatedRectangle(coordinates[0], coordinates[1], coordinates[2]), overlay);
  },
};

export const circleOverlay: OverlayTemplate = {
  ...base,
  name: "mcCircle",
  totalStep: 3,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const [center, edge] = coordinates;
    const r = Math.hypot(edge.x - center.x, edge.y - center.y);
    return shapeWithText(ellipsePoints({ x: center.x - r, y: center.y - r }, { x: center.x + r, y: center.y + r }), overlay);
  },
};

export const ellipseOverlay: OverlayTemplate = {
  ...base,
  name: "mcEllipse",
  totalStep: 3,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    return shapeWithText(ellipsePoints(coordinates[0], coordinates[1]), overlay);
  },
};

export const triangleOverlay: OverlayTemplate = {
  ...base,
  name: "mcTriangle",
  totalStep: 4,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    if (coordinates.length < 3) return [{ type: "line", attrs: { coordinates } }];
    return shapeWithText(coordinates.slice(0, 3), overlay);
  },
};

export const polylineOverlay: OverlayTemplate = {
  ...base,
  name: "mcPolyline",
  totalStep: 51,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    if (coordinates.length < 3) return [{ type: "line", attrs: { coordinates } }];
    return shapeWithText(coordinates, overlay);
  },
};
