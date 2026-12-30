export interface StoredEntry {
  payload: unknown;
  fetchedAt: number;
}

export interface CacheStore {
  read(key: string): Promise<StoredEntry | null>;
  write(key: string, payload: unknown, fetchedAt: number): Promise<void>;
}

export interface Freshness {
  freshMs: number;
  staleMs: number;
}

interface Entry {
  value: unknown;
  fetchedAt: number;
}

const MEMORY_LIMIT = 500;

export type SharedCache = <T>(key: string, freshness: Freshness, parse: (payload: unknown) => T | null, fetcher: () => Promise<T>) => Promise<T>;

export function createSharedCache(store: CacheStore, now: () => number = Date.now): SharedCache {
  const memory = new Map<string, Entry>();
  const inflight = new Map<string, Promise<unknown>>();

  const remember = (key: string, entry: Entry) => {
    memory.delete(key);
    memory.set(key, entry);
    if (memory.size > MEMORY_LIMIT) memory.delete(memory.keys().next().value ?? key);
  };

  const newest = async <T>(key: string, parse: (payload: unknown) => T | null, freshMs: number): Promise<Entry | null> => {
    const local = memory.get(key) ?? null;
    if (local && now() - local.fetchedAt < freshMs) return local;
    const stored = await store.read(key).catch(() => null);
    const value = stored ? parse(stored.payload) : null;
    if (stored && value !== null && (!local || stored.fetchedAt > local.fetchedAt)) return { value, fetchedAt: stored.fetchedAt };
    return local;
  };

  return async function cached<T>(key: string, { freshMs, staleMs }: Freshness, parse: (payload: unknown) => T | null, fetcher: () => Promise<T>): Promise<T> {
    const pending = inflight.get(key);
    if (pending) return pending as Promise<T>;
    const run = (async () => {
      const entry = await newest(key, parse, freshMs);
      if (entry && now() - entry.fetchedAt < freshMs) {
        remember(key, entry);
        return entry.value as T;
      }
      try {
        const value = await fetcher();
        const fetchedAt = now();
        remember(key, { value, fetchedAt });
        void store.write(key, value, fetchedAt).catch(() => undefined);
        return value;
      } catch (error) {
        if (entry && now() - entry.fetchedAt < staleMs) return entry.value as T;
        throw error;
      }
    })();
    inflight.set(key, run);
    try {
      return await run;
    } finally {
      inflight.delete(key);
    }
  };
}
