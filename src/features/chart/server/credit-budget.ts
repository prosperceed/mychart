import { MarketDataError } from "./market-error";

export type CreditPriority = "chart" | "background";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const BACKGROUND_MINUTE_RESERVE = 3;
const BACKGROUND_DAY_RESERVE = 0.15;

export class CreditBudget {
  private spent: number[] = [];
  private day = -1;
  private dayCount = 0;

  constructor(
    private readonly perMinute: number,
    private readonly perDay: number,
    private readonly now: () => number = Date.now,
  ) {}

  remaining(): { minute: number; day: number } {
    const now = this.now();
    this.spent = this.spent.filter((time) => now - time < MINUTE_MS);
    const day = Math.floor(now / DAY_MS);
    if (day !== this.day) {
      this.day = day;
      this.dayCount = 0;
    }
    return { minute: this.perMinute - this.spent.length, day: this.perDay - this.dayCount };
  }

  canSpend(cost: number, priority: CreditPriority): boolean {
    const left = this.remaining();
    const minuteReserve = priority === "chart" ? 0 : Math.min(BACKGROUND_MINUTE_RESERVE, this.perMinute - 1);
    const dayReserve = priority === "chart" ? 0 : Math.floor(this.perDay * BACKGROUND_DAY_RESERVE);
    return left.minute - minuteReserve >= cost && left.day - dayReserve >= cost;
  }

  spend(cost: number, priority: CreditPriority, provider: string) {
    if (!this.canSpend(cost, priority)) {
      const daily = this.remaining().day < cost;
      throw new MarketDataError(
        daily
          ? `${provider}'s daily allowance is used up. It resets at 00:00 UTC.`
          : `${provider}'s per-minute allowance is used up. Prices refresh in about a minute.`,
        429,
      );
    }
    const now = this.now();
    for (let index = 0; index < cost; index += 1) this.spent.push(now);
    this.dayCount += cost;
  }
}
