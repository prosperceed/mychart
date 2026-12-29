export const TIMEFRAMES = [
  "1m",
  "5m",
  "15m",
  "30m",
  "1h",
  "4h",
  "1d",
  "1w",
  "1M",
] as const;

export type Timeframe = (typeof TIMEFRAMES)[number];

export type AssetClass =
  | "crypto"
  | "forex"
  | "stocks"
  | "indices"
  | "etf"
  | "commodities";

export type MarketSourceId = "gateio" | "twelvedata";

export interface Instrument {
  symbol: string;
  name: string;
  assetClass: AssetClass;
  source: MarketSourceId;
  exchange?: string;
  pricePrecision: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CandleRequest {
  symbol: string;
  source: MarketSourceId;
  timeframe: Timeframe;
  endTime?: number;
  limit?: number;
}

export interface Quote {
  symbol: string;
  last: number;
  changePercent: number;
}

export type Unsubscribe = () => void;

export interface MarketDataProvider {
  readonly id: string;
  getCandles(request: CandleRequest): Promise<Candle[]>;
  subscribe(
    request: Omit<CandleRequest, "endTime" | "limit">,
    onCandle: (candle: Candle) => void,
  ): Unsubscribe;
}

export const TIMEFRAME_MS: Record<Timeframe, number> = {
  "1m": 60_000,
  "5m": 300_000,
  "15m": 900_000,
  "30m": 1_800_000,
  "1h": 3_600_000,
  "4h": 14_400_000,
  "1d": 86_400_000,
  "1w": 604_800_000,
  "1M": 2_592_000_000,
};

export const TIMEFRAME_LABELS: Record<Timeframe, string> = {
  "1m": "1 minute",
  "5m": "5 minutes",
  "15m": "15 minutes",
  "30m": "30 minutes",
  "1h": "1 hour",
  "4h": "4 hours",
  "1d": "1 day",
  "1w": "1 week",
  "1M": "1 month",
};
