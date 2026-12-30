import "server-only";
import { getServerEnv } from "@/lib/env";
import {
  twelveDataErrorSchema,
  twelveDataQuoteSchema,
  twelveDataSearchSchema,
  twelveDataSeriesSchema,
} from "../schemas/upstream.schema";
import type { AssetClass, Candle, Instrument, Quote } from "../types/market";
import { fetchJson } from "@/lib/server/fetch-json";
import { MarketDataError } from "./market-error";
import { z } from "zod";
import { candleSchema, instrumentSchema } from "../schemas/market-query.schema";
import { withCredits } from "./twelvedata-budget";
import { HISTORY_FRESHNESS, latestFreshness, latestWindow, QUOTE_FRESHNESS, SEARCH_FRESHNESS } from "./twelvedata-freshness";

const BASE_URL = "https://api.twelvedata.com";

export const TWELVE_DATA_MAX_CANDLES = 5000;

const ASSET_CLASSES: Record<string, AssetClass> = {
  "Physical Currency": "forex",
  "Common Stock": "stocks",
  ETF: "etf",
  Index: "indices",
  Commodity: "commodities",
};

function upstreamError(body: unknown, symbol: string): MarketDataError {
  const parsed = twelveDataErrorSchema.safeParse(body);
  if (!parsed.success) {
    return new MarketDataError(`Twelve Data returned an unexpected response for ${symbol}.`, 502);
  }
  if (parsed.data.code === 401 || parsed.data.code === 403) {
    return new MarketDataError(
      `${symbol} needs your own Twelve Data API key. The demo key only covers EUR/USD, USD/JPY, AAPL, QQQ and BTC/USD.`,
      403,
    );
  }
  if (parsed.data.code === 429) {
    return new MarketDataError("Twelve Data's request limit is reached. Try again in a minute.", 429);
  }
  return new MarketDataError(`Twelve Data has no data for ${symbol}.`, 404);
}

const candlesPayload = z.array(candleSchema);
const quotePayload = z.object({ quote: z.object({ symbol: z.string(), last: z.number(), changePercent: z.number() }).nullable() });
const searchPayload = z.array(instrumentSchema);
const parseWith = <S extends z.ZodType>(schema: S) => (payload: unknown): z.infer<S> | null => {
  const parsed = schema.safeParse(payload);
  return parsed.success ? parsed.data : null;
};

async function requestSeries(symbol: string, interval: string, outputsize: number, endTime?: number): Promise<Candle[]> {
  const params = new URLSearchParams({
    symbol,
    interval,
    outputsize: String(Math.min(outputsize, TWELVE_DATA_MAX_CANDLES)),
    timezone: "UTC",
    order: "asc",
    apikey: getServerEnv().TWELVE_DATA_API_KEY,
  });
  if (endTime !== undefined) {
    params.set("end_date", new Date(endTime - 1000).toISOString().slice(0, 19).replace("T", " "));
  }
  const body = await fetchJson(`${BASE_URL}/time_series?${params}`);
  const parsed = twelveDataSeriesSchema.safeParse(body);
  if (!parsed.success) throw upstreamError(body, symbol);
  return parsed.data.values.map(toCandle);
}

export async function fetchTwelveDataCandles(
  symbol: string,
  interval: string,
  endTime: number | undefined,
  limit: number,
): Promise<Candle[]> {
  if (endTime !== undefined) {
    return withCredits(`history:${symbol}:${interval}:${endTime}:${limit}`, HISTORY_FRESHNESS, "chart", parseWith(candlesPayload), () =>
      requestSeries(symbol, interval, limit, endTime),
    );
  }
  const window = latestWindow(limit);
  const candles = await withCredits(`latest:${symbol}:${interval}:${window}`, latestFreshness(interval), "chart", parseWith(candlesPayload), () =>
    requestSeries(symbol, interval, window),
  );
  return candles.slice(-limit);
}

function toCandle(row: { datetime: number; open: number; high: number; low: number; close: number; volume?: number }): Candle {
  return {
    time: row.datetime,
    open: row.open,
    high: row.high,
    low: row.low,
    close: row.close,
    volume: row.volume ?? 0,
  };
}

export async function fetchTwelveDataQuote(symbol: string): Promise<Quote | null> {
  const params = new URLSearchParams({ symbol, apikey: getServerEnv().TWELVE_DATA_API_KEY });
  const result = await withCredits(`quote:${symbol}`, QUOTE_FRESHNESS, "background", parseWith(quotePayload), async () => {
    const body = await fetchJson(`${BASE_URL}/quote?${params}`);
    throwIfLimited(body);
    const parsed = twelveDataQuoteSchema.safeParse(body);
    return { quote: parsed.success ? { symbol, last: parsed.data.close, changePercent: parsed.data.percent_change } : null };
  }).catch(() => null);
  return result?.quote ?? null;
}

export async function searchTwelveData(query: string): Promise<Instrument[]> {
  const params = new URLSearchParams({ symbol: query, outputsize: "30" });
  const found = await withCredits(`search:${query.toUpperCase()}`, SEARCH_FRESHNESS, "background", parseWith(searchPayload), async () =>
    toInstruments(await fetchJson(`${BASE_URL}/symbol_search?${params}`)),
  ).catch(() => []);
  return found;
}

function throwIfLimited(body: unknown) {
  const error = twelveDataErrorSchema.safeParse(body);
  if (error.success && error.data.code === 429) throw new MarketDataError("Twelve Data's request limit is reached. Try again in a minute.", 429);
}

function toInstruments(body: unknown): Instrument[] {
  throwIfLimited(body);
  const parsed = twelveDataSearchSchema.safeParse(body);
  if (!parsed.success) throw new MarketDataError("Twelve Data search returned an unexpected response.", 502);
  return parsed.data.data.flatMap((row): Instrument[] => {
    const assetClass = ASSET_CLASSES[row.instrument_type];
    if (!assetClass) {
      return [];
    }
    return [
      {
        symbol: row.symbol,
        name: row.instrument_name,
        assetClass,
        source: "twelvedata",
        exchange: row.exchange,
        pricePrecision: assetClass === "forex" ? (row.symbol.includes("JPY") ? 3 : 5) : 2,
      },
    ];
  });
}
