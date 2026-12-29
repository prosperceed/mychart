import type { Series } from "../indicators/math";
import type { Candle } from "./market";

export const INDICATOR_TYPES = [
  "MA",
  "EMA",
  "VWAP",
  "BOLL",
  "RSI",
  "MACD",
  "STOCH",
  "ATR",
  "VOL",
] as const;

export type IndicatorType = (typeof INDICATOR_TYPES)[number];

export interface IndicatorParam {
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step?: number;
}

export interface IndicatorOutput {
  key: string;
  label: string;
  color: string;
  kind: "line" | "histogram" | "volume";
}

export interface IndicatorDefinition {
  type: IndicatorType;
  name: string;
  description: string;
  placement: "overlay" | "pane";
  params: IndicatorParam[];
  outputs: IndicatorOutput[];
  levels?: number[];
  compute: (bars: Candle[], params: Record<string, number>) => Record<string, Series>;
}

export interface IndicatorInstance {
  id: string;
  type: IndicatorType;
  params: Record<string, number>;
  visible: boolean;
}
