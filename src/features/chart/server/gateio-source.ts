import "server-only";
import {
  gateCandlesSchema,
  gatePairsSchema,
  gateTickerSchema,
} from "../schemas/upstream.schema";
import { toGatePair } from "../market/gate-symbols";
import type { Candle, Instrument, Quote } from "../types/market";
import { fetchJson } from "@/lib/server/fetch-json";
import { MarketDataError } from "./market-error";

const BASE_URL = "https://api.gateio.ws/api/v4/spot";
const MAX_LIMIT = 1000;

export const GATE_MAX_CANDLES = MAX_LIMIT;

export async function fetchGateCandles(
  symbol: string,
  interval: string,
  endTime: number | undefined,
  limit: number,
): Promise<Candle[]> {
  const params = new URLSearchParams({
    currency_pair: toGatePair(symbol),
    interval,
    limit: String(Math.min(limit, MAX_LIMIT)),
  });
  if (endTime !== undefined) {
    params.set("to", String(Math.floor(endTime / 1000) - 1));
  }
  const body = await fetchJson(`${BASE_URL}/candlesticks?${params}`);
  const parsed = gateCandlesSchema.safeParse(body);
  if (!parsed.success) {
    throw new MarketDataError(`Gate.io has no candles for ${symbol}.`, 404);
  }
  return parsed.data;
}

export async function fetchGateQuote(symbol: string): Promise<Quote | null> {
  const body = await fetchJson(
    `${BASE_URL}/tickers?currency_pair=${encodeURIComponent(toGatePair(symbol))}`,
  );
  const parsed = gateTickerSchema.safeParse(body);
  const ticker = parsed.success ? parsed.data[0] : undefined;
  return ticker
    ? { symbol, last: ticker.last, changePercent: ticker.change_percentage }
    : null;
}

export async function fetchGateInstruments(): Promise<Instrument[]> {
  const body = await fetchJson(`${BASE_URL}/currency_pairs`, 15_000);
  const parsed = gatePairsSchema.safeParse(body);
  if (!parsed.success) {
    return [];
  }
  return parsed.data
    .filter((pair) => pair.trade_status === "tradable" && pair.quote === "USDT")
    .map((pair) => ({
      symbol: `${pair.base}/${pair.quote}`,
      name: pair.base_name ? `${pair.base_name} / Tether` : `${pair.base} / Tether`,
      assetClass: "crypto",
      source: "gateio",
      exchange: "Gate.io",
      pricePrecision: pair.precision,
    }));
}
