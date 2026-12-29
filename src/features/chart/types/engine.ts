import type { IndicatorInstance } from "./indicator";
import type { Instrument, MarketDataProvider, Timeframe } from "./market";

export const CHART_TYPES = [
  "candle",
  "hollow_candle",
  "bar",
  "line",
  "area",
  "heikin_ashi",
] as const;

export type ChartType = (typeof CHART_TYPES)[number];

export const DRAWING_TOOLS = [
  "trend_line",
  "ray",
  "extended_line",
  "horizontal_line",
  "horizontal_ray",
  "vertical_line",
  "arrow",
  "parallel_channel",
  "rectangle",
  "brush",
  "fib_retracement",
  "fib_extension",
  "price_range",
  "date_price_range",
  "long_position",
  "short_position",
  "text",
] as const;

export type DrawingTool = (typeof DRAWING_TOOLS)[number];

export type PriceScaleMode = "normal" | "log" | "percent";
export type MagnetMode = "off" | "weak" | "strong";
export type EngineTheme = "light" | "dark";

export interface DrawingPoint {
  time: number;
  price: number;
}

export interface DrawingStyle {
  color: string;
  lineWidth: number;
  dashed: boolean;
  text?: string;
}

export interface Drawing {
  id: string;
  tool: DrawingTool;
  points: DrawingPoint[];
  style: DrawingStyle;
}

export type DataStatus =
  | { state: "loading" }
  | { state: "ready" }
  | { state: "error"; message: string };

export interface ChartEngineEvents {
  drawingsChange: Drawing[];
  drawingSelect: Drawing | null;
  drawingComplete: DrawingTool;
  dataStatus: DataStatus;
  lastCandle: { close: number; open: number; time: number } | null;
}

export type EngineListener<K extends keyof ChartEngineEvents> = (
  payload: ChartEngineEvents[K],
) => void;

export interface ChartEngine {
  load(instrument: Instrument, timeframe: Timeframe, provider: MarketDataProvider): void;
  setTheme(theme: EngineTheme): void;
  setChartType(type: ChartType): void;
  setIndicators(indicators: IndicatorInstance[]): void;
  setPriceScale(mode: PriceScaleMode): void;
  setTimezone(timezone: string): void;
  startDrawing(tool: DrawingTool, style: DrawingStyle): void;
  cancelDrawing(): void;
  setMagnet(mode: MagnetMode): void;
  getDrawings(): Drawing[];
  setDrawings(drawings: Drawing[]): void;
  updateDrawing(id: string, style: DrawingStyle): void;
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
