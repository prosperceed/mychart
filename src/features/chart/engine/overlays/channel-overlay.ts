import type { OverlayTemplate } from "klinecharts";
import { extendLine, type Pt } from "./geometry";
import { compact, fillFigure, lineText, readStyle } from "./style";

function offsetOf(a: Pt, b: Pt, c: Pt): Pt {
  if (a.x === b.x) return { x: c.x - a.x, y: 0 };
  const yOnLine = a.y + ((c.x - a.x) * (b.y - a.y)) / (b.x - a.x);
  return { x: 0, y: c.y - yOnLine };
}

const shift = (point: Pt, offset: Pt, factor = 1): Pt => ({
  x: point.x + offset.x * factor,
  y: point.y + offset.y * factor,
});

export const channelOverlay: OverlayTemplate = {
  name: "mcChannel",
  totalStep: 4,
  needDefaultPointFigure: true,
  needDefaultXAxisFigure: true,
  needDefaultYAxisFigure: true,
  createPointFigures: ({ coordinates, overlay, bounding }) => {
    if (coordinates.length < 2) return [];
    const style = readStyle(overlay);
    const [a, b] = coordinates;
    const extend = (p: Pt, q: Pt) => extendLine(p, q, bounding, style.extendLeft, style.extendRight);
    const first = extend(a, b);
    if (coordinates.length < 3) {
      return [{ type: "line", attrs: { coordinates: first } }];
    }
    const offset = offsetOf(a, b, coordinates[2]);
    const second = extend(shift(a, offset), shift(b, offset));
    const median = extend(shift(a, offset, 0.5), shift(b, offset, 0.5));
    return compact([
      fillFigure([first[0], first[1], second[1], second[0]], style),
      { type: "line", attrs: { coordinates: first } },
      { type: "line", attrs: { coordinates: second } },
      {
        type: "line",
        ignoreEvent: true,
        attrs: { coordinates: median },
        styles: { style: "dashed", dashedValue: [4, 4], size: 1 },
      },
      ...lineText(a, b, style),
    ]);
  },
};
