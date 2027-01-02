"use client";

import { BellIcon, Cog6ToothIcon, EllipsisVerticalIcon, MinusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { PositionTradeButton } from "@/features/trades/components/position-trade-button";
import { POSITION_TOOLS } from "@/features/trades/position/draft-from-position";
import { cn } from "@/lib/utils";
import { TOOL_META } from "../../data/drawing-tools";
import { TOOL_CAPABILITIES } from "../../data/tool-styles";
import type { ChartActions } from "../../hooks/use-chart-actions";
import { STRAIGHTENABLE } from "../../engine/overlays/straighten";
import { useDraggable } from "../../hooks/use-draggable";
import { useChartServices } from "../providers/chart-services";
import { useDrawingEditor } from "../../hooks/use-drawing-editor";
import { useDrawingStore } from "../../store/drawing-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import type { Drawing, LineStyle } from "../../types/engine";
import { ColorField } from "../settings/color-field";
import { ToolbarButton } from "../toolbar-button";

const NEXT_LINE_STYLE: Record<LineStyle, LineStyle> = { solid: "dashed", dashed: "dotted", dotted: "solid" };
const LINE_CLASS: Record<LineStyle, string> = { solid: "border-solid", dashed: "border-dashed", dotted: "border-dotted" };
const ALERTABLE = new Set(["horizontal_line", "horizontal_ray"]);
const POSITION_KEY = "mychart:selection-bar-position";

export function SelectionBar({ actions }: { actions: ChartActions }) {
  const selected = useDrawingStore((state) => state.selected);
  return selected ? <SelectionCard selected={selected} actions={actions} /> : null;
}

function SelectionCard({ selected, actions }: { selected: Drawing; actions: ChartActions }) {
  const openDrawingSettings = useWorkspaceStore((state) => state.openDrawingSettings);
  const openAlertDialog = useWorkspaceStore((state) => state.openAlertDialog);
  const update = useDrawingEditor(selected);
  const { ref, handleProps } = useDraggable(POSITION_KEY);
  const { engine } = useChartServices();
  const caps = TOOL_CAPABILITIES[selected.tool];
  const { style } = selected;

  return (
    <div
      ref={ref}
      data-placed="false"
      className="pointer-events-auto absolute top-3 left-1/2 z-20 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-xl border border-border bg-surface/95 p-1 shadow-[0_14px_36px_-18px_rgba(0,0,0,0.5)] backdrop-blur data-[placed=true]:translate-x-0"
    >
      <button
        type="button"
        aria-label="Move toolbar. Drag, or use the arrow keys. Double-click to put it back"
        title="Drag to move · double-click to reset"
        data-drag-handle=""
        {...handleProps}
        className="inline-flex h-8 w-5 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-surface-subtle hover:text-fg active:cursor-grabbing"
      >
        <EllipsisVerticalIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="px-2 text-[0.75rem] font-medium whitespace-nowrap text-fg-muted">{TOOL_META[selected.tool].label}</span>
      {caps.line ? (
        <>
          <ColorField label="Line colour" value={style.color} onChange={(color) => update({ color })} />
          <ToolbarButton label={`Line width ${style.lineWidth}px`} onClick={() => update({ lineWidth: (style.lineWidth % 4) + 1 })} className="w-10">
            <span className="block w-4 rounded-full bg-current" style={{ height: style.lineWidth }} />
          </ToolbarButton>
          <ToolbarButton label={`Line style: ${style.lineStyle}`} onClick={() => update({ lineStyle: NEXT_LINE_STYLE[style.lineStyle] })}>
            <span className={cn("block w-4 border-t-2 border-current", LINE_CLASS[style.lineStyle])} />
          </ToolbarButton>
        </>
      ) : null}
      {caps.position ? (
        <>
          <span className="pl-1 text-[0.6875rem] font-medium text-fg-subtle">TP</span>
          <ColorField
            label="Take profit colour"
            value={style.targetColor}
            onChange={(targetColor) => update({ targetColor })}
            opacity={style.fill ? style.fillOpacity : 0}
            onOpacityChange={(fillOpacity) => update({ fillOpacity, fill: fillOpacity > 0 })}
          />
          <span className="pl-1 text-[0.6875rem] font-medium text-fg-subtle">SL</span>
          <ColorField
            label="Stop loss colour"
            value={style.stopColor}
            onChange={(stopColor) => update({ stopColor })}
            opacity={style.fill ? style.fillOpacity : 0}
            onOpacityChange={(fillOpacity) => update({ fillOpacity, fill: fillOpacity > 0 })}
          />
        </>
      ) : null}
      {caps.fill ? (
        <ColorField
          label="Background"
          value={style.fillColor}
          onChange={(fillColor) => update({ fillColor, fill: true })}
          opacity={style.fill ? style.fillOpacity : 0}
          onOpacityChange={(fillOpacity) => update({ fillOpacity, fill: fillOpacity > 0 })}
        />
      ) : null}
      {caps.text ? (
        <input
          key={selected.id}
          aria-label="Text on drawing"
          autoFocus={selected.tool === "text" && style.text === "Text"}
          defaultValue={style.text}
          placeholder="Add text"
          maxLength={500}
          onChange={(event) => update({ text: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
          }}
          className="h-8 w-40 shrink-0 rounded-lg border border-border bg-surface-subtle px-2.5 text-[0.8125rem] outline-none focus:border-accent"
        />
      ) : null}
      <span className="mx-0.5 h-5 w-px shrink-0 bg-border" aria-hidden="true" />
      {STRAIGHTENABLE.has(selected.tool) ? (
        <ToolbarButton label="Straighten line" hint="Or hold Shift while drawing" onClick={() => engine?.straightenDrawing(selected.id)}>
          <MinusIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      ) : null}
      {POSITION_TOOLS.has(selected.tool) ? <PositionTradeButton drawing={selected} /> : null}
      {ALERTABLE.has(selected.tool) ? (
        <ToolbarButton label="Add alert at this line" onClick={() => openAlertDialog({ price: selected.points[0]?.price })}>
          <BellIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      ) : null}
      <ToolbarButton label="Settings" hint="Double-click" onClick={() => openDrawingSettings(selected.id)}>
        <Cog6ToothIcon className="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Remove drawing" hint="Delete" onClick={actions.removeSelected} className="hover:text-danger">
        <TrashIcon className="h-4 w-4" aria-hidden="true" />
      </ToolbarButton>
    </div>
  );
}
