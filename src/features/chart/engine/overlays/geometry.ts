import type { TextAlign, TextVerticalAlign } from "../../types/engine";

export interface Pt {
  x: number;
  y: number;
}

export interface Box {
  width: number;
  height: number;
}

const TEXT_GAP = 8;
const TEXT_INSET = 14;
const TEXT_PAD = 6;

export function extendLine(a: Pt, b: Pt, box: Box, left: boolean, right: boolean): [Pt, Pt] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) return [a, b];
  const candidates: number[] = [];
  if (dx !== 0) candidates.push(-a.x / dx, (box.width - a.x) / dx);
  if (dy !== 0) candidates.push(-a.y / dy, (box.height - a.y) / dy);
  const inside = candidates.filter((t) => {
    const x = a.x + t * dx;
    const y = a.y + t * dy;
    return x >= -0.5 && x <= box.width + 0.5 && y >= -0.5 && y <= box.height + 0.5;
  });
  const at = (t: number): Pt => ({ x: a.x + t * dx, y: a.y + t * dy });
  const tStart = left ? Math.min(0, ...inside) : 0;
  const tEnd = right ? Math.max(1, ...inside) : 1;
  return [at(tStart), at(tEnd)];
}

export interface TextAnchor {
  x: number;
  y: number;
  align: CanvasTextAlign;
  baseline: CanvasTextBaseline;
  angle: number;
}

const BASELINES: Record<TextVerticalAlign, CanvasTextBaseline> = {
  top: "bottom",
  middle: "middle",
  bottom: "top",
};

export function lineTextAnchor(
  a: Pt,
  b: Pt,
  align: TextAlign,
  vertical: TextVerticalAlign,
): TextAnchor {
  const [start, end] = a.x <= b.x ? [a, b] : [b, a];
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const inset = Math.min(TEXT_INSET, length / 4);
  const along = align === "left" ? inset : align === "center" ? length / 2 : length - inset;
  const offset = vertical === "top" ? -TEXT_GAP : vertical === "bottom" ? TEXT_GAP : 0;
  return {
    x: start.x + Math.cos(angle) * along - Math.sin(angle) * offset,
    y: start.y + Math.sin(angle) * along + Math.cos(angle) * offset,
    align,
    baseline: BASELINES[vertical],
    angle,
  };
}

export function splitAroundText(lineStart: Pt, lineEnd: Pt, anchor: TextAnchor, textWidth: number): Pt[][] {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return [[lineStart, lineEnd]];
  const ux = dx / length;
  const uy = dy / length;
  const startOffset = anchor.align === "left" ? 0 : anchor.align === "center" ? -textWidth / 2 : -textWidth;
  const ends = [startOffset - TEXT_PAD, startOffset + textWidth + TEXT_PAD].map((d) => ({
    x: anchor.x + Math.cos(anchor.angle) * d,
    y: anchor.y + Math.sin(anchor.angle) * d,
  }));
  const project = (p: Pt) => (p.x - lineStart.x) * ux + (p.y - lineStart.y) * uy;
  const [gapStart, gapEnd] = ends.map(project).sort((m, n) => m - n);
  const at = (s: number): Pt => ({ x: lineStart.x + ux * s, y: lineStart.y + uy * s });
  const segments: Pt[][] = [];
  if (gapStart > 0) segments.push([lineStart, at(Math.min(gapStart, length))]);
  if (gapEnd < length) segments.push([at(Math.max(gapEnd, 0)), lineEnd]);
  return segments;
}

export function boxTextAnchor(
  a: Pt,
  b: Pt,
  align: TextAlign,
  vertical: TextVerticalAlign,
): TextAnchor {
  const left = Math.min(a.x, b.x);
  const right = Math.max(a.x, b.x);
  const top = Math.min(a.y, b.y);
  const bottom = Math.max(a.y, b.y);
  const x = align === "left" ? left + TEXT_GAP : align === "right" ? right - TEXT_GAP : (left + right) / 2;
  const y = vertical === "top" ? top + TEXT_GAP : vertical === "bottom" ? bottom - TEXT_GAP : (top + bottom) / 2;
  const baseline: CanvasTextBaseline = vertical === "top" ? "top" : vertical === "bottom" ? "bottom" : "middle";
  return { x, y, align, baseline, angle: 0 };
}
