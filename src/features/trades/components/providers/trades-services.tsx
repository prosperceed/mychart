"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createLocalTradesRepository } from "../../persistence/local-trades-repository";
import type { TradesRepository } from "../../types/trade";

const TradesServicesContext = createContext<TradesRepository | null>(null);

export function TradesServicesProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const repository = useMemo(() => createLocalTradesRepository(userId), [userId]);
  return <TradesServicesContext.Provider value={repository}>{children}</TradesServicesContext.Provider>;
}

export function useTradesRepository(): TradesRepository {
  const repository = useContext(TradesServicesContext);
  if (!repository) throw new Error("useTradesRepository must be used inside TradesServicesProvider");
  return repository;
}
