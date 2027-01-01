import type { MarketSourceId, Timeframe } from "../types/market";

export interface TimeframeSpec {
  short: string;
  label: string;
  group: "Minutes" | "Hours" | "Days";
}

export const TIMEFRAME_SPECS: Record<Timeframe, TimeframeSpec> = {
  "1m": { short: "1m", label: "1 minute", group: "Minutes" },
  "2m": { short: "2m", label: "2 minutes", group: "Minutes" },
  "3m": { short: "3m", label: "3 minutes", group: "Minutes" },
  "5m": { short: "5m", label: "5 minutes", group: "Minutes" },
  "10m": { short: "10m", label: "10 minutes", group: "Minutes" },
  "15m": { short: "15m", label: "15 minutes", group: "Minutes" },
  "30m": { short: "30m", label: "30 minutes", group: "Minutes" },
  "45m": { short: "45m", label: "45 minutes", group: "Minutes" },
  "1h": { short: "1h", label: "1 hour", group: "Hours" },
  "2h": { short: "2h", label: "2 hours", group: "Hours" },
  "3h": { short: "3h", label: "3 hours", group: "Hours" },
  "4h": { short: "4h", label: "4 hours", group: "Hours" },
  "6h": { short: "6h", label: "6 hours", group: "Hours" },
  "8h": { short: "8h", label: "8 hours", group: "Hours" },
  "12h": { short: "12h", label: "12 hours", group: "Hours" },
  "1d": { short: "D", label: "1 day", group: "Days" },
  "3d": { short: "3D", label: "3 days", group: "Days" },
  "1w": { short: "W", label: "1 week", group: "Days" },
  "1M": { short: "M", label: "1 month", group: "Days" },
  "3M": { short: "3M", label: "3 months", group: "Days" },
  "6M": { short: "6M", label: "6 months", group: "Days" },
  "12M": { short: "12M", label: "12 months", group: "Days" },
};

export const DEFAULT_FAVOURITE_TIMEFRAMES: Timeframe[] = ["1m", "5m", "15m", "1h", "4h", "1d", "1w"];

export const NATIVE_INTERVALS: Record<MarketSourceId, Partial<Record<Timeframe, string>>> = {
  gateio: { "1m": "1m", "5m": "5m", "15m": "15m", "30m": "30m", "1h": "1h", "4h": "4h", "8h": "8h", "1d": "1d", "1w": "7d", "1M": "30d" },
  twelvedata: {
    "1m": "1min",
    "5m": "5min",
    "15m": "15min",
    "30m": "30min",
    "45m": "45min",
    "1h": "1h",
    "2h": "2h",
    "4h": "4h",
    "8h": "8h",
    "1d": "1day",
    "1w": "1week",
    "1M": "1month",
  },
  forexcom: {
    "1m": "MINUTE:1",
    "2m": "MINUTE:2",
    "5m": "MINUTE:5",
    "10m": "MINUTE:10",
    "15m": "MINUTE:15",
    "30m": "MINUTE:30",
    "1h": "HOUR:1",
    "2h": "HOUR:2",
    "4h": "HOUR:4",
    "8h": "HOUR:8",
    "1d": "DAY:1",
    "1w": "WEEK:1",
  },
  oanda: {
    "1m": "M1",
    "2m": "M2",
    "5m": "M5",
    "10m": "M10",
    "15m": "M15",
    "30m": "M30",
    "1h": "H1",
    "2h": "H2",
    "3h": "H3",
    "4h": "H4",
    "6h": "H6",
    "8h": "H8",
    "12h": "H12",
    "1d": "D",
    "1w": "W",
    "1M": "M",
  },
};

const DERIVED: Partial<Record<Timeframe, Array<[Timeframe, number]>>> = {
  "2m": [["1m", 2]],
  "3m": [["1m", 3]],
  "10m": [["5m", 2]],
  "45m": [["15m", 3]],
  "2h": [["1h", 2]],
  "3h": [["1h", 3]],
  "6h": [["2h", 3], ["1h", 6]],
  "12h": [["4h", 3]],
  "3d": [["1d", 3]],
  "3M": [["1M", 3]],
  "6M": [["1M", 6]],
  "12M": [["1M", 12]],
};

const BASE_MS: Partial<Record<Timeframe, number>> = {
  "1m": 60_000,
  "5m": 300_000,
  "15m": 900_000,
  "1h": 3_600_000,
  "2h": 7_200_000,
  "4h": 14_400_000,
  "1d": 86_400_000,
  "1M": 2_592_000_000,
};

export type ResampleMode = { kind: "fixed"; baseMs: number; bucketMs: number } | { kind: "month" };

export interface TimeframeSource {
  native: Timeframe;
  interval: string;
  factor: number;
  mode: ResampleMode | null;
}

export function resolveTimeframe(source: MarketSourceId, timeframe: Timeframe): TimeframeSource {
  const natives = NATIVE_INTERVALS[source];
  const direct = natives[timeframe];
  if (direct) return { native: timeframe, interval: direct, factor: 1, mode: null };
  const option = DERIVED[timeframe]?.find(([base]) => natives[base]);
  const baseMs = option ? BASE_MS[option[0]] : undefined;
  if (!option || baseMs === undefined) throw new Error(`No data source can build ${timeframe} candles.`);
  const [native, factor] = option;
  const calendarMonths = native === "1M" && source !== "gateio";
  return {
    native,
    interval: natives[native] ?? "",
    factor,
    mode: calendarMonths ? { kind: "month" } : { kind: "fixed", baseMs, bucketMs: baseMs * factor },
  };
}
