"use client";

import { useEffect } from "react";
import { usePerformanceData } from "@/features/analytics/hooks/use-performance-data";
import { buildTradeMarkers } from "@/features/trades/markers/build-markers";
import { useTradesUiStore } from "@/features/trades/store/trades-ui-store";
import { useChartStore } from "../store/chart-store";
import type { ChartEngine } from "../types/engine";

export function useTradeMarkers(engine: ChartEngine | null) {
  const { results } = usePerformanceData();
  const symbol = useChartStore((state) => state.instrument.symbol);
  const show = useTradesUiStore((state) => state.showOnChart);

  useEffect(() => {
    engine?.setTradeMarkers(show ? buildTradeMarkers(results, symbol) : { fills: [], links: [] });
  }, [engine, results, symbol, show]);
}
