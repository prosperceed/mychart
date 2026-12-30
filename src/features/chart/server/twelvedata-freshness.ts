import type { Freshness } from "./shared-cache";

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const LATEST_FRESH_MS: Record<string, number> = {
  "1min": MINUTE,
  "5min": MINUTE,
  "15min": 2 * MINUTE,
  "30min": 2 * MINUTE,
  "45min": 2 * MINUTE,
  "1h": 3 * MINUTE,
  "2h": 3 * MINUTE,
  "4h": 5 * MINUTE,
  "8h": 5 * MINUTE,
};

export function latestFreshness(interval: string): Freshness {
  return { freshMs: LATEST_FRESH_MS[interval] ?? 15 * MINUTE, staleMs: 6 * HOUR };
}

export const HISTORY_FRESHNESS: Freshness = { freshMs: 30 * DAY, staleMs: 30 * DAY };
export const QUOTE_FRESHNESS: Freshness = { freshMs: 10 * MINUTE, staleMs: DAY };
export const SEARCH_FRESHNESS: Freshness = { freshMs: 7 * DAY, staleMs: 30 * DAY };

export const LATEST_WINDOWS = [1000, 5000] as const;

export function latestWindow(limit: number): number {
  return LATEST_WINDOWS.find((size) => limit <= size) ?? LATEST_WINDOWS[LATEST_WINDOWS.length - 1];
}
