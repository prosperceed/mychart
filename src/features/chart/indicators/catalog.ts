import {
  averageTrueRange,
  bollingerBands,
  exponentialAverage,
  macd,
  movingAverage,
  relativeStrength,
  sessionVwap,
  stochastic,
  volumeAverage,
} from "./formulas";
import type {
  IndicatorDefinition,
  IndicatorOutput,
  IndicatorParam,
  IndicatorType,
} from "../types/indicator";

const length = (defaultValue: number): IndicatorParam => ({
  key: "length",
  label: "Length",
  defaultValue,
  min: 1,
  max: 500,
});

const line = (key: string, label: string, color: string): IndicatorOutput => ({
  key,
  label,
  color,
  kind: "line",
});

export const INDICATORS: Record<IndicatorType, IndicatorDefinition> = {
  MA: {
    type: "MA",
    name: "Moving Average",
    description: "Simple average of closing prices.",
    placement: "overlay",
    params: [length(20)],
    outputs: [line("value", "MA", "#e0a84f")],
    compute: (bars, p) => ({ value: movingAverage(bars, p.length) }),
  },
  EMA: {
    type: "EMA",
    name: "Exponential Moving Average",
    description: "Average that weights recent closes more heavily.",
    placement: "overlay",
    params: [length(50)],
    outputs: [line("value", "EMA", "#5b8def")],
    compute: (bars, p) => ({ value: exponentialAverage(bars, p.length) }),
  },
  VWAP: {
    type: "VWAP",
    name: "VWAP",
    description: "Volume-weighted average price, reset each UTC day.",
    placement: "overlay",
    params: [],
    outputs: [line("value", "VWAP", "#a77bf3")],
    compute: (bars) => ({ value: sessionVwap(bars) }),
  },
  BOLL: {
    type: "BOLL",
    name: "Bollinger Bands",
    description: "Moving average with bands set by standard deviation.",
    placement: "overlay",
    params: [
      length(20),
      { key: "mult", label: "Std. dev.", defaultValue: 2, min: 0.1, max: 10, step: 0.1 },
    ],
    outputs: [
      line("upper", "Upper", "#3fb7a5"),
      line("basis", "Basis", "#e06c9f"),
      line("lower", "Lower", "#3fb7a5"),
    ],
    compute: (bars, p) => bollingerBands(bars, p.length, p.mult),
  },
  RSI: {
    type: "RSI",
    name: "Relative Strength Index",
    description: "Momentum oscillator from 0 to 100.",
    placement: "pane",
    params: [length(14)],
    outputs: [line("value", "RSI", "#a77bf3")],
    levels: [70, 30],
    compute: (bars, p) => ({ value: relativeStrength(bars, p.length) }),
  },
  MACD: {
    type: "MACD",
    name: "MACD",
    description: "Difference between two EMAs, with a signal line.",
    placement: "pane",
    params: [
      { key: "fast", label: "Fast", defaultValue: 12, min: 1, max: 200 },
      { key: "slow", label: "Slow", defaultValue: 26, min: 1, max: 300 },
      { key: "signal", label: "Signal", defaultValue: 9, min: 1, max: 100 },
    ],
    outputs: [
      { key: "histogram", label: "Histogram", color: "#78807a", kind: "histogram" },
      line("line", "MACD", "#5b8def"),
      line("signal", "Signal", "#e0a84f"),
    ],
    compute: (bars, p) => macd(bars, p.fast, p.slow, p.signal),
  },
  STOCH: {
    type: "STOCH",
    name: "Stochastic",
    description: "Where the close sits within the recent high-low range.",
    placement: "pane",
    params: [
      { key: "k", label: "%K length", defaultValue: 14, min: 1, max: 200 },
      { key: "kSmooth", label: "%K smoothing", defaultValue: 1, min: 1, max: 50 },
      { key: "d", label: "%D smoothing", defaultValue: 3, min: 1, max: 50 },
    ],
    outputs: [line("k", "%K", "#5b8def"), line("d", "%D", "#e0a84f")],
    levels: [80, 20],
    compute: (bars, p) => stochastic(bars, p.k, p.kSmooth, p.d),
  },
  ATR: {
    type: "ATR",
    name: "Average True Range",
    description: "Average size of each bar's full range.",
    placement: "pane",
    params: [length(14)],
    outputs: [line("value", "ATR", "#e06c9f")],
    compute: (bars, p) => ({ value: averageTrueRange(bars, p.length) }),
  },
  VOL: {
    type: "VOL",
    name: "Volume",
    description: "Traded volume per bar with its moving average.",
    placement: "pane",
    params: [length(20)],
    outputs: [
      { key: "volume", label: "Volume", color: "#78807a", kind: "volume" },
      line("average", "MA", "#e0a84f"),
    ],
    compute: (bars, p) => ({
      volume: bars.map((b) => b.volume),
      average: volumeAverage(bars, p.length),
    }),
  },
};

export function defaultParams(type: IndicatorType): Record<string, number> {
  return Object.fromEntries(
    INDICATORS[type].params.map((param) => [param.key, param.defaultValue]),
  );
}
