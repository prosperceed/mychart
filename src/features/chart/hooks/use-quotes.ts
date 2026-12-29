"use client";

import { useQuery } from "@tanstack/react-query";
import { requestQuotes } from "../market/api-client";
import type { Instrument, Quote } from "../types/market";

export function useQuotes(instruments: Array<Pick<Instrument, "source" | "symbol">>) {
  const key = instruments.map((item) => `${item.source}:${item.symbol}`);
  return useQuery({
    queryKey: ["quotes", key],
    queryFn: () => requestQuotes(instruments),
    refetchInterval: 30_000,
    staleTime: 15_000,
    select: (quotes: Quote[]) => new Map(quotes.map((quote) => [quote.symbol, quote])),
  });
}
