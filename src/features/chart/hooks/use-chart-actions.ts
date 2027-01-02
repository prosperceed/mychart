"use client";

import { useMemo } from "react";
import { useChartServices } from "../components/providers/chart-services";
import { useChartStore } from "../store/chart-store";
import { useDrawingStore } from "../store/drawing-store";
import { useWorkspaceStore } from "../store/workspace-store";

export function useChartActions() {
  const { engine } = useChartServices();

  return useMemo(() => {
    const drawings = useDrawingStore.getState;
    return {
      undo() {
        const previous = drawings().undo();
        if (previous) engine?.setDrawings(previous);
      },
      redo() {
        const next = drawings().redo();
        if (next) engine?.setDrawings(next);
      },
      nudgeSelected(step: { bars: number; pixels: number }): boolean {
        const selected = drawings().selected;
        if (!selected || !engine) return false;
        engine.nudgeDrawing(selected.id, step);
        return true;
      },
      removeSelected() {
        const selected = drawings().selected;
        if (!selected) return;
        engine?.removeDrawing(selected.id);
        drawings().setSelected(null);
      },
      removeAll() {
        engine?.setDrawings([]);
        drawings().commit([]);
        drawings().setSelected(null);
      },
      cancel() {
        drawings().setActiveTool(null);
      },
      finishDrawing() {
        return engine?.finishDrawing() ?? false;
      },
      zoom(direction: "in" | "out") {
        engine?.zoom(direction);
      },
      resetView() {
        engine?.resetView();
      },
      screenshot() {
        if (!engine) return;
        const { instrument, timeframe } = useChartStore.getState();
        const link = document.createElement("a");
        link.href = engine.screenshot();
        link.download = `${instrument.symbol.replace("/", "")}_${timeframe}_${new Date().toISOString().slice(0, 16).replace(":", "-")}.png`;
        link.click();
      },
      addCurrentToWatchlist() {
        useWorkspaceStore.getState().addToWatchlist(useChartStore.getState().instrument);
      },
      toggleFullscreen() {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen().catch(() => undefined);
      },
    };
  }, [engine]);
}

export type ChartActions = ReturnType<typeof useChartActions>;
