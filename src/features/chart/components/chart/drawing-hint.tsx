"use client";

import { TOOL_META } from "../../data/drawing-tools";
import { useDrawingStore } from "../../store/drawing-store";

export function DrawingHint() {
  const activeTool = useDrawingStore((state) => state.activeTool);
  if (!activeTool) return null;
  const meta = TOOL_META[activeTool];

  return (
    <div
      role="status"
      className="pointer-events-none absolute bottom-10 left-1/2 z-10 -translate-x-1/2 rounded-full border border-border bg-surface/95 px-3.5 py-1.5 text-[0.75rem] text-fg-muted shadow-sm backdrop-blur"
    >
      <span className="font-medium text-fg">{meta.label}</span> · {meta.hint} · Esc to cancel
    </div>
  );
}
