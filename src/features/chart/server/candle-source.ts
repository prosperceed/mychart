import "server-only";
import { aggregateCandles } from "../market/resample";
import { resolveTimeframe } from "../market/timeframes";
import type { Candle, MarketSourceId, Timeframe } from "../types/market";
import { fetchGateCandles, GATE_MAX_CANDLES } from "./gateio-source";
import { MarketDataError } from "./market-error";
import { fetchForexComCandles, FOREXCOM_MAX_CANDLES } from "./forexcom/forexcom-source";
import { fetchOandaCandles, OANDA_MAX_CANDLES } from "./oanda/oanda-source";
import { fetchTwelveDataCandles, TWELVE_DATA_MAX_CANDLES } from "./twelvedata-source";

const FETCHERS = {
  gateio: { fetch: fetchGateCandles, max: GATE_MAX_CANDLES },
  twelvedata: { fetch: fetchTwelveDataCandles, max: TWELVE_DATA_MAX_CANDLES },
  oanda: { fetch: fetchOandaCandles, max: OANDA_MAX_CANDLES },
  forexcom: { fetch: fetchForexComCandles, max: FOREXCOM_MAX_CANDLES },
} satisfies Record<MarketSourceId, unknown>;

export async function fetchCandles(
  source: MarketSourceId,
  symbol: string,
  timeframe: Timeframe,
  endTime: number | undefined,
  limit: number,
): Promise<Candle[]> {
  let resolved;
  try {
    resolved = resolveTimeframe(source, timeframe);
  } catch {
    throw new MarketDataError(`${timeframe} candles are not available for ${symbol}.`, 400);
  }
  const { fetch, max } = FETCHERS[source];
  const baseLimit = Math.min(max, limit * resolved.factor + resolved.factor);
  const base = await fetch(symbol, resolved.interval, endTime, baseLimit);
  if (!resolved.mode) return base;
  return aggregateCandles(base, resolved.mode, resolved.factor).slice(-limit);
}
