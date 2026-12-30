import "server-only";
import { getServerEnv } from "@/lib/env";
import { ApiError } from "@/lib/server/api-error";
import { CreditBudget, type CreditPriority } from "./credit-budget";

const holder = globalThis as typeof globalThis & { twelveDataBudget?: CreditBudget };
const lastGood = new Map<string, unknown>();
const MAX_REMEMBERED = 300;

function budget(): CreditBudget {
  if (!holder.twelveDataBudget) {
    const env = getServerEnv();
    holder.twelveDataBudget = new CreditBudget(env.TWELVE_DATA_CREDITS_PER_MINUTE, env.TWELVE_DATA_CREDITS_PER_DAY);
  }
  return holder.twelveDataBudget;
}

export async function withCredits<T>(
  key: string,
  credits: number,
  priority: CreditPriority,
  run: () => Promise<T>,
): Promise<T> {
  try {
    budget().spend(credits, priority, "Twelve Data");
    const value = await run();
    lastGood.delete(key);
    lastGood.set(key, value);
    if (lastGood.size > MAX_REMEMBERED) lastGood.delete(lastGood.keys().next().value ?? key);
    return value;
  } catch (error) {
    const limited = error instanceof ApiError && error.status === 429;
    if (limited && lastGood.has(key)) return lastGood.get(key) as T;
    throw error;
  }
}
