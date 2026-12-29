"use client";

import { useEffect } from "react";
import { useDrawingStore } from "../store/drawing-store";
import { useFeedStore } from "../store/feed-store";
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
        if (keepDrawing) engine.startDrawing(tool, style);
        else drawing().setActiveTool(null);
      }),
      engine.on("dataStatus", (status) => feed().setStatus(status)),
      engine.on("lastCandle", (last) => feed().setLast(last)),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [engine]);
}
