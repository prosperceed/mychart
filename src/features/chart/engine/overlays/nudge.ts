import type { DrawingPoint } from "../../types/engine";

export interface NudgeStep {
  bars: number;
  pixels: number;
}

const STEPS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const LARGE = 10;

export function nudgeFromKey(key: string, large: boolean): NudgeStep | null {
  const step = STEPS[key];
  if (!step) return null;
  const size = large ? LARGE : 1;
  return { bars: step[0] * size, pixels: step[1] * size };
}

export function nudgePoints(points: DrawingPoint[], moved: Array<{ timestamp?: number; value?: number }>, step: NudgeStep): DrawingPoint[] {
  return points.map((point, index) => ({
    time: step.bars !== 0 ? (moved[index]?.timestamp ?? point.time) : point.time,
    price: step.pixels !== 0 ? (moved[index]?.value ?? point.price) : point.price,
  }));
}
