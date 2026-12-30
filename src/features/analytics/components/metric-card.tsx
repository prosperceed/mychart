"use client";

import { InformationCircleIcon } from "@heroicons/react/24/outline";
import { Tooltip } from "@/components/ui/tooltip";
import { CHART_COLORS } from "@/features/chart/engine/klinechart-theme";
import { METRIC_FORMULAS, type MetricKey } from "../formulas";

interface MetricCardProps {
  metric: MetricKey;
  value: string;
  detail?: string;
  tone?: "up" | "down" | "flat";
}

const TONES = { up: CHART_COLORS.up, down: CHART_COLORS.down, flat: undefined };

export function MetricCard({ metric, value, detail, tone = "flat" }: MetricCardProps) {
  const { label, formula, note } = METRIC_FORMULAS[metric];
  return (
    <div className="rounded-xl border border-border px-3 py-2.5">
      <Tooltip
        side="top"
        className="max-w-64 bg-surface p-3 text-fg shadow-lg ring-1 ring-border"
        content={
          <span className="block space-y-1 text-left">
            <span className="block font-mono text-[0.6875rem]">{formula}</span>
            {note ? <span className="block text-[0.6875rem] font-normal text-fg-muted">{note}</span> : null}
          </span>
        }
      >
        <button type="button" className="flex items-center gap-1 text-[0.6875rem] text-fg-subtle hover:text-fg">
          {label}
          <InformationCircleIcon className="h-3 w-3" aria-hidden="true" />
        </button>
      </Tooltip>
      <p className="mt-0.5 font-mono text-[0.9375rem] font-semibold tabular-nums" style={{ color: TONES[tone] }}>
        {value}
      </p>
      {detail ? <p className="text-[0.6875rem] text-fg-subtle">{detail}</p> : null}
    </div>
  );
}
