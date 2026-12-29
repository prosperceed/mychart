"use client";

import { useEffect } from "react";
import { useChartServices } from "../components/providers/chart-services";
import { useChartStore } from "../store/chart-store";
import { useDrawingStore } from "../store/drawing-store";
import type { ChartEngine } from "../types/engine";
import { reportSaveError } from "./use-session-persistence";

export function useDrawingPersistence(engine: ChartEngine | null) {
  const { storage } = useChartServices();
  const instrument = useChartStore((state) => state.instrument);

  useEffect(() => {
    if (!engine) return;
    let cancelled = false;
    const drawings = useDrawingStore.getState();
    drawings.setActiveTool(null);
    engine.setDrawings([]);
    drawings.reset([]);

    storage.loadDrawings(instrument).then((saved) => {
      if (cancelled) return;
      engine.setDrawings(saved);
      useDrawingStore.getState().reset(saved);
    }, reportSaveError);

    const unsubscribe = useDrawingStore.subscribe((state, previous) => {
      if (state.revision !== previous.revision) {
        storage.saveDrawings(instrument, state.present).catch(reportSaveError);
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [engine, instrument, storage]);
}
