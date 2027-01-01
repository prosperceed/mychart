import { z } from "zod";
import { TIMEFRAMES } from "../types/market";

export const marketSourceSchema = z.enum(["gateio", "twelvedata", "oanda", "forexcom"]);

export const symbolSchema = z
  .string()
  .trim()
  .min(1)
  .max(32)
  .regex(/^[A-Za-z0-9./_-]+$/, "Invalid symbol");

export const candlesQuerySchema = z.object({
  source: marketSourceSchema,
  symbol: symbolSchema,
  timeframe: z.enum(TIMEFRAMES),
  end: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(1000).default(500),
});

export const quotesQuerySchema = z.object({
  items: z
    .string()
    .transform((value) => value.split(",").filter(Boolean))
    .pipe(
      z
        .array(
          z
            .string()
            .transform((entry) => {
              const [source, ...rest] = entry.split(":");
              return { source, symbol: rest.join(":") };
            })
            .pipe(z.object({ source: marketSourceSchema, symbol: symbolSchema })),
        )
        .max(40),
    ),
});

export const searchQuerySchema = z.object({
  q: z.string().trim().max(40).default(""),
});

export const candleSchema = z.object({
  time: z.number(),
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number(),
  volume: z.number(),
});

export const instrumentSchema = z.object({
  symbol: symbolSchema,
  name: z.string(),
  assetClass: z.enum(["crypto", "forex", "stocks", "indices", "etf", "commodities"]),
  source: marketSourceSchema,
  exchange: z.string().optional(),
  pricePrecision: z.number().int().min(0).max(12),
});

export const candlesResponseSchema = z.object({ candles: z.array(candleSchema) });

export const quotesResponseSchema = z.object({
  quotes: z.array(
    z.object({ symbol: z.string(), last: z.number(), changePercent: z.number() }),
  ),
});

export const searchResponseSchema = z.object({ instruments: z.array(instrumentSchema) });

export const errorResponseSchema = z.object({ error: z.string() });
