"use client";

import { useEffect } from "react";
import { useChartStore } from "../store/chart-store";
import { useFeedStore } from "../store/feed-store";
import { chartTitle } from "./document-title";

export function useDocumentTitle() {
  const instrument = useChartStore((state) => state.instrument);
  const price = useFeedStore((state) => state.last?.close ?? null);

  useEffect(() => {
    document.title = chartTitle(instrument.symbol, price, instrument.pricePrecision);
  }, [instrument.symbol, instrument.pricePrecision, price]);

  useEffect(() => {
    const original = document.title;
    return () => {
      document.title = original;
    };
  }, []);
}
