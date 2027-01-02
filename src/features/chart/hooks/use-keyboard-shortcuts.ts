"use client";

import { useEffect } from "react";
import { TOOL_SHORTCUTS } from "../data/shortcuts";
import { nudgeFromKey } from "../engine/overlays/nudge";
import { useDrawingStore } from "../store/drawing-store";
import { useWorkspaceStore } from "../store/workspace-store";
import type { DrawingTool } from "../types/engine";
import type { ChartActions } from "./use-chart-actions";

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

const TOOL_ENTRIES = Object.entries(TOOL_SHORTCUTS) as Array<
  [DrawingTool, { code: string; shift?: boolean }]
>;

export function useKeyboardShortcuts(actions: ChartActions) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const workspace = useWorkspaceStore.getState();
      if (isTyping(event.target) || workspace.dialog) return;
      const mod = event.ctrlKey || event.metaKey;
      const run = (action: () => void) => {
        event.preventDefault();
        action();
      };

      if (event.altKey && !mod) {
        const tool = TOOL_ENTRIES.find(([, s]) => s.code === event.code && !!s.shift === event.shiftKey);
        if (tool) return run(() => useDrawingStore.getState().setActiveTool(tool[0]));
        if (event.code === "KeyR") return run(actions.resetView);
        if (event.code === "KeyS") return run(actions.screenshot);
        if (event.code === "KeyW") return run(actions.addCurrentToWatchlist);
        if (event.code === "KeyA") return run(() => workspace.openAlertDialog({}));
        if (event.code === "KeyG") return run(() => workspace.openDialog("go-to-date"));
        return;
      }
      if (mod && event.code === "KeyZ") return run(event.shiftKey ? actions.redo : actions.undo);
      if (mod && event.code === "KeyY") return run(actions.redo);
      if (mod && event.code === "KeyK") return run(() => workspace.openDialog("symbol"));
      if (mod && event.code === "KeyS") return run(() => workspace.openDialog("layouts"));
      if (mod) return;

      if (event.key === "Enter" && actions.finishDrawing()) return event.preventDefault();
      if (event.key === "Escape") return run(actions.cancel);
      if (event.key === "Delete" || event.key === "Backspace") return run(actions.removeSelected);
      if (event.key === "?") return run(() => workspace.openDialog("shortcuts"));
      if (event.key === "/") return run(() => workspace.openDialog("indicators"));
      if (event.shiftKey && event.code === "KeyF") return run(actions.toggleFullscreen);
      if (!event.shiftKey && /^[a-zA-Z0-9]$/.test(event.key)) {
        return run(() => workspace.openDialog("symbol", event.key.toUpperCase()));
      }
    };
    const onArrow = (event: KeyboardEvent) => {
      const step = nudgeFromKey(event.key, event.shiftKey);
      if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(event.target) || useWorkspaceStore.getState().dialog) return;
      if (event.target instanceof HTMLElement && event.target.closest("[data-drag-handle]")) return;
      if (!actions.nudgeSelected(step)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", onArrow, { capture: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onArrow, { capture: true });
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [actions]);
}
