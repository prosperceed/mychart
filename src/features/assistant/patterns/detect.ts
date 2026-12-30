import { oversizingAfterLoss, revengeTrading } from "./after-loss";
import { holdingLosers, movedStops, overtrading } from "./behaviour";
import { weakSegments } from "./segments";
import type { ClosedTrade, Finding } from "./types";

export function detectPatterns(trades: ClosedTrade[], timeZone: string): Finding[] {
  return [
    oversizingAfterLoss(trades),
    revengeTrading(trades),
    overtrading(trades, timeZone),
    holdingLosers(trades),
    movedStops(trades),
    weakSegments(trades, "weak_symbols", timeZone),
    weakSegments(trades, "weak_hours", timeZone),
  ];
}
