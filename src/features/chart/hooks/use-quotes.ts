"use client";

import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";
import { useChartServices } from "../components/providers/chart-services";
import { requestQuotes } from "../market/api-client";
import { isMarketOpen } from "../market/market-hours";
import { routeItem } from "../market/provider-routing";
import type { Instrument, Quote } from "../types/market";

type QuoteItem = Pick<Instrument, "source" | "symbol"> & Partial<Pick<Instrument, "assetClass" | "exchange">>;

const OPEN_REFRESH_MS = 30_000;

function combine(results: Array<{ data?: Quote[]; isLoading: boolean }>) {
  return {
    data: new Map<string, Quote>(results.flatMap((result) => result.data ?? []).map((quote) => [quote.symbol, quote])),
    isLoading: results.some((result) => result.isLoading),
  };
}
const CLOSED_REFRESH_MS = 30 * 60_000;

export function useQuotes(instruments: QuoteItem[]) {
  const { routing } = useChartServices();
  const groups = useMemo(() => {
    const routed = instruments.map((item) => routeItem(item, routing.choice, routing.available));
    return [routed.filter((item) => isMarketOpen(item)), routed.filter((item) => !isMarketOpen(item))];
  }, [instruments, routing]);

  return useQueries({
    queries: groups.map((items, index) => ({
      queryKey: ["quotes", items.map((item) => `${item.source}:${item.symbol}`)],
      queryFn: () => requestQuotes(items),
      refetchInterval: index === 0 ? OPEN_REFRESH_MS : CLOSED_REFRESH_MS,
      staleTime: index === 0 ? OPEN_REFRESH_MS / 2 : CLOSED_REFRESH_MS,
      enabled: items.length > 0,
    })),
    combine,
  });
}
