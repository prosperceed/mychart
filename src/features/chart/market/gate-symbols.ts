import type { Timeframe } from "../types/market";

export const GATE_INTERVALS: Record<Timeframe, string> = {
  "1m": "1m",
  "5m": "5m",
  "15m": "15m",
  "30m": "30m",
  "1h": "1h",
  "4h": "4h",
  "1d": "1d",
  "1w": "7d",
  "1M": "30d",
};

export const toGatePair = (symbol: string) => symbol.replace("/", "_");
