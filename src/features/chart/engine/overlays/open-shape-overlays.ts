import type { OverlayTemplate } from "klinecharts";
import { arcThrough, quadraticCurve } from "./shape-geometry";
import { compact, fillFigure, lineEnds, lineText, readStyle } from "./style";

const base = {
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
};

export const pathOverlay: OverlayTemplate = {
  ...base,
  name: "mcPath",
  totalStep: 51,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const style = readStyle(overlay);
    return [
      { type: "line", attrs: { coordinates } },
      ...lineEnds(coordinates, style),
      ...lineText(coordinates[0], coordinates[1], style),
    ];
  },
};

export const curveOverlay: OverlayTemplate = {
  ...base,
  name: "mcCurve",
  totalStep: 4,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const style = readStyle(overlay);
    const [start, end] = coordinates;
    const points = coordinates.length < 3 ? [start, end] : quadraticCurve(start, end, coordinates[2]);
    return [{ type: "line", attrs: { coordinates: points } }, ...lineEnds(points, style), ...lineText(start, end, style)];
  },
};

export const arcOverlay: OverlayTemplate = {
  ...base,
  name: "mcArc",
  totalStep: 4,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const [start, end] = coordinates;
    if (coordinates.length < 3) return [{ type: "line", attrs: { coordinates: [start, end] } }];
    const style = readStyle(overlay);
    const points = arcThrough(start, end, coordinates[2]);
    return compact([fillFigure(points, style), { type: "line", attrs: { coordinates: points } }]);
  },
};
