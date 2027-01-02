"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/theme-provider";
import { useDrawingPersistence } from "../../hooks/use-drawing-persistence";
import { useEngineEvents } from "../../hooks/use-engine-events";
import { useEngineSync } from "../../hooks/use-engine-sync";
import { useTradeMarkers } from "../../hooks/use-trade-markers";
import type { ChartActions } from "../../hooks/use-chart-actions";
import type { ChartEngine } from "../../types/engine";
import { SelectionBar } from "../drawing-toolbar/selection-bar";
import { useChartServices } from "../providers/chart-services";
import { AlertToasts } from "./alert-toasts";
import { ChartBackdrop } from "./chart-backdrop";
import { ChartStatusOverlay } from "./chart-status-overlay";
import { DrawingHint } from "./drawing-hint";
import { LatestButton } from "./latest-button";

export function ChartCanvas({ actions }: { actions: ChartActions }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { engine, setEngine } = useChartServices();
  const { theme } = useTheme();
  const initialTheme = useRef(theme);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let instance: ChartEngine | null = null;
    let cancelled = false;
    void import("../../engine/klinechart-engine").then(({ KLineChartEngine }) => {
      if (cancelled) return;
      instance = new KLineChartEngine(container, initialTheme.current);
      setEngine(instance);
    });
    return () => {
      cancelled = true;
      setEngine(null);
      instance?.destroy();
    };
  }, [setEngine]);

  useEngineEvents(engine);
  useEngineSync(engine);
  useDrawingPersistence(engine);
  useTradeMarkers(engine);

  return (
    <div className="relative min-h-0 min-w-0 flex-1">
      <ChartBackdrop />
      <div ref={containerRef} className="absolute inset-0" aria-label="Price chart" role="img" />
      <ChartStatusOverlay />
      <DrawingHint />
      <SelectionBar actions={actions} />
      <LatestButton />
      <AlertToasts />
    </div>
  );
}
