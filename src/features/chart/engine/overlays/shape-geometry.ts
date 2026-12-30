import type { Pt } from "./geometry";

const SEGMENTS = 64;

export function ellipsePoints(a: Pt, b: Pt): Pt[] {
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2;
  const rx = Math.abs(b.x - a.x) / 2;
  const ry = Math.abs(b.y - a.y) / 2;
  return Array.from({ length: SEGMENTS }, (_, i) => {
    const t = (i / SEGMENTS) * Math.PI * 2;
    return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) };
  });
}

export function rotatedRectangle(a: Pt, b: Pt, c: Pt): Pt[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length;
  const ny = dx / length;
  const depth = (c.x - a.x) * nx + (c.y - a.y) * ny;
  const offset = { x: nx * depth, y: ny * depth };
  return [a, b, { x: b.x + offset.x, y: b.y + offset.y }, { x: a.x + offset.x, y: a.y + offset.y }];
}

export function quadraticCurve(start: Pt, end: Pt, control: Pt): Pt[] {
  return Array.from({ length: SEGMENTS + 1 }, (_, i) => {
    const t = i / SEGMENTS;
    const u = 1 - t;
    return {
      x: u * u * start.x + 2 * u * t * control.x + t * t * end.x,
      y: u * u * start.y + 2 * u * t * control.y + t * t * end.y,
    };
  });
}

export function arcThrough(start: Pt, end: Pt, through: Pt): Pt[] {
  const d = 2 * (start.x * (end.y - through.y) + end.x * (through.y - start.y) + through.x * (start.y - end.y));
  if (Math.abs(d) < 1e-6) return [start, end];
  const sq = (p: Pt) => p.x * p.x + p.y * p.y;
  const cx = (sq(start) * (end.y - through.y) + sq(end) * (through.y - start.y) + sq(through) * (start.y - end.y)) / d;
  const cy = (sq(start) * (through.x - end.x) + sq(end) * (start.x - through.x) + sq(through) * (end.x - start.x)) / d;
  const r = Math.hypot(start.x - cx, start.y - cy);
  const angle = (p: Pt) => Math.atan2(p.y - cy, p.x - cx);
  const a0 = angle(start);
  const full = Math.PI * 2;
  const norm = (v: number) => ((v % full) + full) % full;
  const sweepEnd = norm(angle(end) - a0);
  const sweepThrough = norm(angle(through) - a0);
  const sweep = sweepThrough <= sweepEnd ? sweepEnd : sweepEnd - full;
  return Array.from({ length: SEGMENTS + 1 }, (_, i) => {
    const t = a0 + (sweep * i) / SEGMENTS;
    return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
  });
}
