const MINUTE = 60_000;

export const THRESHOLDS = {
  habitWindowDays: 90,
  oversizing: { sizeRatio: 1.5, minTradesAfterLoss: 5, minEvents: 3 },
  revenge: { windowMs: 30 * MINUTE, minEvents: 3 },
  overtrading: { dayMultiple: 2, minExtraTrades: 3, minActiveDays: 5, minHeavyDays: 2 },
  holding: { holdRatio: 1.5, minEach: 5 },
  movedStops: { minEvents: 1 },
  weakSegments: { minTrades: 5, winRateGap: 0.15, maxReported: 3 },
} as const;

export const PATTERN_IDS = ["oversizing_after_loss", "revenge_trading", "overtrading", "holding_losers", "moved_stops", "weak_symbols", "weak_hours"] as const;

export type PatternId = (typeof PATTERN_IDS)[number];

export const PATTERN_LABELS: Record<PatternId, string> = {
  oversizing_after_loss: "Bigger size after a loss",
  revenge_trading: "Quick trades after a loss",
  overtrading: "Unusually busy days",
  holding_losers: "Holding losers longer than winners",
  moved_stops: "Stops widened after entry",
  weak_symbols: "Weaker symbols",
  weak_hours: "Weaker hours of the day",
};

export const PATTERN_RULES: Record<PatternId, string> = {
  oversizing_after_loss: `A trade opened after a loss with at least ${THRESHOLDS.oversizing.sizeRatio}× your usual size for that symbol.`,
  revenge_trading: `A new trade opened within ${THRESHOLDS.revenge.windowMs / MINUTE} minutes of closing a loss.`,
  overtrading: `A day with at least ${THRESHOLDS.overtrading.dayMultiple}× your usual number of trades and ${THRESHOLDS.overtrading.minExtraTrades} or more extra.`,
  holding_losers: `Your median losing trade is held at least ${THRESHOLDS.holding.holdRatio}× as long as your median winner.`,
  moved_stops: "A stop moved further from the entry after the trade was open.",
  weak_symbols: `A symbol with ${THRESHOLDS.weakSegments.minTrades}+ trades, a negative average result and a win rate ${THRESHOLDS.weakSegments.winRateGap * 100} points below yours.`,
  weak_hours: `An hour of the day with ${THRESHOLDS.weakSegments.minTrades}+ trades, a negative average result and a win rate ${THRESHOLDS.weakSegments.winRateGap * 100} points below yours.`,
};
