import type { OverlayTemplate } from "klinecharts";
import { alpha } from "../klinechart-theme";
import { boxText, compact, fillFigure, fontFamily, readStyle } from "./style";

export const rectangleOverlay: OverlayTemplate = {
  name: "mcRectangle",
  totalStep: 3,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ coordinates, overlay, bounding }) => {
    if (coordinates.length < 2) return [];
    const style = readStyle(overlay);
    const [a, b] = coordinates;
    const left = style.extendLeft ? 0 : Math.min(a.x, b.x);
    const right = style.extendRight ? bounding.width : Math.max(a.x, b.x);
    const top = Math.min(a.y, b.y);
    const bottom = Math.max(a.y, b.y);
    const corners = [
      { x: left, y: top },
      { x: right, y: top },
      { x: right, y: bottom },
      { x: left, y: bottom },
    ];
    return compact([
      fillFigure(corners, style),
      { type: "line", attrs: { coordinates: [...corners, corners[0]] } },
      ...boxText(corners[0], corners[2], style),
    ]);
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
    const style = readStyle(overlay);
    const background = style.fill ? alpha(style.fillColor, style.fillOpacity) : "transparent";
    const align: CanvasTextAlign = style.textAlign;
    return [
      {
        type: "text",
        attrs: {
          x: coordinates[0].x,
          y: coordinates[0].y,
          text: style.text || "Text",
          align,
          baseline: { top: "bottom", middle: "middle", bottom: "top" }[style.textVerticalAlign],
        },
        styles: {
          color: style.textColor,
          size: style.fontSize,
          weight: `${style.italic ? "italic " : ""}${style.bold ? 700 : 500}`,
          family: fontFamily(),
          backgroundColor: background,
          borderColor: style.fill ? alpha(style.fillColor, Math.min(1, style.fillOpacity * 3)) : "transparent",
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
