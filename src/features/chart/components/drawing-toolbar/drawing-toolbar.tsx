"use client";

import {
  ArrowPathRoundedSquareIcon,
  CursorArrowRaysIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  LockOpenIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { TOOL_GROUPS } from "../../data/drawing-tools";
import type { ChartActions } from "../../hooks/use-chart-actions";
import { useDrawingStore } from "../../store/drawing-store";
import { ToolbarButton } from "../toolbar-button";
import { MagnetMenu } from "./magnet-menu";
import { ToolGroup } from "./tool-group";

const ICON = "h-[18px] w-[18px]";

export function DrawingToolbar({ actions }: { actions: ChartActions }) {
  const activeTool = useDrawingStore((state) => state.activeTool);
  const setActiveTool = useDrawingStore((state) => state.setActiveTool);
  const visible = useDrawingStore((state) => state.visible);
  const toggleVisible = useDrawingStore((state) => state.toggleVisible);
  const locked = useDrawingStore((state) => state.locked);
  const toggleLocked = useDrawingStore((state) => state.toggleLocked);
  const keepDrawing = useDrawingStore((state) => state.keepDrawing);
  const toggleKeepDrawing = useDrawingStore((state) => state.toggleKeepDrawing);
  const hasDrawings = useDrawingStore((state) => state.present.length > 0);

  return (
    <nav
      aria-label="Drawing tools"
      className="flex w-12 shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-border bg-surface py-2"
    >
      <ToolbarButton
        label="Cursor"
        hint="Esc"
        side="right"
        active={activeTool === null}
        onClick={() => setActiveTool(null)}
        className="h-9 w-9"
      >
        <CursorArrowRaysIcon className={ICON} aria-hidden="true" />
      </ToolbarButton>

      {TOOL_GROUPS.map((group) => (
        <ToolGroup key={group.id} label={group.label} tools={group.tools} />
      ))}

      <span className="my-1 h-px w-6 bg-border" aria-hidden="true" />

      <ToolbarButton label="Zoom in" hint="Shift +" side="right" onClick={() => actions.zoom("in")} className="h-9 w-9">
        <MagnifyingGlassPlusIcon className={ICON} aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Zoom out" hint="Shift −" side="right" onClick={() => actions.zoom("out")} className="h-9 w-9">
        <MagnifyingGlassMinusIcon className={ICON} aria-hidden="true" />
      </ToolbarButton>

      <span className="my-1 h-px w-6 bg-border" aria-hidden="true" />

      <MagnetMenu />
      <ToolbarButton
        label={keepDrawing ? "Stay in drawing mode: on" : "Stay in drawing mode: off"}
        side="right"
        active={keepDrawing}
        onClick={toggleKeepDrawing}
        className="h-9 w-9"
      >
        <ArrowPathRoundedSquareIcon className={ICON} aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label={locked ? "Unlock all drawings" : "Lock all drawings"}
        side="right"
        active={locked}
        onClick={toggleLocked}
        className="h-9 w-9"
      >
        {locked ? <LockClosedIcon className={ICON} aria-hidden="true" /> : <LockOpenIcon className={ICON} aria-hidden="true" />}
      </ToolbarButton>
      <ToolbarButton
        label={visible ? "Hide all drawings" : "Show all drawings"}
        side="right"
        active={!visible}
        onClick={toggleVisible}
        className="h-9 w-9"
      >
        {visible ? <EyeIcon className={ICON} aria-hidden="true" /> : <EyeSlashIcon className={ICON} aria-hidden="true" />}
      </ToolbarButton>
      <ToolbarButton
        label="Remove all drawings"
        side="right"
        disabled={!hasDrawings}
        onClick={() => {
          if (window.confirm("Remove every drawing on this symbol? You can undo this with Ctrl Z.")) {
            actions.removeAll();
          }
        }}
        className="h-9 w-9 hover:text-danger"
      >
        <TrashIcon className={ICON} aria-hidden="true" />
      </ToolbarButton>
    </nav>
  );
}
