import type { DeepPartial, Styles } from "klinecharts";
import type { ChartAppearance } from "../types/appearance";
import type { ChartType, EngineTheme } from "../types/engine";
import { candleLegend } from "./klinechart-legend";
import { alpha, PALETTE, readableOn } from "./klinechart-theme";

const CANDLE_TYPES = {
  candle: "candle_solid",
  hollow_candle: "candle_up_stroke",
  heikin_ashi: "candle_solid",
  bar: "ohlc",
  line: "area",
  area: "area",
} as const;

const HIDDEN = "rgba(0, 0, 0, 0)";

export interface StyleInput {
  theme: EngineTheme;
  chartType: ChartType;
  font: string;
  appearance: ChartAppearance;
}

export function buildStyles({ theme, chartType, font, appearance }: StyleInput): DeepPartial<Styles> {
  const p = PALETTE[theme];
  const { symbol, scales, canvas, statusLine } = appearance;
  const text = canvas.textColor ?? p.text;
  const grid = canvas.gridColor ?? p.grid;
  const crosshairLine = {
    color: canvas.crosshairColor ?? p.crosshair,
    style: canvas.crosshairDashed ? ("dashed" as const) : ("solid" as const),
    dashedValue: [4, 4],
  };
  const crosshairText = { family: font, backgroundColor: p.label, borderColor: p.label, size: 11 };
  const legend = { color: text, family: font, size: 11 };
  const axis = { axisLine: { color: p.axis }, tickLine: { color: p.axis }, tickText: { color: text, family: font, size: 11 } };
  const part = (visible: boolean, color: string) => (visible ? color : HIDDEN);
  const line = chartType === "line";

  return {
    grid: {
      horizontal: { show: canvas.horizontalGrid, color: grid, style: "solid" },
      vertical: { show: canvas.verticalGrid, color: grid, style: "solid" },
    },
    candle: {
      type: CANDLE_TYPES[chartType],
      bar: {
        compareRule: symbol.compareToPreviousClose ? "previous_close" : "current_open",
        upColor: part(symbol.body.visible, symbol.body.up),
        downColor: part(symbol.body.visible, symbol.body.down),
        noChangeColor: part(symbol.body.visible, text),
        upBorderColor: part(symbol.border.visible, symbol.border.up),
        downBorderColor: part(symbol.border.visible, symbol.border.down),
        noChangeBorderColor: part(symbol.border.visible, text),
        upWickColor: part(symbol.wick.visible, symbol.wick.up),
        downWickColor: part(symbol.wick.visible, symbol.wick.down),
        noChangeWickColor: part(symbol.wick.visible, text),
      },
      area: {
        lineColor: symbol.lineColor,
        lineSize: 2,
        backgroundColor: [
          { offset: 0, color: line ? HIDDEN : alpha(symbol.lineColor, 0.02) },
          { offset: 1, color: line ? HIDDEN : alpha(symbol.lineColor, 0.28) },
        ],
        point: { show: false },
      },
      priceMark: {
        high: { show: scales.highLowMarks, color: text, textFamily: font },
        low: { show: scales.highLowMarks, color: text, textFamily: font },
        last: {
          show: scales.lastPriceLine || scales.lastPriceLabel,
          upColor: scales.lastPriceColor ?? symbol.body.up,
          downColor: scales.lastPriceColor ?? symbol.body.down,
          noChangeColor: scales.lastPriceColor ?? text,
          line: { show: scales.lastPriceLine },
          text: {
            show: scales.lastPriceLabel,
            family: font,
            size: 11,
            borderRadius: 3,
            ...(scales.lastPriceColor ? { color: readableOn(scales.lastPriceColor) } : {}),
          },
        },
      },
      tooltip: {
        title: { show: statusLine.title, color: text, family: font, size: 12, template: "{ticker} · {period}" },
        legend: { ...legend, template: candleLegend(appearance) },
      },
    },
    indicator: {
      bars: [{ upColor: alpha(symbol.body.up, 0.6), downColor: alpha(symbol.body.down, 0.6), noChangeColor: text }],
      tooltip: {
        showRule: statusLine.indicatorLegends ? "always" : "none",
        title: { color: text, family: font, size: 11, showParams: statusLine.indicatorArguments },
        legend,
      },
      lastValueMark: { show: false },
    },
    xAxis: axis,
    yAxis: axis,
    separator: { color: p.axis, activeBackgroundColor: alpha(symbol.lineColor, 0.15) },
    crosshair: {
      horizontal: { line: crosshairLine, text: crosshairText },
      vertical: { line: crosshairLine, text: crosshairText },
    },
    overlay: { text: { family: font, color: text } },
  };
}
