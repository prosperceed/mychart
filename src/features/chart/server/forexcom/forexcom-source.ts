import "server-only";
import { forexComBarsSchema } from "../../schemas/forexcom.schema";
import type { Candle, Quote } from "../../types/market";
import { MarketDataError } from "../market-error";
import { marketIdFor } from "./forexcom-markets";
import { forexComGet } from "./forexcom-session";

export const FOREXCOM_MAX_CANDLES = 4000;

interface Bar {
  BarDate: number;
  Open: number;
  High: number;
  Low: number;
  Close: number;
}

const toCandle = (bar: Bar): Candle => ({ time: bar.BarDate, open: bar.Open, high: bar.High, low: bar.Low, close: bar.Close, volume: 0 });

async function bars(symbol: string, interval: string, count: number, endTime?: number): Promise<{ closed: Bar[]; partial: Bar | null }> {
  const [unit, span] = interval.split(":");
  const id = await marketIdFor(symbol);
  const params = new URLSearchParams({ interval: unit ?? "DAY", span: span ?? "1", priceType: "MID" });
  let path = `/TradingAPI/market/${id}/barhistory`;
  if (endTime === undefined) {
    params.set("PriceBars", String(count));
  } else {
    path = `/TradingAPI/market/${id}/barhistorybefore`;
    params.set("toTimestampUTC", String(Math.floor((endTime - 1) / 1000)));
    params.set("maxResults", String(count));
  }
  const parsed = forexComBarsSchema.safeParse(await forexComGet(path, params));
  if (!parsed.success) throw new MarketDataError(`FOREX.com returned an unexpected response for ${symbol}.`, 502);
  return { closed: parsed.data.PriceBars, partial: parsed.data.PartialPriceBar ?? null };
}

export async function fetchForexComCandles(symbol: string, interval: string, endTime: number | undefined, limit: number): Promise<Candle[]> {
  const { closed, partial } = await bars(symbol, interval, Math.min(limit, FOREXCOM_MAX_CANDLES), endTime);
  const all = endTime === undefined && partial ? [...closed, partial] : closed;
  const byTime = new Map(all.map((bar) => [bar.BarDate, toCandle(bar)]));
  return [...byTime.values()].sort((a, b) => a.time - b.time);
}

export async function fetchForexComQuote(symbol: string): Promise<Quote | null> {
  const { closed, partial } = await bars(symbol, "DAY:1", 2);
  const last = partial ?? closed.at(-1);
  const previous = partial ? closed.at(-1) : closed.at(-2);
  if (!last) return null;
  const base = previous?.Close ?? last.Open;
  return { symbol, last: last.Close, changePercent: base ? ((last.Close - base) / base) * 100 : 0 };
}
