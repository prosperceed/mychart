import type { Candle, Timeframe } from "../types/market";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONDAY_OFFSET = 4 * DAY;

const FIXED_MS: Partial<Record<Timeframe, number>> = {
  "1m": MINUTE,
  "2m": 2 * MINUTE,
  "3m": 3 * MINUTE,
  "5m": 5 * MINUTE,
  "10m": 10 * MINUTE,
  "15m": 15 * MINUTE,
  "30m": 30 * MINUTE,
  "45m": 45 * MINUTE,
  "1h": HOUR,
  "2h": 2 * HOUR,
  "3h": 3 * HOUR,
  "4h": 4 * HOUR,
  "6h": 6 * HOUR,
  "8h": 8 * HOUR,
  "12h": 12 * HOUR,
  "1d": DAY,
  "3d": 3 * DAY,
};

const MONTHS: Partial<Record<Timeframe, number>> = { "1M": 1, "3M": 3, "6M": 6, "12M": 12 };

export function bucketStart(time: number, timeframe: Timeframe): number {
  const fixed = FIXED_MS[timeframe];
  if (fixed) return Math.floor(time / fixed) * fixed;
  const months = MONTHS[timeframe];
  if (months) {
    const date = new Date(time);
    const index = Math.floor((date.getUTCFullYear() * 12 + date.getUTCMonth()) / months) * months;
    return Date.UTC(Math.floor(index / 12), index % 12, 1);
  }
  const week = 7 * DAY;
  return Math.floor((time - MONDAY_OFFSET) / week) * week + MONDAY_OFFSET;
}

export class TickCandles {
  constructor(
    private readonly timeframe: Timeframe,
    private current: Candle | null,
  ) {}

  push(tick: { time: number; price: number }): Candle {
    const start = bucketStart(tick.time, this.timeframe);
    const current = this.current;
    this.current =
      current && start <= current.time
        ? { ...current, high: Math.max(current.high, tick.price), low: Math.min(current.low, tick.price), close: tick.price }
        : { time: start, open: tick.price, high: tick.price, low: tick.price, close: tick.price, volume: 0 };
    return this.current;
  }
}
