import type { Overlay } from "klinecharts";
import type { Drawing, DrawingPoint } from "../types/engine";
import { readExtend, readStyle } from "./overlays/style";

export const toPoints = (points: DrawingPoint[]) =>
  points.map((point) => ({ timestamp: point.time, value: point.price }));

export function fixedPoints(overlay: Overlay<unknown>): DrawingPoint[] {
  const clicked = overlay.points.slice(0, Math.max(0, overlay.currentStep - 1));
  return clicked.reduce<DrawingPoint[]>((list, point) => {
    if (point.timestamp === undefined || point.value === undefined) return list;
    const last = list.at(-1);
    if (last && last.time === point.timestamp && Math.abs(last.price - point.value) < 1e-9) return list;
    return [...list, { time: point.timestamp, price: point.value }];
  }, []);
}

export function toDrawing(overlay: Overlay<unknown>): Drawing | null {
  const { tool } = readExtend(overlay);
  if (!tool) return null;
  return {
    id: overlay.id,
    tool,
    style: readStyle(overlay),
    points: overlay.points.map((point) => ({ time: point.timestamp ?? 0, price: point.value ?? 0 })),
  };
}
