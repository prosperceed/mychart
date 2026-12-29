import { z } from "zod";
import { CHART_TYPES, DRAWING_TOOLS } from "../types/engine";
import { INDICATOR_TYPES } from "../types/indicator";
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

export const sessionSchema = z.object({
  settings: chartSettingsSchema,
  watchlist: z.array(instrumentSchema).max(200),
});

export const drawingSchema = z.object({
  id: z.string().min(1).max(64),
  tool: z.enum(DRAWING_TOOLS),
  points: z
    .array(z.object({ time: z.number().finite(), price: z.number().finite() }))
    .max(2000),
  style: z.object({
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    lineWidth: z.number().min(1).max(8),
    dashed: z.boolean(),
    text: z.string().max(500).optional(),
  }),
});

export const drawingsSchema = z.array(drawingSchema).max(500);

export const savedLayoutSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(60),
  settings: chartSettingsSchema,
  updatedAt: z.number(),
});

export const savedLayoutsSchema = z.array(savedLayoutSchema).max(50);
