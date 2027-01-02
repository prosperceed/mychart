import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StoredEntry } from "@/features/chart/server/shared-cache";
import type { AssistantStore, UsageEntry } from "./assistant-store";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/ai/config", () => ({
  aiConfig: () => ({ reviewModel: "openai/gpt-oss-120b", dailyMarket: 1, marketTimeoutMs: 1000 }),
  estimateCostUsd: () => 0.001,
}));
const rows = new Map<string, StoredEntry>();
vi.mock("@/features/chart/server/market-cache-store", () => ({
  marketCacheStore: { read: async (key: string) => rows.get(key) ?? null, write: async (key: string, payload: unknown, fetchedAt: number) => void rows.set(key, { payload, fetchedAt }) },
}));
let answer = "## In brief\nCPI is due on Wednesday.\n## Sources\n- [BLS](https://www.bls.gov/cpi/)";
const search = vi.fn(async () => ({ content: answer, sources: [], usage: { promptTokens: 10, completionTokens: 20 } }));
vi.mock("@/lib/ai/groq-search", () => ({ completeWithSearch: () => search() }));

const { marketContext, MARKET_SIGNAL_REPLY } = await import("./market-service");
const { WITHHELD_ANSWER } = await import("./market-output");

const usage: UsageEntry[] = [];
const store = {
  profileId: async () => "p1",
  countUsage: async (_: string, features: string[]) => usage.filter((entry) => features.includes(entry.feature) && entry.status !== "limited").length,
  logUsage: async (entry: UsageEntry) => void usage.push(entry),
} as unknown as AssistantStore;
const session = { userId: "u1", email: "t@example.test", displayName: "Test", image: null };
const request = { symbol: "EUR/USD", assetClass: "forex" as const, question: null };

beforeEach(() => {
  delete (globalThis as { marketContextCache?: unknown }).marketContextCache;
  rows.clear();
  usage.length = 0;
  search.mockClear();
  answer = "## In brief\nCPI is due on Wednesday.\n## Sources\n- [BLS](https://www.bls.gov/cpi/)";
});

describe("market context", () => {
  it("answers signal questions from code without searching", async () => {
    const { briefing } = await marketContext(store, session, { ...request, question: "Should I buy EUR/USD now?" });
    expect(briefing.content).toBe(MARKET_SIGNAL_REPLY);
    expect(search).not.toHaveBeenCalled();
  });

  it("splits out the sources and shares the briefing for the hour", async () => {
    const first = await marketContext(store, session, request, 1_000_000);
    const second = await marketContext(store, session, request, 1_060_000);
    expect(first.briefing.sources).toEqual([{ title: "BLS", url: "https://www.bls.gov/cpi/" }]);
    expect(first.briefing.content).not.toMatch(/Sources/);
    expect(second.cached).toBe(true);
    expect(search).toHaveBeenCalledTimes(1);
  });

  it("withholds answers that drift into trade instructions", async () => {
    answer = "## In brief\nYou should buy now, with a stop-loss at 1.0800.";
    const { briefing } = await marketContext(store, session, request);
    expect(briefing).toMatchObject({ content: WITHHELD_ANSWER, withheld: true, sources: [] });
  });

  it("stops at the daily limit", async () => {
    await marketContext(store, session, request, 1_000_000);
    await expect(marketContext(store, session, { ...request, question: "What is on this week?" }, 1_000_000)).rejects.toThrow(/market briefings/);
  });
});
