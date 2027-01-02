import type { Coordinate, OverlayFigure, OverlayTemplate } from "klinecharts";

export const HIT_LINE = "mcHitLine";

const MOUSE_TOLERANCE_PX = 8;
const TOUCH_TOLERANCE_PX = 14;

export function isTouchScreen(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

export function hitTolerance(): number {
  return isTouchScreen() ? TOUCH_TOLERANCE_PX : MOUSE_TOLERANCE_PX;
}

export function distanceToSegment(point: Coordinate, start: Coordinate, end: Coordinate): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
  return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
}

export function nearPolyline(point: Coordinate, coordinates: Coordinate[], tolerance: number): boolean {
  for (let index = 1; index < coordinates.length; index += 1) {
    if (distanceToSegment(point, coordinates[index - 1], coordinates[index]) <= tolerance) return true;
  }
  return false;
}

type LineAttrs = { coordinates?: Coordinate[] };

function hitFigures(figures: OverlayFigure[]): OverlayFigure[] {
  return figures.flatMap((figure) => {
    if (figure.type !== "line" || figure.ignoreEvent === true) return [];
    const attrs = (Array.isArray(figure.attrs) ? figure.attrs : [figure.attrs]) as LineAttrs[];
    return attrs
      .filter((item) => (item.coordinates?.length ?? 0) >= 2)
      .map((item) => ({ type: HIT_LINE, attrs: { coordinates: item.coordinates }, styles: {} }));
  });
}

export function withHitArea(template: OverlayTemplate): OverlayTemplate {
  const create = template.createPointFigures;
  if (!create) return template;
  return {
    ...template,
    createPointFigures: (params) => {
      const created = create(params);
      const figures = Array.isArray(created) ? created : [created];
      return [...figures, ...hitFigures(figures)];
    },
  };
}
