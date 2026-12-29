import { z } from "zod";

const numeric = z.coerce.number().refine(Number.isFinite, "Expected a finite number");

export const gateCandleRowSchema = z
  .tuple([
    numeric,
    numeric,
    numeric,
    numeric,
    numeric,
    numeric,
    numeric,
  ])
  .rest(z.unknown())
  .transform(([time, , close, high, low, open, baseVolume]) => ({
    time: time * 1000,
    open,
    high,
    low,
    close,
    volume: baseVolume,
  }));

export const gateCandlesSchema = z.array(gateCandleRowSchema);

export const gateStreamCandleSchema = z
  .object({
    channel: z.literal("spot.candlesticks"),
    event: z.literal("update"),
    result: z.object({
      t: numeric,
      o: numeric,
      h: numeric,
      l: numeric,
      c: numeric,
      a: numeric,
      n: z.string(),
    }),
  })
  .transform(({ result }) => ({
    stream: result.n,
    candle: {
      time: result.t * 1000,
      open: result.o,
      high: result.h,
      low: result.l,
      close: result.c,
      volume: result.a,
    },
  }));

export const gateTickerSchema = z.array(
  z.object({
    currency_pair: z.string(),
    last: numeric,
    change_percentage: numeric,
  }),
);

export const gatePairsSchema = z.array(
  z.object({
    id: z.string(),
    base: z.string(),
    quote: z.string(),
    base_name: z.string().optional(),
    precision: z.number().int().nonnegative(),
    trade_status: z.string(),
  }),
);

export const twelveDataErrorSchema = z.object({
  status: z.literal("error"),
  code: z.number(),
  message: z.string(),
});

const twelveDataTime = z.string().transform((value) => {
  const iso = value.includes(" ") ? value.replace(" ", "T") : `${value}T00:00:00`;
  return Date.parse(`${iso}Z`);
});

export const twelveDataSeriesSchema = z.object({
  status: z.literal("ok"),
  values: z.array(
    z.object({
      datetime: twelveDataTime,
      open: numeric,
      high: numeric,
      low: numeric,
      close: numeric,
      volume: numeric.optional(),
    }),
  ),
});

export const twelveDataQuoteSchema = z.object({
  symbol: z.string(),
  close: numeric,
  percent_change: numeric,
});

export const twelveDataSearchSchema = z.object({
  data: z.array(
    z.object({
      symbol: z.string(),
      instrument_name: z.string(),
      exchange: z.string(),
      instrument_type: z.string(),
    }),
  ),
});
