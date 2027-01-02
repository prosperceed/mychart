"use client";

import { useEffect } from "react";
import { styleForTool } from "../data/tool-styles";
import { useAlertStore } from "../store/alert-store";
import { useDrawingStore } from "../store/drawing-store";
import { useFeedStore } from "../store/feed-store";
import { useWorkspaceStore } from "../store/workspace-store";
import type { ChartEngine } from "../types/engine";

export function useEngineEvents(engine: ChartEngine | null) {
  useEffect(() => {
    if (!engine) return;
    const drawing = useDrawingStore.getState;
    const feed = useFeedStore.getState;

    const unsubscribers = [
      engine.on("drawingsChange", (drawings) => {
        drawing().commit(drawings);
        const selected = drawing().selected;
        if (selected) drawing().setSelected(drawings.find((item) => item.id === selected.id) ?? null);
      }),
      engine.on("drawingSelect", (selected) => drawing().setSelected(selected)),
      engine.on("drawingComplete", (tool) => {
        const { keepDrawing, style } = drawing();
        if (keepDrawing) engine.startDrawing(tool, styleForTool(tool, style));
        else drawing().setActiveTool(null);
      }),
      engine.on("drawingSettings", (target) => useWorkspaceStore.getState().openDrawingSettings(target.id)),
      engine.on("alertMove", ({ id, price }) => useAlertStore.getState().updateAlert(id, { price })),
      engine.on("dataStatus", (status) => {
        feed().setStatus(status);
        if (status.state !== "ready") feed().setLast(null);
      }),
      engine.on("lastCandle", (last) => feed().setLast(last)),
      engine.on("viewAtLatest", (atLatest) => feed().setAtLatest(atLatest)),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [engine]);
}
