import type { OverlayTemplate } from "klinecharts";
import { alpha } from "../klinechart-theme";
import { lineText, readStyle } from "./style";

function createArrowMark(name: string, direction: "up" | "down"): OverlayTemplate {
  return {
    name,
    totalStep: 2,
    needDefaultPointFigure: false,
    needDefaultXAxisFigure: true,
    needDefaultYAxisFigure: true,
    createPointFigures: ({ coordinates, overlay }) => {
      if (coordinates.length < 1) return [];
      const style = readStyle(overlay);
      const { x, y } = coordinates[0];
      const size = 8 + style.lineWidth * 3;
      const sign = direction === "up" ? 1 : -1;
      const tip = { x, y };
      const shoulder = y + sign * size;
      const tail = y + sign * size * 2.2;
      const shaft = size * 0.38;
      const outline = [
        tip,
        { x: x + size, y: shoulder },
        { x: x + shaft, y: shoulder },
        { x: x + shaft, y: tail },
        { x: x - shaft, y: tail },
        { x: x - shaft, y: shoulder },
        { x: x - size, y: shoulder },
      ];
      const label = { ...style, textAlign: "center" as const, textVerticalAlign: direction === "up" ? ("bottom" as const) : ("top" as const) };
      return [
        { type: "polygon", attrs: { coordinates: outline }, styles: { style: "fill", color: style.color } },
        ...lineText({ x: x - 1, y: tail }, { x: x + 1, y: tail }, label),
      ];
    },
  };
}

export const arrowMarkUpOverlay = createArrowMark("mcArrowMarkUp", "up");
export const arrowMarkDownOverlay = createArrowMark("mcArrowMarkDown", "down");

export const highlighterOverlay: OverlayTemplate = {
  name: "mcHighlighter",
  totalStep: 2,
  drawingMode: "continuous",
  needDefaultPointFigure: false,
  needDefaultXAxisFigure: false,
  needDefaultYAxisFigure: false,
  createPointFigures: ({ coordinates, overlay }) => {
    if (coordinates.length < 2) return [];
    const style = readStyle(overlay);
    return [
      {
        type: "line",
        attrs: { coordinates },
        styles: { color: alpha(style.color, 0.35), size: style.lineWidth * 5, style: "solid", smooth: false },
      },
    ];
  },
};
