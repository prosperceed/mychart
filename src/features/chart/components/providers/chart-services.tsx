"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { createMarketDataProvider, type ProviderRouting } from "../../market/market-provider";
import { createSyncedChartStorage } from "../../persistence/synced-chart-storage";
import { useAppearanceStore } from "../../store/appearance-store";
import type { ChartEngine } from "../../types/engine";
import type { MarketDataProvider, ProviderAvailability } from "../../types/market";
import type { ChartStorage } from "../../types/storage";

interface ChartServices {
  engine: ChartEngine | null;
  setEngine: (engine: ChartEngine | null) => void;
  provider: MarketDataProvider;
  routing: ProviderRouting;
  storage: ChartStorage;
}

interface ChartServicesProviderProps {
  userId: string;
  availability: ProviderAvailability;
  children: ReactNode;
}

const ChartServicesContext = createContext<ChartServices | null>(null);

export function ChartServicesProvider({ userId, availability, children }: ChartServicesProviderProps) {
  const [engine, setEngine] = useState<ChartEngine | null>(null);
  const choice = useAppearanceStore((state) => state.appearance.data.provider);
  const routing = useMemo(() => ({ choice, available: availability }), [choice, availability]);
  const provider = useMemo(() => createMarketDataProvider(routing), [routing]);
  const storage = useMemo(() => createSyncedChartStorage(userId), [userId]);
  const value = useMemo(
    () => ({ engine, setEngine, provider, routing, storage }),
    [engine, provider, routing, storage],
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
