"use client";

import { useState, type PointerEvent } from "react";
import { CHART_COLORS } from "@/features/chart/engine/klinechart-theme";
import { formatMoney } from "../format";
import type { EquityPoint } from "../metrics/equity";

const WIDTH = 320;
const HEIGHT = 120;
const PAD = { top: 10, right: 4, bottom: 4, left: 4 };
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export function EquityCurve({ points, currency }: { points: EquityPoint[]; currency: string }) {
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) {
    return <p className="py-6 text-center text-[0.75rem] text-fg-subtle">The curve appears after two closed trades or cash movements.</p>;
  }

  const values = points.map((point) => point.equity.toNumber());
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (index: number) => PAD.left + (index / (points.length - 1)) * (WIDTH - PAD.left - PAD.right);
  const y = (value: number) => PAD.top + (1 - (value - min) / span) * (HEIGHT - PAD.top - PAD.bottom);
  const path = values.map((value, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(" ");
  const area = `${path} L${x(points.length - 1)},${HEIGHT} L${x(0)},${HEIGHT} Z`;
  const last = points[points.length - 1];
  const rising = values[values.length - 1] >= values[0];
  const color = rising ? CHART_COLORS.up : CHART_COLORS.down;
  const active = hover === null ? null : points[hover];

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setHover(Math.max(0, Math.min(points.length - 1, Math.round(ratio * (points.length - 1)))));
  };

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="h-32 w-full touch-none"
        role="img"
        aria-label={`Equity from ${formatMoney(points[0].equity, currency)} to ${formatMoney(last.equity, currency)}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <path d={area} fill={color} opacity={0.08} />
        <path d={path} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {hover !== null ? (
          <line x1={x(hover)} x2={x(hover)} y1={0} y2={HEIGHT} stroke="currentColor" className="text-fg-subtle" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ) : null}
      </svg>
      {active && hover !== null ? (
        <figcaption
          className="pointer-events-none absolute top-0 rounded-md border border-border bg-surface px-2 py-1 shadow-sm"
          style={{ left: `${(x(hover) / WIDTH) * 100}%`, transform: `translateX(${hover > points.length / 2 ? "-105%" : "5%"})` }}
        >
          <span className="block font-mono text-[0.75rem] font-semibold">{formatMoney(active.equity, currency)}</span>
          <span className="block text-[0.625rem] text-fg-subtle">{dateFormat.format(active.time)}</span>
        </figcaption>
      ) : null}
      <div className="mt-1 flex justify-between font-mono text-[0.625rem] text-fg-subtle">
        <span>{dateFormat.format(points[0].time)}</span>
        <span>
          {formatMoney(points[0].equity, currency)} → {formatMoney(last.equity, currency)}
        </span>
      </div>
    </figure>
  );
}
