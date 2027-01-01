import type { AssetClass, Instrument } from "../types/market";

const crypto = (base: string, name: string, pricePrecision: number): Instrument => ({
  symbol: `${base}/USDT`,
  name: `${name} / Tether`,
  assetClass: "crypto",
  source: "gateio",
  exchange: "Gate.io",
  pricePrecision,
});

const twelve = (
  symbol: string,
  name: string,
  assetClass: AssetClass,
  pricePrecision: number,
  exchange?: string,
): Instrument => ({ symbol, name, assetClass, source: "twelvedata", exchange, pricePrecision });

export const INSTRUMENTS: Instrument[] = [
  crypto("BTC", "Bitcoin", 1),
  crypto("ETH", "Ethereum", 2),
  crypto("SOL", "Solana", 2),
  crypto("XRP", "XRP", 4),
  crypto("BNB", "BNB", 2),
  crypto("DOGE", "Dogecoin", 5),
  twelve("EUR/USD", "Euro / US Dollar", "forex", 5, "Forex"),
  twelve("GBP/USD", "British Pound / US Dollar", "forex", 5, "Forex"),
  twelve("USD/JPY", "US Dollar / Japanese Yen", "forex", 3, "Forex"),
  twelve("AUD/USD", "Australian Dollar / US Dollar", "forex", 5, "Forex"),
  twelve("USD/CAD", "US Dollar / Canadian Dollar", "forex", 5, "Forex"),
  twelve("USD/CHF", "US Dollar / Swiss Franc", "forex", 5, "Forex"),
  twelve("NZD/USD", "New Zealand Dollar / US Dollar", "forex", 5, "Forex"),
  twelve("EUR/GBP", "Euro / British Pound", "forex", 5, "Forex"),
  twelve("GBP/JPY", "British Pound / Japanese Yen", "forex", 3, "Forex"),
  twelve("XAU/USD", "Gold Spot / US Dollar", "commodities", 2, "Spot"),
  twelve("XAG/USD", "Silver Spot / US Dollar", "commodities", 3, "Spot"),
  twelve("WTI/USD", "Crude Oil WTI Spot", "commodities", 2, "Spot"),
  twelve("GDAXI", "DAX Performance Index", "indices", 2, "XETR"),
  twelve("FTSE", "FTSE 100", "indices", 2, "LSE"),
  twelve("FCHI", "CAC 40", "indices", 2, "Euronext"),
  twelve("N225", "Nikkei 225", "indices", 2, "JPX"),
  twelve("SPY", "SPDR S&P 500 ETF", "etf", 2, "NYSE"),
  twelve("QQQ", "Invesco QQQ (Nasdaq-100) ETF", "etf", 2, "NASDAQ"),
  twelve("DIA", "SPDR Dow Jones Industrial Average ETF", "etf", 2, "NYSE"),
  twelve("AAPL", "Apple Inc.", "stocks", 2, "NASDAQ"),
  twelve("MSFT", "Microsoft Corporation", "stocks", 2, "NASDAQ"),
  twelve("NVDA", "NVIDIA Corporation", "stocks", 2, "NASDAQ"),
  twelve("TSLA", "Tesla, Inc.", "stocks", 2, "NASDAQ"),
  twelve("AMZN", "Amazon.com, Inc.", "stocks", 2, "NASDAQ"),
  twelve("GOOGL", "Alphabet Inc.", "stocks", 2, "NASDAQ"),
  twelve("META", "Meta Platforms, Inc.", "stocks", 2, "NASDAQ"),
];

export const DEFAULT_INSTRUMENT = INSTRUMENTS[0];

export const DEFAULT_WATCHLIST: Instrument[] = [
  "BTC/USDT",
  "ETH/USDT",
  "SOL/USDT",
  "EUR/USD",
  "USD/JPY",
  "XAU/USD",
  "QQQ",
  "AAPL",
].map((symbol) => INSTRUMENTS.find((item) => item.symbol === symbol) ?? DEFAULT_INSTRUMENT);

export const ASSET_CLASS_LABELS: Record<AssetClass, string> = {
  crypto: "Crypto",
  forex: "Forex",
  stocks: "Stocks",
  indices: "Indices",
  etf: "ETFs",
  commodities: "Commodities",
};

export const SOURCE_LABELS: Record<Instrument["source"], string> = {
  gateio: "Gate.io",
  twelvedata: "Twelve Data",
  oanda: "OANDA",
  forexcom: "FOREX.com",
};
