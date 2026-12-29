"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { createMarketDataProvider } from "../../market/market-provider";
import { createLocalChartStorage } from "../../persistence/local-chart-storage";
import type { ChartEngine } from "../../types/engine";
import type { MarketDataProvider } from "../../types/market";
import type { ChartStorage } from "../../types/storage";

interface ChartServices {
  engine: ChartEngine | null;
  setEngine: (engine: ChartEngine | null) => void;
  provider: MarketDataProvider;
  storage: ChartStorage;
}

const ChartServicesContext = createContext<ChartServices | null>(null);

export function ChartServicesProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [engine, setEngine] = useState<ChartEngine | null>(null);
  const provider = useMemo(() => createMarketDataProvider(), []);
  const storage = useMemo(() => createLocalChartStorage(userId), [userId]);
  const value = useMemo(
    () => ({ engine, setEngine, provider, storage }),
    [engine, provider, storage],
  );
  return <ChartServicesContext.Provider value={value}>{children}</ChartServicesContext.Provider>;
}

export function useChartServices(): ChartServices {
  const services = useContext(ChartServicesContext);
  if (!services) {
    throw new Error("useChartServices must be used inside ChartServicesProvider");
  }
  return services;
}
