import "server-only";
import { getServerEnv } from "@/lib/env";
import { CreditBudget, type CreditLedger, type CreditPriority } from "./credit-budget";
import { createDbLedger } from "./credit-ledger";
import { marketCacheStore } from "./market-cache-store";
import { createSharedCache, type Freshness, type SharedCache } from "./shared-cache";

const PROVIDER = "Twelve Data";

const holder = globalThis as typeof globalThis & { twelveDataLedger?: CreditLedger; twelveDataCache?: SharedCache };

function ledger(): CreditLedger {
  if (!holder.twelveDataLedger) {
    const env = getServerEnv();
    const memory = new CreditBudget(PROVIDER, env.TWELVE_DATA_CREDITS_PER_MINUTE, env.TWELVE_DATA_CREDITS_PER_DAY);
    holder.twelveDataLedger = createDbLedger(PROVIDER, env.TWELVE_DATA_CREDITS_PER_MINUTE, env.TWELVE_DATA_CREDITS_PER_DAY, memory);
  }
  return holder.twelveDataLedger;
}

function cache(): SharedCache {
  holder.twelveDataCache ??= createSharedCache(marketCacheStore);
  return holder.twelveDataCache;
}

export function withCredits<T>(
  key: string,
  freshness: Freshness,
  priority: CreditPriority,
  parse: (payload: unknown) => T | null,
  run: () => Promise<T>,
): Promise<T> {
  return cache()(`td:${key}`, freshness, parse, async () => {
    await ledger().reserve(1, priority);
    return run();
  });
}
