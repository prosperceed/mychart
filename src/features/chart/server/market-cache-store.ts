import "server-only";
import { eq, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { marketCache } from "@/db/schema/market";
import { withTimeout } from "@/lib/server/with-timeout";
import type { CacheStore } from "./shared-cache";

const READ_TIMEOUT_MS = 3_000;
const KEEP_MS = 30 * 86_400_000;
const CLEANUP_CHANCE = 0.01;

export const marketCacheStore: CacheStore = {
  async read(key) {
    const [row] = await withTimeout(
      getDb().select({ payload: marketCache.payload, fetchedAt: marketCache.fetchedAt }).from(marketCache).where(eq(marketCache.key, key)).limit(1),
      READ_TIMEOUT_MS,
      "market cache read",
    );
    return row ? { payload: row.payload, fetchedAt: row.fetchedAt.getTime() } : null;
  },

  async write(key, payload, fetchedAt) {
    const at = new Date(fetchedAt);
    await getDb().insert(marketCache).values({ key, payload, fetchedAt: at }).onConflictDoUpdate({ target: marketCache.key, set: { payload, fetchedAt: at } });
    if (Math.random() < CLEANUP_CHANCE) {
      await getDb().delete(marketCache).where(lt(marketCache.fetchedAt, new Date(fetchedAt - KEEP_MS)));
    }
  },
};
