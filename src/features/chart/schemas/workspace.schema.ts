import { z } from "zod";
import { CHART_TYPES, DEFAULT_DRAWING_STYLE, DRAWING_TOOLS } from "../types/engine";
import { INDICATOR_TYPES } from "../types/indicator";
import { DEFAULT_APPEARANCE } from "../types/appearance";
import { DEFAULT_FAVOURITE_TIMEFRAMES } from "../market/timeframes";
import { TIMEFRAMES } from "../types/market";
import { instrumentSchema } from "./market-query.schema";

export const indicatorInstanceSchema = z.object({
  id: z.string().min(1).max(64),
  type: z.enum(INDICATOR_TYPES),
  params: z.record(z.string(), z.number().finite()),
  visible: z.boolean(),
});

export const chartSettingsSchema = z.object({
  instrument: instrumentSchema,
  timeframe: z.enum(TIMEFRAMES),
  chartType: z.enum(CHART_TYPES),
  priceScale: z.enum(["normal", "log", "percent"]),
  timezone: z.string().min(1).max(64),
  indicators: z.array(indicatorInstanceSchema).max(20),
});

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const partColors = z.object({ visible: z.boolean(), up: hexColor, down: hexColor });

export const appearanceSchema = z.object({
  symbol: z.object({
    body: partColors,
    border: partColors,
    wick: partColors,
    compareToPreviousClose: z.boolean(),
    lineColor: hexColor,
  }),
  statusLine: z.object({
    title: z.boolean(),
    ohlc: z.boolean(),
    change: z.boolean(),
    volume: z.boolean(),
    indicatorLegends: z.boolean(),
    indicatorArguments: z.boolean(),
  }),
  scales: z.object({
    lastPriceLine: z.boolean(),
    lastPriceLabel: z.boolean(),
    lastPriceColor: hexColor.nullable().default(null),
    highLowMarks: z.boolean(),
    position: z.enum(["left", "right"]),
  }),
  canvas: z.object({
    background: z.enum(["theme", "solid", "gradient"]),
    backgroundColor: hexColor,
    backgroundColor2: hexColor,
    verticalGrid: z.boolean(),
    horizontalGrid: z.boolean(),
    gridColor: hexColor.nullable(),
    crosshairColor: hexColor.nullable(),
    crosshairDashed: z.boolean(),
    textColor: hexColor.nullable(),
    watermark: z.boolean(),
  }),
  alerts: z.object({ lineColor: hexColor, sound: z.boolean(), browserNotification: z.boolean() }),
  data: z.object({ provider: z.enum(["auto", "oanda", "forexcom", "twelvedata"]) }).catch(DEFAULT_APPEARANCE.data),
});

export const sessionSchema = z.object({
  settings: chartSettingsSchema,
  watchlist: z.array(instrumentSchema).max(200),
  appearance: appearanceSchema.catch(DEFAULT_APPEARANCE),
  favouriteTimeframes: z.array(z.enum(TIMEFRAMES)).max(TIMEFRAMES.length).catch(DEFAULT_FAVOURITE_TIMEFRAMES),
});

export const alertsSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(64),
      source: z.enum(["gateio", "twelvedata", "oanda", "forexcom"]),
      symbol: z.string().min(1).max(32),
      price: z.number().finite().positive(),
      condition: z.enum(["crossing", "crossing_up", "crossing_down"]),
      message: z.string().max(200),
      active: z.boolean(),
      createdAt: z.number(),
      triggeredAt: z.number().nullable(),
    }),
  )
  .max(200);

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const d = DEFAULT_DRAWING_STYLE;

export const drawingStyleSchema = z.preprocess(
  (value) => {
    if (typeof value !== "object" || value === null || !("dashed" in value) || "lineStyle" in value) {
      return value;
    }
    return { ...value, lineStyle: value.dashed === true ? "dashed" : "solid" };
  },
  z.object({
    color: hex,
    lineWidth: z.number().min(1).max(8),
    lineStyle: z.enum(["solid", "dashed", "dotted"]).default(d.lineStyle),
    extendLeft: z.boolean().default(d.extendLeft),
    extendRight: z.boolean().default(d.extendRight),
    arrowStart: z.boolean().default(d.arrowStart),
    arrowEnd: z.boolean().default(d.arrowEnd),
    fill: z.boolean().default(d.fill),
    fillColor: hex.default(d.fillColor),
    fillOpacity: z.number().min(0).max(1).default(d.fillOpacity),
    gradient: z.boolean().default(d.gradient),
    gradientColor: hex.default(d.gradientColor),
    targetColor: hex.default(d.targetColor),
    stopColor: hex.default(d.stopColor),
    text: z.string().max(500).default(d.text),
    textColor: hex.default(d.textColor),
    fontSize: z.number().min(8).max(48).default(d.fontSize),
    bold: z.boolean().default(d.bold),
    italic: z.boolean().default(d.italic),
    textAlign: z.enum(["left", "center", "right"]).default(d.textAlign),
    textVerticalAlign: z.enum(["top", "middle", "bottom"]).default(d.textVerticalAlign),
  }),
);

const keepLegacyArrowHead = (value: unknown) => {
  if (typeof value !== "object" || value === null || !("tool" in value) || value.tool !== "arrow") return value;
  const style = "style" in value ? value.style : null;
  if (typeof style !== "object" || style === null || "arrowEnd" in style) return value;
  return { ...value, style: { ...style, arrowEnd: true } };
};

export const drawingSchema = z.preprocess(keepLegacyArrowHead, z.object({
  id: z.string().min(1).max(64),
  tool: z.enum(DRAWING_TOOLS),
  points: z
    .array(z.object({ time: z.number().finite(), price: z.number().finite() }))
    .max(2000),
  style: drawingStyleSchema,
}));

export const drawingsSchema = z.array(drawingSchema).max(500);

export const savedLayoutSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(60),
  settings: chartSettingsSchema,
  updatedAt: z.number(),
});

export const savedLayoutsSchema = z.array(savedLayoutSchema).max(50);
