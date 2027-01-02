export interface Fraction {
  x: number;
  y: number;
}

export interface Free {
  width: number;
  height: number;
}

export const EDGE_MARGIN = 8;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function clampOffset(left: number, top: number, free: Free) {
  return {
    left: Math.min(EDGE_MARGIN + free.width, Math.max(EDGE_MARGIN, left)),
    top: Math.min(EDGE_MARGIN + free.height, Math.max(EDGE_MARGIN, top)),
  };
}

export function toFraction(left: number, top: number, free: Free): Fraction {
  return {
    x: free.width > 0 ? clamp01((left - EDGE_MARGIN) / free.width) : 0.5,
    y: free.height > 0 ? clamp01((top - EDGE_MARGIN) / free.height) : 0,
  };
}

export function fromFraction(fraction: Fraction, free: Free) {
  return { left: EDGE_MARGIN + clamp01(fraction.x) * free.width, top: EDGE_MARGIN + clamp01(fraction.y) * free.height };
}

export function parseFraction(raw: string | null): Fraction | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<Fraction>;
    return typeof value.x === "number" && typeof value.y === "number" && Number.isFinite(value.x) && Number.isFinite(value.y)
      ? { x: clamp01(value.x), y: clamp01(value.y) }
      : null;
  } catch {
    return null;
  }
}
