"use client";

import { TrashIcon } from "@heroicons/react/24/outline";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { TOOL_META } from "../../data/drawing-tools";
import type { ChartActions } from "../../hooks/use-chart-actions";
import { DRAWING_COLORS, useDrawingStore } from "../../store/drawing-store";
import type { DrawingStyle } from "../../types/engine";
import { useChartServices } from "../providers/chart-services";
import { ToolbarButton } from "../toolbar-button";

const WIDTHS = [1, 2, 3, 4];

export function SelectionBar({ actions }: { actions: ChartActions }) {
  const { engine } = useChartServices();
  const selected = useDrawingStore((state) => state.selected);
  const setDefaultStyle = useDrawingStore((state) => state.setStyle);
  if (!selected || !engine) return null;

  const update = (patch: Partial<DrawingStyle>) => {
    engine.updateDrawing(selected.id, { ...selected.style, ...patch });
    setDefaultStyle(patch.text === undefined ? patch : {});
  };

  return (
    <div className="pointer-events-auto absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-border bg-surface/95 p-1 shadow-[0_14px_36px_-18px_rgba(0,0,0,0.5)] backdrop-blur">
      <span className="px-2 text-[0.75rem] font-medium whitespace-nowrap text-fg-muted">{TOOL_META[selected.tool].label}</span>
      <Popover>
        <PopoverTrigger
          aria-label="Line colour"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface-subtle"
        >
          <span className="h-4 w-4 rounded-full border border-border-strong" style={{ backgroundColor: selected.style.color }} />
        </PopoverTrigger>
        <PopoverContent align="center" className="grid grid-cols-4 gap-1.5 p-2">
          {DRAWING_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Colour ${color}`}
              onClick={() => update({ color })}
              className={cn(
                "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                selected.style.color === color ? "border-fg" : "border-transparent",
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </PopoverContent>
      </Popover>
      <div className="flex items-center rounded-lg" role="group" aria-label="Line width">
        {WIDTHS.map((width) => (
          <ToolbarButton
            key={width}
            label={`${width}px line`}
            active={selected.style.lineWidth === width}
            onClick={() => update({ lineWidth: width })}
          >
            <span className="block w-4 rounded-full bg-current" style={{ height: width }} />
          </ToolbarButton>
        ))}
      </div>
      <ToolbarButton label="Dashed line" active={selected.style.dashed} onClick={() => update({ dashed: !selected.style.dashed })}>
        <span className="block w-4 border-t-2 border-dashed border-current" />
      </ToolbarButton>
      {selected.tool === "text" ? (
        <input
          key={selected.id}
          aria-label="Text"
          autoFocus={!selected.style.text}
          defaultValue={selected.style.text ?? ""}
          placeholder="Write a note"
          maxLength={500}
          onBlur={(event) => update({ text: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="h-8 w-48 rounded-lg border border-border bg-surface-subtle px-2.5 text-[0.8125rem] outline-none focus:border-accent"
        />
      ) : null}
      <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />
      <ToolbarButton label="Remove drawing" hint="Delete" onClick={actions.removeSelected} className="hover:text-danger">
        <TrashIcon className="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>
    </div>
  );
}
