export interface PositionPlan {
  side: "long" | "short";
  entry: number;
  target: number;
  stop: number;
  from: number;
  until?: number;
}

export interface OutcomeCandle {
  time: number;
  high: number;
  low: number;
  close: number;
}

export type PositionOutcome =
  | { state: "waiting" }
  | { state: "open" | "target" | "stop"; price: number; time: number };

function firstIndexFrom<T extends { time: number }>(candles: readonly T[], time: number): number {
  let low = 0;
  let high = candles.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (candles[middle].time < time) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function positionOutcome(plan: PositionPlan, candles: readonly OutcomeCandle[]): PositionOutcome {
  const long = plan.side === "long";
  let last: OutcomeCandle | null = null;
  for (let index = firstIndexFrom(candles, plan.from); index < candles.length; index += 1) {
    const candle = candles[index];
    if (plan.until !== undefined && candle.time > plan.until) break;
    const stopped = long ? candle.low <= plan.stop : candle.high >= plan.stop;
    if (stopped) return { state: "stop", price: plan.stop, time: candle.time };
    const reached = long ? candle.high >= plan.target : candle.low <= plan.target;
    if (reached) return { state: "target", price: plan.target, time: candle.time };
    last = candle;
  }
  return last ? { state: "open", price: last.close, time: last.time } : { state: "waiting" };
}
