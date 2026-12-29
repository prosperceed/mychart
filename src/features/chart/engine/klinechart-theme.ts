import type { DeepPartial, Styles } from "klinecharts";
import type { ChartType, EngineTheme } from "../types/engine";

export const CHART_COLORS = {
  up: "#26a69a",
  down: "#ef5350",
  accent: "#63b56c",
};

const PALETTE: Record<EngineTheme, { grid: string; text: string; axis: string; crosshair: string; label: string; tooltipBg: string }> = {
  dark: {
    grid: "rgba(238, 242, 239, 0.05)",
    text: "#a6ada8",
    axis: "rgba(238, 242, 239, 0.1)",
    crosshair: "rgba(238, 242, 239, 0.35)",
    label: "#2a332d",
    tooltipBg: "rgba(18, 23, 20, 0.92)",
  },
  light: {
    grid: "rgba(17, 19, 18, 0.05)",
    text: "#4c524e",
    axis: "rgba(17, 19, 18, 0.12)",
    crosshair: "rgba(17, 19, 18, 0.35)",
    label: "#3b413d",
    tooltipBg: "rgba(255, 255, 255, 0.94)",
  },
};

export function alpha(hex: string, opacity: number): string {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function candleStyles(type: ChartType): DeepPartial<Styles["candle"]> {
  const kind = {
    candle: "candle_solid",
    hollow_candle: "candle_up_stroke",
    heikin_ashi: "candle_solid",
    bar: "ohlc",
    line: "area",
    area: "area",
  } as const;
  const isLine = type === "line";
  return {
    type: kind[type],
    area: {
      lineColor: CHART_COLORS.accent,
      lineSize: 2,
      backgroundColor: isLine
        ? [{ offset: 0, color: "rgba(0,0,0,0)" }, { offset: 1, color: "rgba(0,0,0,0)" }]
        : [
            { offset: 0, color: alpha(CHART_COLORS.accent, 0.02) },
            { offset: 1, color: alpha(CHART_COLORS.accent, 0.28) },
          ],
      point: { show: false },
    },
  };
}

export function buildStyles(theme: EngineTheme, type: ChartType, font: string): DeepPartial<Styles> {
  const p = PALETTE[theme];
  const bar = {
    upColor: CHART_COLORS.up,
    downColor: CHART_COLORS.down,
    noChangeColor: p.text,
    upBorderColor: CHART_COLORS.up,
    downBorderColor: CHART_COLORS.down,
    noChangeBorderColor: p.text,
    upWickColor: CHART_COLORS.up,
    downWickColor: CHART_COLORS.down,
    noChangeWickColor: p.text,
  };
  const axis = {
    axisLine: { color: p.axis },
    tickLine: { color: p.axis },
    tickText: { color: p.text, family: font, size: 11 },
  };
  const crosshairLine = { color: p.crosshair, dashedValue: [4, 4] };
  const crosshairText = { family: font, backgroundColor: p.label, borderColor: p.label, size: 11 };
  const legend = { color: p.text, family: font, size: 11 };

  return {
    grid: {
      horizontal: { color: p.grid, style: "solid" },
      vertical: { color: p.grid, style: "solid" },
    },
    candle: {
      ...candleStyles(type),
      bar,
      priceMark: {
        high: { color: p.text, textFamily: font },
        low: { color: p.text, textFamily: font },
        last: {
          upColor: CHART_COLORS.up,
          downColor: CHART_COLORS.down,
          noChangeColor: p.text,
          text: { family: font, size: 11, borderRadius: 3 },
        },
      },
      tooltip: {
        title: { show: true, color: p.text, family: font, size: 12, template: "{ticker} · {period}" },
        legend: {
          ...legend,
          template: ({ current }) => {
            const color =
              current && current.close < current.open ? CHART_COLORS.down : CHART_COLORS.up;
            const value = (text: string) => ({ text, color });
            return [
              { title: "O ", value: value("{open}") },
              { title: "H ", value: value("{high}") },
              { title: "L ", value: value("{low}") },
              { title: "C ", value: value("{close}") },
              { title: "", value: "{change}" },
              { title: "Vol ", value: "{volume}" },
            ];
          },
        },
      },
    },
    indicator: {
      bars: [{ upColor: alpha(CHART_COLORS.up, 0.6), downColor: alpha(CHART_COLORS.down, 0.6), noChangeColor: p.text }],
      tooltip: { title: { color: p.text, family: font, size: 11 }, legend },
      lastValueMark: { show: false },
    },
    xAxis: axis,
    yAxis: axis,
    separator: { color: p.axis, activeBackgroundColor: alpha(CHART_COLORS.accent, 0.15) },
    crosshair: {
      horizontal: { line: crosshairLine, text: crosshairText },
      vertical: { line: crosshairLine, text: crosshairText },
    },
    overlay: {
      point: {
        color: CHART_COLORS.accent,
        borderColor: alpha(CHART_COLORS.accent, 0.35),
        activeColor: CHART_COLORS.accent,
        activeBorderColor: alpha(CHART_COLORS.accent, 0.35),
      },
      line: { color: CHART_COLORS.accent },
      text: { family: font, color: p.text },
    },
  };
}
