export const TIMEFRAMES = [
  "1m",
  "2m",
  "3m",
  "5m",
  "10m",
  "15m",
  "30m",
  "45m",
  "1h",
  "2h",
  "3h",
  "4h",
  "6h",
  "8h",
  "12h",
  "1d",
  "3d",
  "1w",
  "1M",
  "3M",
  "6M",
  "12M",
] as const;

export type Timeframe = (typeof TIMEFRAMES)[number];

export type AssetClass =
  | "crypto"
  | "forex"
  | "stocks"
  | "indices"
  | "etf"
  | "commodities";

export type MarketSourceId = "gateio" | "twelvedata" | "oanda" | "forexcom";

export type ProviderChoice = "auto" | "oanda" | "forexcom" | "twelvedata";

export interface ProviderAvailability {
  oanda: boolean;
  forexcom: boolean;
}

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
    instrument: Instrument,
    timeframe: Timeframe,
    onCandle: (candle: Candle) => void,
    last?: Candle | null,
  ): Unsubscribe;
}
