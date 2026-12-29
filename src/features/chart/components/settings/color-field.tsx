"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const SWATCHES = [
  "#ffffff", "#d1d4dc", "#a6ada8", "#787b86", "#434651", "#131722",
  "#ef5350", "#ff9800", "#e0a84f", "#ffeb3b", "#4caf50", "#26a69a",
  "#63b56c", "#00bcd4", "#5b8def", "#2962ff", "#a77bf3", "#e06c9f",
];

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
  opacity?: number;
  onOpacityChange?: (opacity: number) => void;
  disabled?: boolean;
}

export function ColorField({ label, value, onChange, opacity, onOpacityChange, disabled }: ColorFieldProps) {
  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        aria-label={`${label}: ${value}`}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-subtle transition-colors hover:border-border-strong disabled:opacity-40"
      >
        <span
          className="h-5 w-5 rounded-md border border-black/10"
          style={{ backgroundColor: value, opacity: opacity ?? 1 }}
        />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 p-3">
        <p className="mb-2 text-[0.75rem] font-medium">{label}</p>
        <div className="grid grid-cols-6 gap-1.5">
          {SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Use ${swatch}`}
              onClick={() => onChange(swatch)}
              className={cn(
                "h-7 w-7 rounded-md border transition-transform hover:scale-110",
                swatch.toLowerCase() === value.toLowerCase() ? "border-fg ring-2 ring-accent/40" : "border-black/10",
              )}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
        <label className="mt-3 flex items-center justify-between gap-3 text-[0.75rem] text-fg-muted">
          Custom colour
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="h-7 w-12 cursor-pointer rounded border border-border bg-transparent"
          />
        </label>
        {opacity !== undefined && onOpacityChange ? (
          <label className="mt-3 block text-[0.75rem] text-fg-muted">
            <span className="flex justify-between">
              Opacity <span className="font-mono">{Math.round(opacity * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(opacity * 100)}
              onChange={(event) => onOpacityChange(Number(event.target.value) / 100)}
              className="mt-1.5 w-full accent-[var(--accent)]"
            />
          </label>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
