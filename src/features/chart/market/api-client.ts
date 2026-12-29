import type { z } from "zod";
import {
  candlesResponseSchema,
  errorResponseSchema,
  quotesResponseSchema,
  searchResponseSchema,
} from "../schemas/market-query.schema";
import type { Candle, CandleRequest, Instrument, Quote } from "../types/market";

export class MarketRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "MarketRequestError";
  }
}

async function getJson<S extends z.ZodType>(
  path: string,
  params: Record<string, string>,
  schema: S,
  signal?: AbortSignal,
): Promise<z.infer<S>> {
  const response = await fetch(`${path}?${new URLSearchParams(params)}`, { signal });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = errorResponseSchema.safeParse(body);
    throw new MarketRequestError(
      parsed.success ? parsed.data.error : "Market data is unavailable right now.",
      response.status,
    );
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new MarketRequestError("Market data arrived in an unexpected format.", 502);
  }
  return parsed.data;
}

export async function requestCandles(request: CandleRequest): Promise<Candle[]> {
  const params: Record<string, string> = {
    source: request.source,
    symbol: request.symbol,
    timeframe: request.timeframe,
    limit: String(request.limit ?? 500),
  };
  if (request.endTime !== undefined) {
    params.end = String(request.endTime);
  }
  const body = await getJson("/api/market/candles", params, candlesResponseSchema);
  return body.candles;
}

export async function requestQuotes(
  instruments: Array<Pick<Instrument, "source" | "symbol">>,
): Promise<Quote[]> {
  if (instruments.length === 0) {
    return [];
  }
  const items = instruments.map((item) => `${item.source}:${item.symbol}`).join(",");
  const body = await getJson("/api/market/quotes", { items }, quotesResponseSchema);
  return body.quotes;
}

export async function requestInstruments(
  query: string,
  signal?: AbortSignal,
): Promise<Instrument[]> {
  const body = await getJson("/api/market/search", { q: query }, searchResponseSchema, signal);
  return body.instruments;
}
