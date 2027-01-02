"use client";

import { useCallback } from "react";
import { useChartStore } from "@/features/chart/store/chart-store";
import type { MarketRequest } from "../schemas/market.schema";

export function useMarketRequest() {
  const instrument = useChartStore((state) => state.instrument);
  const build = useCallback(
    (question: string | null): MarketRequest => ({ symbol: instrument.symbol, assetClass: instrument.assetClass, question: question?.trim() || null }),
    [instrument],
  );
  return { symbol: instrument.symbol, build };
}
