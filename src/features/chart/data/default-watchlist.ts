export interface WatchlistEntry {
  symbol: string;
  label: string;
  assetClass: "crypto" | "fx" | "metals";
}

export const DEFAULT_WATCHLIST: WatchlistEntry[] = [
  { symbol: "BTCUSDT", label: "BTC / USDT", assetClass: "crypto" },
  { symbol: "ETHUSDT", label: "ETH / USDT", assetClass: "crypto" },
  { symbol: "SOLUSDT", label: "SOL / USDT", assetClass: "crypto" },
  { symbol: "EURUSD", label: "EUR / USD", assetClass: "fx" },
  { symbol: "GBPUSD", label: "GBP / USD", assetClass: "fx" },
  { symbol: "XAUUSD", label: "XAU / USD", assetClass: "metals" },
];
