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
import { withCredits } from "./twelvedata-budget";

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

export async function fetchTwelveDataCandles(
  symbol: string,
  interval: string,
  endTime: number | undefined,
  limit: number,
): Promise<Candle[]> {
  const params = new URLSearchParams({
    symbol,
    interval,
    outputsize: String(Math.min(limit, TWELVE_DATA_MAX_CANDLES)),
    timezone: "UTC",
    order: "asc",
    apikey: getServerEnv().TWELVE_DATA_API_KEY,
  });
  if (endTime !== undefined) {
    params.set("end_date", new Date(endTime - 1000).toISOString().slice(0, 19).replace("T", " "));
  }
  const key = endTime === undefined ? `latest:${symbol}:${interval}:${limit}` : `history:${symbol}:${interval}:${endTime}:${limit}`;
  return withCredits(key, 1, "chart", async () => {
    const body = await fetchJson(`${BASE_URL}/time_series?${params}`);
    const parsed = twelveDataSeriesSchema.safeParse(body);
    if (!parsed.success) throw upstreamError(body, symbol);
    return parsed.data.values.map(toCandle);
  });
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
  return withCredits(`quote:${symbol}`, 1, "background", async () => {
    const parsed = twelveDataQuoteSchema.safeParse(await fetchJson(`${BASE_URL}/quote?${params}`));
    return parsed.success ? { symbol, last: parsed.data.close, changePercent: parsed.data.percent_change } : null;
  }).catch(() => null);
}

export async function searchTwelveData(query: string): Promise<Instrument[]> {
  const params = new URLSearchParams({ symbol: query, outputsize: "30" });
  const body = await withCredits(`search:${query}`, 1, "background", () => fetchJson(`${BASE_URL}/symbol_search?${params}`)).catch(() => null);
  const parsed = twelveDataSearchSchema.safeParse(body);
  if (!parsed.success) {
    return [];
  }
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
