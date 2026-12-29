import type { OverlayTemplate } from "klinecharts";
import { alpha } from "../klinechart-theme";
import { boxFigure, overlayColor, overlayText } from "./shared";

const ARROW_SIZE = 12;

export const arrowOverlay: OverlayTemplate = {
  name: "mcArrow",
  totalStep: 3,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const [from, to] = coordinates;
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const head = [angle - Math.PI / 7, angle + Math.PI / 7].map((a) => ({
      x: to.x - ARROW_SIZE * Math.cos(a),
      y: to.y - ARROW_SIZE * Math.sin(a),
    }));
    const color = overlayColor(overlay);
    return [
      { type: "line", attrs: { coordinates: [from, to] } },
      {
        type: "polygon",
        attrs: { coordinates: [to, head[0], head[1]] },
        styles: { style: "fill", color },
      },
    ];
  },
};

export const rectangleOverlay: OverlayTemplate = {
  name: "mcRectangle",
  totalStep: 3,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const [a, b] = coordinates;
    return [boxFigure(a.x, a.y, b.x, b.y, overlayColor(overlay), 0.15)];
  },
};

export const textOverlay: OverlayTemplate = {
  name: "mcText",
  totalStep: 2,
  needDefaultPointFigure: false,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 1) return [];
    const color = overlayColor(overlay);
    return [
      {
        type: "text",
        attrs: {
          x: coordinates[0].x,
          y: coordinates[0].y,
          text: overlayText(overlay) || "Text",
          align: "left",
          baseline: "bottom",
        },
        styles: {
          color,
          size: 14,
          backgroundColor: alpha(color, 0.1),
          borderColor: alpha(color, 0.35),
          borderSize: 1,
          borderRadius: 4,
          paddingLeft: 8,
          paddingRight: 8,
          paddingTop: 5,
          paddingBottom: 5,
        },
      },
    ];
  },
};
