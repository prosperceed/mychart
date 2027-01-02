import type { Coordinate, OverlayPerformEventParams } from "klinecharts";
import type { DrawingPoint } from "../../types/engine";

export const STRAIGHTENABLE = new Set(["trend_line", "ray", "extended_line", "arrow"]);

export function straighten(points: DrawingPoint[], pixels: Coordinate[]): DrawingPoint[] {
  const [start, end] = points;
  const [a, b] = pixels;
  if (!start || !end || !a || !b) return points;
  const steep = Math.abs(b.y - a.y) > Math.abs(b.x - a.x);
  return [start, steep ? { time: start.time, price: end.price } : { time: end.time, price: start.price }, ...points.slice(2)];
}

let shiftHeld = false;
let listening = false;

function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  const track = (event: KeyboardEvent) => {
    shiftHeld = event.shiftKey;
  };
  window.addEventListener("keydown", track);
  window.addEventListener("keyup", track);
  window.addEventListener("blur", () => {
    shiftHeld = false;
  });
}

export function isShiftHeld(): boolean {
  listen();
  return shiftHeld;
}

export function keepLevelWithShift({ points, performPointIndex, performPoint }: OverlayPerformEventParams) {
  if (!isShiftHeld() || performPointIndex < 0) return;
  const other = points[performPointIndex === 0 ? 1 : 0];
  if (other?.value !== undefined) performPoint.value = other.value;
}
