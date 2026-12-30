import Decimal from "decimal.js";
import type { TradeResult } from "./trade-result";

export interface DayResult {
  pnl: Decimal;
  trades: number;
}

export function localDay(time: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(time);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function dailyResults(results: TradeResult[], timeZone: string): Map<string, DayResult> {
  const days = new Map<string, DayResult>();
  for (const result of results) {
    if (result.status !== "closed" || result.closedAt === null || !result.netPnlBase) continue;
    const key = localDay(result.closedAt, timeZone);
    const current = days.get(key) ?? { pnl: new Decimal(0), trades: 0 };
    days.set(key, { pnl: current.pnl.plus(result.netPnlBase), trades: current.trades + 1 });
  }
  return days;
}
