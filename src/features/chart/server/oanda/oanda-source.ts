import "server-only";
import { fetchJson } from "@/lib/server/fetch-json";
import { toOandaInstrument } from "../../market/provider-routing";
import { oandaCandlesSchema, oandaErrorSchema, oandaInstrumentsSchema } from "../../schemas/oanda.schema";
import type { AssetClass, Candle, Instrument, Quote } from "../../types/market";
import { MarketDataError } from "../market-error";
import { getOandaConfig, type OandaConfig } from "./oanda-config";

export const OANDA_MAX_CANDLES = 5000;
const COMMODITY_CFDS = new Set(["BCO", "WTICO", "NATGAS", "XCU", "CORN", "SOYBN", "SUGAR", "WHEAT"]);

function requireConfig(): OandaConfig {
  const config = getOandaConfig();
  if (!config) throw new MarketDataError("OANDA is not set up on this server. Choose Twelve Data in chart settings.", 503);
  return config;
}

function upstreamError(body: unknown, symbol: string): MarketDataError {
  const parsed = oandaErrorSchema.safeParse(body);
  if (parsed.success && /authoriz|token/i.test(parsed.data.errorMessage)) {
    return new MarketDataError("OANDA rejected the API token. Check OANDA_API_TOKEN and OANDA_ENVIRONMENT.", 502);
  }
  if (parsed.success) return new MarketDataError(`OANDA has no data for ${symbol} on this account.`, 404);
  return new MarketDataError(`OANDA returned an unexpected response for ${symbol}.`, 502);
}

async function candles(symbol: string, params: Record<string, string>): Promise<Candle[]> {
  const config = requireConfig();
  const query = new URLSearchParams({
    price: "M",
    dailyAlignment: "0",
    alignmentTimezone: "UTC",
    weeklyAlignment: "Monday",
    ...params,
  });
  const path = `/v3/accounts/${config.accountId}/instruments/${toOandaInstrument(symbol)}/candles`;
  const body = await fetchJson(`${config.rest}${path}?${query}`, 8_000, config.headers);
  const parsed = oandaCandlesSchema.safeParse(body);
  if (!parsed.success) throw upstreamError(body, symbol);
  return parsed.data.candles.map((row) => ({
    time: row.time,
    open: row.mid.o,
    high: row.mid.h,
    low: row.mid.l,
    close: row.mid.c,
    volume: row.volume,
  }));
}

export function fetchOandaCandles(symbol: string, interval: string, endTime: number | undefined, limit: number) {
  const params: Record<string, string> = { granularity: interval, count: String(Math.min(limit, OANDA_MAX_CANDLES)) };
  if (endTime !== undefined) params.to = ((endTime - 1) / 1000).toFixed(3);
  return candles(symbol, params);
}

export async function fetchOandaQuote(symbol: string): Promise<Quote | null> {
  const [previous, current] = await candles(symbol, { granularity: "D", count: "2" });
  const latest = current ?? previous;
  if (!latest) return null;
  const base = current ? previous.close : latest.open;
  return { symbol, last: latest.close, changePercent: ((latest.close - base) / base) * 100 };
}

function assetClassOf(name: string, type: string): AssetClass {
  if (type === "CURRENCY") return "forex";
  if (type === "METAL" || COMMODITY_CFDS.has(name.split("_")[0] ?? "")) return "commodities";
  return "indices";
}

export async function fetchOandaInstruments(): Promise<Instrument[]> {
  const config = getOandaConfig();
  if (!config) return [];
  const body = await fetchJson(`${config.rest}/v3/accounts/${config.accountId}/instruments`, 15_000, config.headers);
  const parsed = oandaInstrumentsSchema.safeParse(body);
  if (!parsed.success) throw upstreamError(body, "the instrument list");
  return parsed.data.instruments.map((row) => ({
    symbol: row.name.replace("_", "/"),
    name: row.displayName,
    assetClass: assetClassOf(row.name, row.type),
    source: "oanda",
    exchange: "OANDA",
    pricePrecision: row.displayPrecision,
  }));
}
