"use client";

import { useMemo, useState } from "react";
import { usePerformanceData } from "@/features/analytics/hooks/use-performance-data";
import { useChartStore } from "@/features/chart/store/chart-store";

export function useAssistantScope() {
  const { account, results, loading } = usePerformanceData();
  const timezone = useChartStore((state) => state.timezone);
  const [now] = useState(() => Date.now());
  const scope = useMemo(
    () => (account ? { results, currency: account.baseCurrency, timezone, now } : null),
    [account, results, timezone, now],
  );
  return { scope, loading };
}
