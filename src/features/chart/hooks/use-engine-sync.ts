"use client";

import { useEffect } from "react";
import { useTheme } from "@/lib/theme-provider";
import { useChartServices } from "../components/providers/chart-services";
import { useChartStore } from "../store/chart-store";
import { styleForTool } from "../data/tool-styles";
import { useAlertStore } from "../store/alert-store";
import { useAppearanceStore } from "../store/appearance-store";
import { useDrawingStore } from "../store/drawing-store";
import type { ChartEngine } from "../types/engine";

export function useEngineSync(engine: ChartEngine | null) {
  const { provider } = useChartServices();
  const { theme } = useTheme();
  const instrument = useChartStore((state) => state.instrument);
  const timeframe = useChartStore((state) => state.timeframe);
  const chartType = useChartStore((state) => state.chartType);
  const priceScale = useChartStore((state) => state.priceScale);
  const timezone = useChartStore((state) => state.timezone);
  const indicators = useChartStore((state) => state.indicators);
  const activeTool = useDrawingStore((state) => state.activeTool);
  const magnet = useDrawingStore((state) => state.magnet);
  const visible = useDrawingStore((state) => state.visible);
  const locked = useDrawingStore((state) => state.locked);
  const appearance = useAppearanceStore((state) => state.appearance);
  const alerts = useAlertStore((state) => state.alerts);

  useEffect(() => {
    engine?.setTheme(theme);
  }, [engine, theme]);

  useEffect(() => {
    engine?.setAppearance(appearance);
  }, [engine, appearance]);

  useEffect(() => {
    engine?.setAlerts(
      alerts
        .filter((alert) => alert.active && alert.source === instrument.source && alert.symbol === instrument.symbol)
        .map((alert) => ({ id: alert.id, price: alert.price, label: alert.message || "Alert" })),
    );
  }, [engine, alerts, instrument]);

  useEffect(() => {
    engine?.setChartType(chartType);
  }, [engine, chartType]);

  useEffect(() => {
    engine?.load(instrument, timeframe, provider);
  }, [engine, instrument, timeframe, provider]);

  useEffect(() => {
    engine?.setIndicators(indicators);
  }, [engine, indicators]);

  useEffect(() => {
    engine?.setPriceScale(priceScale);
  }, [engine, priceScale]);

  useEffect(() => {
    engine?.setTimezone(timezone);
  }, [engine, timezone]);

  useEffect(() => {
    engine?.setMagnet(magnet);
  }, [engine, magnet]);

  useEffect(() => {
    engine?.setDrawingsVisible(visible);
  }, [engine, visible]);

  useEffect(() => {
    engine?.setDrawingsLocked(locked);
  }, [engine, locked]);

  useEffect(() => {
    if (!engine) return;
    if (activeTool) engine.startDrawing(activeTool, styleForTool(activeTool, useDrawingStore.getState().style));
    else engine.cancelDrawing();
  }, [engine, activeTool]);
}
