import { describe, expect, it, vi } from "vitest";
import { createSharedCache, type CacheStore, type StoredEntry } from "./shared-cache";

function memoryStore(initial: Record<string, StoredEntry> = {}) {
  const rows = new Map(Object.entries(initial));
  const store: CacheStore = {
    read: async (key) => rows.get(key) ?? null,
    write: async (key, payload, fetchedAt) => void rows.set(key, { payload, fetchedAt }),
  };
  return { store, rows };
}

const asNumber = (payload: unknown) => (typeof payload === "number" ? payload : null);
const freshness = { freshMs: 60_000, staleMs: 3_600_000 };

describe("createSharedCache", () => {
  it("fetches once for users asking at the same moment", async () => {
    const { store } = memoryStore();
    const cached = createSharedCache(store, () => 0);
    let calls = 0;
    const fetcher = async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 5));
      return 7;
    };
    const results = await Promise.all([1, 2, 3].map(() => cached("k", freshness, asNumber, fetcher)));
    expect(results).toEqual([7, 7, 7]);
    expect(calls).toBe(1);
  });

  it("serves a fresh copy saved by another server without calling the provider", async () => {
    const { store } = memoryStore({ k: { payload: 42, fetchedAt: 1_000 } });
    const fetcher = vi.fn(async () => 1);
    const value = await createSharedCache(store, () => 30_000)("k", freshness, asNumber, fetcher);
    expect(value).toBe(42);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("refreshes stale data and saves it for everyone", async () => {
    const { store, rows } = memoryStore({ k: { payload: 1, fetchedAt: 0 } });
    const value = await createSharedCache(store, () => 120_000)("k", freshness, asNumber, async () => 2);
    expect(value).toBe(2);
    await Promise.resolve();
    expect(rows.get("k")).toEqual({ payload: 2, fetchedAt: 120_000 });
  });

  it("falls back to the last good value when the provider fails, within the stale window", async () => {
    const { store } = memoryStore({ k: { payload: 5, fetchedAt: 0 } });
    const failing = async (): Promise<number> => {
      throw new Error("limit reached");
    };
    await expect(createSharedCache(store, () => 120_000)("k", freshness, asNumber, failing)).resolves.toBe(5);
    await expect(createSharedCache(store, () => 7_200_000)("k", freshness, asNumber, failing)).rejects.toThrow("limit reached");
  });

  it("ignores stored payloads that fail validation", async () => {
    const { store } = memoryStore({ k: { payload: "not a number", fetchedAt: 1_000 } });
    await expect(createSharedCache(store, () => 2_000)("k", freshness, asNumber, async () => 3)).resolves.toBe(3);
  });
});
