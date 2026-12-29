import type { AlertCondition } from "../types/alert";

export function crossed(
  condition: AlertCondition,
  target: number,
  previous: number,
  current: number,
): boolean {
  const up = previous < target && current >= target;
  const down = previous > target && current <= target;
  if (condition === "crossing_up") return up;
  if (condition === "crossing_down") return down;
  return up || down;
}
