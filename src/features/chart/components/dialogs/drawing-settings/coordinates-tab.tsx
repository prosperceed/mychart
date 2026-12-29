"use client";

import { useChartStore } from "../../../store/chart-store";
import type { Drawing } from "../../../types/engine";

interface CoordinatesTabProps {
  drawing: Drawing;
  onMove: (points: Drawing["points"]) => void;
}

const POINT_NAMES: Partial<Record<Drawing["tool"], string[]>> = {
  long_position: ["Entry", "Target", "Stop"],
  short_position: ["Entry", "Target", "Stop"],
};

export function CoordinatesTab({ drawing, onMove }: CoordinatesTabProps) {
  const precision = useChartStore((state) => state.instrument.pricePrecision);
  const timezone = useChartStore((state) => state.timezone);
  const step = 1 / 10 ** precision;
  const format = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, dateStyle: "medium", timeStyle: "short" });
  const names = POINT_NAMES[drawing.tool];

  if (drawing.tool === "brush") {
    return <p className="text-[0.8125rem] text-fg-muted">Brush strokes have too many points to edit one by one. Drag the stroke to move it.</p>;
  }

  return (
    <div className="space-y-3">
      {drawing.points.map((point, index) => (
        <div key={`${drawing.id}-${index}`} className="grid grid-cols-[5rem_1fr_auto] items-center gap-3">
          <span className="text-[0.8125rem] text-fg-muted">{names?.[index] ?? `Point ${index + 1}`}</span>
          <input
            type="number"
            step={step}
            defaultValue={point.price.toFixed(precision)}
            aria-label={`Price for ${names?.[index] ?? `point ${index + 1}`}`}
            onBlur={(event) => {
              const price = Number(event.target.value);
              if (!Number.isFinite(price) || price <= 0) {
                event.target.value = point.price.toFixed(precision);
                return;
              }
              onMove(drawing.points.map((item, i) => (i === index ? { ...item, price } : item)));
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            className="h-9 rounded-lg border border-border bg-surface-subtle px-3 font-mono text-[0.8125rem] outline-none focus:border-accent"
          />
          <span className="font-mono text-[0.6875rem] text-fg-subtle">{format.format(point.time)}</span>
        </div>
      ))}
      <p className="pt-1 text-[0.6875rem] text-fg-subtle">Drag a point on the chart to change its time.</p>
    </div>
  );
}
