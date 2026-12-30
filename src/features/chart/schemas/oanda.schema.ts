import { z } from "zod";

const price = z.coerce.number().finite().positive();
const unixMs = z.string().transform((value, context) => {
  const ms = Math.round(Number(value) * 1000);
  if (!Number.isFinite(ms)) context.addIssue({ code: "custom", message: "Invalid time" });
  return ms;
});

export const oandaCandlesSchema = z.object({
  candles: z.array(
    z.object({
      time: unixMs,
      volume: z.number().nonnegative(),
      complete: z.boolean(),
      mid: z.object({ o: price, h: price, l: price, c: price }),
    }),
  ),
});

export const oandaErrorSchema = z.object({ errorMessage: z.string() });

export const oandaInstrumentsSchema = z.object({
  instruments: z.array(
    z.object({
      name: z.string().regex(/^[A-Z0-9]+_[A-Z0-9]+$/),
      type: z.string(),
      displayName: z.string(),
      displayPrecision: z.number().int().min(0).max(12),
    }),
  ),
});

const level = z.object({ price });

export const oandaStreamLineSchema = z.union([
  z.object({ type: z.literal("HEARTBEAT"), time: z.string() }),
  z.object({
    type: z.literal("PRICE").optional(),
    instrument: z.string(),
    time: unixMs,
    bids: z.array(level).min(1),
    asks: z.array(level).min(1),
  }),
]);
