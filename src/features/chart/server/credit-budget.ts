import { MarketDataError } from "./market-error";

export type CreditPriority = "chart" | "background";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const BACKGROUND_MINUTE_RESERVE = 3;
const BACKGROUND_DAY_RESERVE = 0.15;

export interface CreditLedger {
  reserve(cost: number, priority: CreditPriority): Promise<void>;
}

export function allowance(priority: CreditPriority, perMinute: number, perDay: number) {
  if (priority === "chart") return { minute: perMinute, day: perDay };
  return {
    minute: perMinute - Math.min(BACKGROUND_MINUTE_RESERVE, perMinute - 1),
    day: perDay - Math.floor(perDay * BACKGROUND_DAY_RESERVE),
  };
}

export function windowStarts(now: number) {
  return { minute: Math.floor(now / MINUTE_MS) * MINUTE_MS, day: Math.floor(now / DAY_MS) * DAY_MS };
}

export function limitError(provider: string, daily: boolean): MarketDataError {
  return new MarketDataError(
    daily
      ? `${provider}'s daily allowance is used up. It resets at 00:00 UTC.`
      : `${provider}'s per-minute allowance is used up. Prices refresh in about a minute.`,
    429,
  );
}

export class CreditBudget implements CreditLedger {
  private minuteStart = -1;
  private minuteCount = 0;
  private dayStart = -1;
  private dayCount = 0;

  constructor(
    private readonly provider: string,
    private readonly perMinute: number,
    private readonly perDay: number,
    private readonly now: () => number = Date.now,
  ) {}

  remaining(): { minute: number; day: number } {
    const starts = windowStarts(this.now());
    if (starts.minute !== this.minuteStart) [this.minuteStart, this.minuteCount] = [starts.minute, 0];
    if (starts.day !== this.dayStart) [this.dayStart, this.dayCount] = [starts.day, 0];
    return { minute: this.perMinute - this.minuteCount, day: this.perDay - this.dayCount };
  }

  canSpend(cost: number, priority: CreditPriority): boolean {
    this.remaining();
    const limits = allowance(priority, this.perMinute, this.perDay);
    return this.minuteCount + cost <= limits.minute && this.dayCount + cost <= limits.day;
  }

  async reserve(cost: number, priority: CreditPriority): Promise<void> {
    if (!this.canSpend(cost, priority)) throw limitError(this.provider, this.dayCount + cost > allowance(priority, this.perMinute, this.perDay).day);
    this.minuteCount += cost;
    this.dayCount += cost;
  }
}
