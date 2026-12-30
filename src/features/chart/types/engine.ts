import type { ChartAppearance } from "./appearance";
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
  "rotated_rectangle",
  "circle",
  "ellipse",
  "triangle",
  "path",
  "polyline",
  "arc",
  "curve",
  "brush",
  "highlighter",
  "arrow_mark_up",
  "arrow_mark_down",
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

export type LineStyle = "solid" | "dashed" | "dotted";
export type TextAlign = "left" | "center" | "right";
export type TextVerticalAlign = "top" | "middle" | "bottom";

export interface DrawingStyle {
  color: string;
  lineWidth: number;
  lineStyle: LineStyle;
  extendLeft: boolean;
  extendRight: boolean;
  arrowStart: boolean;
  arrowEnd: boolean;
  fill: boolean;
  fillColor: string;
  fillOpacity: number;
  gradient: boolean;
  gradientColor: string;
  targetColor: string;
  stopColor: string;
  text: string;
  textColor: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  textAlign: TextAlign;
  textVerticalAlign: TextVerticalAlign;
}

export const DEFAULT_DRAWING_STYLE: DrawingStyle = {
  color: "#63b56c",
  lineWidth: 2,
  lineStyle: "solid",
  extendLeft: false,
  extendRight: false,
  arrowStart: false,
  arrowEnd: false,
  fill: true,
  fillColor: "#63b56c",
  fillOpacity: 0.15,
  gradient: false,
  gradientColor: "#5b8def",
  targetColor: "#26a69a",
  stopColor: "#ef5350",
  text: "",
  textColor: "#63b56c",
  fontSize: 13,
  bold: false,
  italic: false,
  textAlign: "center",
  textVerticalAlign: "top",
};

export interface Drawing {
  id: string;
  tool: DrawingTool;
  points: DrawingPoint[];
  style: DrawingStyle;
}

export interface AlertLine {
  id: string;
  price: number;
  label: string;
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
}

export type EngineListener<K extends keyof ChartEngineEvents> = (
  payload: ChartEngineEvents[K],
) => void;

export interface ChartEngine {
  load(instrument: Instrument, timeframe: Timeframe, provider: MarketDataProvider): void;
  setTheme(theme: EngineTheme): void;
  setAppearance(appearance: ChartAppearance): void;
  setAlerts(alerts: AlertLine[]): void;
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
