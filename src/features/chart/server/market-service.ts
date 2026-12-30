import "server-only";
import { cacheLife } from "next/cache";
import { matchesQuery, normalizeQuery } from "../data/instrument-match";
import { INSTRUMENTS } from "../data/instruments";
import type {
  Candle,
  Instrument,
  MarketSourceId,
  Quote,
  Timeframe,
} from "../types/market";
import { fetchCandles } from "./candle-source";
import { fetchGateInstruments, fetchGateQuote } from "./gateio-source";
import { capture, type ApiResult } from "@/lib/server/api-result";
import { fetchTwelveDataQuote, searchTwelveData } from "./twelvedata-source";

export async function getHistoricalCandles(
  source: MarketSourceId,
  symbol: string,
  timeframe: Timeframe,
  endTime: number,
  limit: number,
): Promise<ApiResult<Candle[]>> {
  "use cache";
  const result = await capture(() => fetchCandles(source, symbol, timeframe, endTime, limit));
  if (result.ok) cacheLife("days");
  else cacheLife("seconds");
  return result;
}

export async function getLatestCandles(
  source: MarketSourceId,
  symbol: string,
  timeframe: Timeframe,
  limit: number,
): Promise<ApiResult<Candle[]>> {
  "use cache";
  const result = await capture(() => fetchCandles(source, symbol, timeframe, undefined, limit));
  if (!result.ok) cacheLife("seconds");
  else if (source === "gateio") cacheLife({ stale: 5, revalidate: 5, expire: 30 });
  else cacheLife({ stale: 20, revalidate: 20, expire: 60 });
  return result;
}

export async function getQuote(source: MarketSourceId, symbol: string): Promise<Quote | null> {
  "use cache";
  cacheLife(source === "gateio" ? { stale: 10, revalidate: 10, expire: 60 } : { stale: 60, revalidate: 60, expire: 300 });
  return source === "gateio" ? fetchGateQuote(symbol) : fetchTwelveDataQuote(symbol);
}

async function getCryptoInstruments(): Promise<Instrument[]> {
  "use cache";
  cacheLife("hours");
  return fetchGateInstruments();
}

async function searchTwelveDataCached(query: string): Promise<Instrument[]> {
  "use cache";
  cacheLife("days");
  return searchTwelveData(query);
}

function rank(query: string) {
  return (item: Instrument) => {
    const symbol = item.symbol.toUpperCase().replace("/", "");
    if (symbol === query) return 0;
    if (symbol.startsWith(query)) return 1;
    return 2;
  };
}

export async function searchInstruments(rawQuery: string): Promise<Instrument[]> {
  const query = normalizeQuery(rawQuery);
  const matches = (item: Instrument) => matchesQuery(item, query);

  if (query.length === 0) {
    return INSTRUMENTS;
  }

  const [crypto, external] = await Promise.all([
    getCryptoInstruments().catch(() => []),
    query.length >= 2 ? searchTwelveDataCached(rawQuery.trim()).catch(() => []) : [],
  ]);

  const seen = new Set<string>();
  const score = rank(query);
  return [...INSTRUMENTS.filter(matches), ...crypto.filter(matches), ...external]
    .filter((item) => {
      const key = `${item.source}:${item.symbol}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => score(a) - score(b))
    .slice(0, 60);
}
