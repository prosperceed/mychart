import "server-only";
import { and, eq, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { providerCredits as credits } from "@/db/schema/market";
import { withTimeout } from "@/lib/server/with-timeout";
import { allowance, limitError, windowStarts, type CreditLedger } from "./credit-budget";

const TIMEOUT_MS = 5_000;
const KEEP_MS = 2 * 86_400_000;

export function createDbLedger(provider: string, perMinute: number, perDay: number, fallback: CreditLedger): CreditLedger {
  const usedIn = (window: string, start: Date) =>
    sql`(select ${credits.credits} from ${credits} where ${credits.provider} = ${provider} and ${credits.window} = ${window} and ${credits.windowStart} = ${start})`;

  return {
    async reserve(cost, priority) {
      const now = Date.now();
      const starts = windowStarts(now);
      const minute = new Date(starts.minute);
      const day = new Date(starts.day);
      const limits = allowance(priority, perMinute, perDay);
      let granted: number;
      let dayUsed = 0;
      try {
        const db = getDb();
        await withTimeout(
          db.insert(credits).values([
            { provider, window: "minute", windowStart: minute },
            { provider, window: "day", windowStart: day },
          ]).onConflictDoNothing(),
          TIMEOUT_MS,
          "credit ledger",
        );
        const updated = await withTimeout(
          db
            .update(credits)
            .set({ credits: sql`${credits.credits} + ${cost}` })
            .where(
              and(
                eq(credits.provider, provider),
                sql`((${credits.window} = 'minute' and ${credits.windowStart} = ${minute}) or (${credits.window} = 'day' and ${credits.windowStart} = ${day}))`,
                sql`${usedIn("minute", minute)} + ${cost} <= ${limits.minute}`,
                sql`${usedIn("day", day)} + ${cost} <= ${limits.day}`,
              ),
            )
            .returning({ window: credits.window, credits: credits.credits }),
          TIMEOUT_MS,
          "credit ledger",
        );
        granted = updated.length;
        if (granted < 2) {
          const [row] = await db.select({ credits: credits.credits }).from(credits).where(and(eq(credits.provider, provider), eq(credits.window, "day"), eq(credits.windowStart, day)));
          dayUsed = row?.credits ?? 0;
        }
        if (Math.random() < 0.01) await db.delete(credits).where(lt(credits.windowStart, new Date(now - KEEP_MS)));
      } catch {
        return fallback.reserve(cost, priority);
      }
      if (granted < 2) throw limitError(provider, dayUsed + cost > limits.day);
    },
  };
}
