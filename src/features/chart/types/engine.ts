import type { ChartAppearance } from "./appearance";
import type { Drawing, DrawingPoint, DrawingStyle, DrawingTool } from "./drawing";
import type { IndicatorInstance } from "./indicator";
import type { Instrument, MarketDataProvider, Timeframe } from "./market";

export * from "./drawing";

export const CHART_TYPES = [
  "candle",
  "hollow_candle",
  "bar",
  "line",
  "area",
  "heikin_ashi",
] as const;

export type ChartType = (typeof CHART_TYPES)[number];

export type PriceScaleMode = "normal" | "log" | "percent";
export type MagnetMode = "off" | "weak" | "strong";
export type EngineTheme = "light" | "dark";

export interface AlertLine {
  id: string;
  price: number;
  label: string;
}

export interface TradeMarkers {
  fills: Array<{ time: number; price: number; action: "buy" | "sell"; label: string }>;
  links: Array<{ from: DrawingPoint; to: DrawingPoint; outcome: "win" | "loss" | "open" }>;
}

export type DataStatus =
  | { state: "loading" }
  | { state: "ready" }
  | { state: "error"; message: string };

export interface ChartEngineEvents {
  drawingsChange: Drawing[];
  drawingSelect: Drawing | null;
  drawingComplete: DrawingTool;
  drawingSettings: Drawing;
  alertMove: { id: string; price: number };
  dataStatus: DataStatus;
  lastCandle: { close: number; open: number; time: number } | null;
  viewAtLatest: boolean;
}

export type EngineListener<K extends keyof ChartEngineEvents> = (
  payload: ChartEngineEvents[K],
) => void;

export interface ChartEngine {
  load(instrument: Instrument, timeframe: Timeframe, provider: MarketDataProvider): void;
  setTheme(theme: EngineTheme): void;
  setAppearance(appearance: ChartAppearance): void;
  setAlerts(alerts: AlertLine[]): void;
  setTradeMarkers(markers: TradeMarkers): void;
  setChartType(type: ChartType): void;
  setIndicators(indicators: IndicatorInstance[]): void;
  setPriceScale(mode: PriceScaleMode): void;
  setTimezone(timezone: string): void;
  startDrawing(tool: DrawingTool, style: DrawingStyle): void;
  cancelDrawing(): void;
  finishDrawing(): boolean;
  setMagnet(mode: MagnetMode): void;
  getDrawings(): Drawing[];
  setDrawings(drawings: Drawing[]): void;
  updateDrawing(id: string, style: DrawingStyle): void;
  moveDrawing(id: string, points: DrawingPoint[]): void;
  straightenDrawing(id: string): void;
  nudgeDrawing(id: string, step: { bars: number; pixels: number }): void;
  goToTime(time: number): Promise<"reached" | "earliest">;
  scrollToLatest(): void;
  removeDrawing(id: string): void;
  setDrawingsVisible(visible: boolean): void;
  setDrawingsLocked(locked: boolean): void;
  zoom(direction: "in" | "out"): void;
  resetView(): void;
  screenshot(): string;
  resize(): void;
  on<K extends keyof ChartEngineEvents>(event: K, listener: EngineListener<K>): () => void;
  destroy(): void;
}
