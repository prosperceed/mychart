"use client";

import { EyeIcon, EyeSlashIcon, TrashIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { INDICATORS } from "../../indicators/catalog";
import { useChartStore } from "../../store/chart-store";
import type { IndicatorInstance } from "../../types/indicator";
import { ToolbarButton } from "../toolbar-button";

export function ActiveIndicatorRow({ indicator }: { indicator: IndicatorInstance }) {
  const update = useChartStore((state) => state.updateIndicator);
  const remove = useChartStore((state) => state.removeIndicator);
  const definition = INDICATORS[indicator.type];

  return (
    <li className={cn("rounded-xl border border-border p-3", !indicator.visible && "opacity-60")}>
      <div className="flex items-center gap-2">
        <span className="flex gap-1" aria-hidden="true">
          {definition.outputs.map((output) => (
            <span key={output.key} className="h-2 w-2 rounded-full" style={{ backgroundColor: output.color }} />
          ))}
        </span>
        <span className="flex-1 text-[0.8125rem] font-medium">{definition.name}</span>
        <ToolbarButton
          label={indicator.visible ? "Hide" : "Show"}
          onClick={() => update(indicator.id, { visible: !indicator.visible })}
        >
          {indicator.visible ? <EyeIcon className="h-4 w-4" aria-hidden="true" /> : <EyeSlashIcon className="h-4 w-4" aria-hidden="true" />}
        </ToolbarButton>
        <ToolbarButton label="Remove" onClick={() => remove(indicator.id)} className="hover:text-danger">
          <TrashIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      </div>
      {definition.params.length > 0 ? (
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {definition.params.map((param) => (
            <label key={param.key} className="flex flex-col gap-1">
              <span className="text-[0.6875rem] text-fg-subtle">{param.label}</span>
              <input
                type="number"
                inputMode="decimal"
                min={param.min}
                max={param.max}
                step={param.step ?? 1}
                defaultValue={indicator.params[param.key] ?? param.defaultValue}
                onBlur={(event) => {
                  const value = Number(event.target.value);
                  const valid = Number.isFinite(value) && value >= param.min && value <= param.max;
                  const next = valid ? value : param.defaultValue;
                  event.target.value = String(next);
                  update(indicator.id, { params: { ...indicator.params, [param.key]: next } });
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
                className="h-8 rounded-lg border border-border bg-surface-subtle px-2 font-mono text-[0.75rem] outline-none focus:border-accent"
              />
            </label>
          ))}
        </div>
      ) : null}
    </li>
  );
}
