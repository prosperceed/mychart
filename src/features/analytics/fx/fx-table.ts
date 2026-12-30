import Decimal from "decimal.js";

export type RateSeries = Array<[day: string, perUsd: number]>;

export interface FxTable {
  convert(amount: Decimal, from: string, to: string, at: number): Decimal | null;
}

const STABLECOINS = new Set(["USDT", "USDC"]);

export const dayKey = (time: number) => new Date(time).toISOString().slice(0, 10);

export function rateOn(series: RateSeries, day: string): number | null {
  let low = 0;
  let high = series.length - 1;
  let found: number | null = null;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (series[middle][0] <= day) {
      found = series[middle][1];
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return found;
}

export function createFxTable(rates: Record<string, RateSeries>, stablecoinsAsUsd: boolean): FxTable {
  const normalise = (code: string) => (stablecoinsAsUsd && STABLECOINS.has(code) ? "USD" : code);
  const perUsd = (code: string, day: string): Decimal | null => {
    if (code === "USD") return new Decimal(1);
    const series = rates[code];
    const rate = series ? rateOn(series, day) : null;
    return rate === null ? null : new Decimal(rate);
  };

  return {
    convert(amount, from, to, at) {
      const source = normalise(from);
      const target = normalise(to);
      if (source === target) return amount;
      const day = dayKey(at);
      const fromRate = perUsd(source, day);
      const toRate = perUsd(target, day);
      if (!fromRate || !toRate) return null;
      return amount.div(fromRate).mul(toRate);
    },
  };
}
