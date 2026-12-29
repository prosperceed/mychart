import { registerIndicator, type IndicatorFigure, type KLineData } from "klinecharts";
import { INDICATORS } from "../indicators/catalog";
import {
  INDICATOR_TYPES,
  type IndicatorOutput,
  type IndicatorType,
} from "../types/indicator";
import type { Candle } from "../types/market";
import { alpha, CHART_COLORS } from "./klinechart-theme";

type Row = Record<string, number>;
export interface IndicatorExtend {
  colors: Record<string, string>;
}

export const indicatorName = (type: IndicatorType) => `mc_${type}`;

const toCandle = (bar: KLineData): Candle => ({
  time: bar.timestamp,
  open: bar.open,
  high: bar.high,
  low: bar.low,
  close: bar.close,
  volume: bar.volume ?? 0,
});

function histogramColor(current: number, previous: number | undefined): string {
  const rising = previous === undefined || current >= previous;
  if (current >= 0) {
    return rising ? CHART_COLORS.up : alpha(CHART_COLORS.up, 0.45);
  }
  return rising ? alpha(CHART_COLORS.down, 0.45) : CHART_COLORS.down;
}

function toFigure(output: IndicatorOutput, single: boolean): IndicatorFigure<Row> {
  const title = single ? "" : `${output.label}: `;
  if (output.kind === "line") {
    return {
      key: output.key,
      title,
      type: "line",
      styles: ({ indicator }) => ({
        color: (indicator.extendData as IndicatorExtend | null)?.colors[output.key] ?? output.color,
      }),
    };
  }
  return {
    key: output.key,
    title,
    type: "bar",
    baseValue: 0,
    styles: ({ data }) => {
      const current = data.current?.[output.key] ?? 0;
      const color =
        output.kind === "volume"
          ? alpha((data.current?.direction ?? 1) >= 0 ? CHART_COLORS.up : CHART_COLORS.down, 0.5)
          : histogramColor(current, data.prev?.[output.key]);
      return { style: "fill", color, borderColor: color };
    },
  };
}

let registered = false;

export function registerChartIndicators() {
  if (registered) return;
  registered = true;

  for (const type of INDICATOR_TYPES) {
    const definition = INDICATORS[type];
    registerIndicator<Row, number, IndicatorExtend>({
      name: indicatorName(type),
      shortName: type === "BOLL" ? "BB" : type,
      series: definition.placement === "overlay" ? "price" : type === "VOL" ? "volume" : "normal",
      precision: 2,
      minValue: definition.levels ? 0 : null,
      maxValue: definition.levels ? 100 : null,
      calcParams: definition.params.map((param) => param.defaultValue),
      figures: definition.outputs.map((output) => toFigure(output, definition.outputs.length === 1)),
      calc: (dataList, indicator) => {
        const bars = dataList.map(toCandle);
        const params = Object.fromEntries(
          definition.params.map((param, i) => [param.key, indicator.calcParams[i] ?? param.defaultValue]),
        );
        const series = definition.compute(bars, params);
        return bars.map((bar, i) => {
          const row: Row = { direction: bar.close >= bar.open ? 1 : -1 };
          for (const output of definition.outputs) {
            const value = series[output.key]?.[i];
            if (value !== null && value !== undefined) row[output.key] = value;
          }
          return row;
        });
      },
      draw: ({ ctx, bounding, yAxis }) => {
        for (const level of definition.levels ?? []) {
          const y = Math.round(yAxis.convertToPixel(level)) + 0.5;
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "rgba(128, 128, 128, 0.45)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(bounding.width, y);
          ctx.stroke();
          ctx.restore();
        }
        return false;
      },
    });
  }
}
