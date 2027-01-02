import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AssistantStore, UsageEntry } from "./assistant-store";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/ai/config", () => ({
  aiConfig: () => ({ reviewModel: "openai/gpt-oss-120b", lightModel: "openai/gpt-oss-20b", dailyReports: 2, dailyChats: 1, reportTimeoutMs: 1000, chatTimeoutMs: 1000 }),
  estimateCostUsd: () => 0.001,
}));
const completeStructured = vi.fn();
let failure: Error | null = null;
vi.mock("@/lib/ai/groq-client", () => ({
  completeStructured: async (...args: unknown[]) => {
    if (failure) throw failure;
    return completeStructured(...args);
  },
}));
const streamChat = vi.fn(async () => new ReadableStream<Uint8Array>());
vi.mock("@/lib/ai/groq-stream", () => ({ streamChat }));

const { createReport } = await import("./report-service");
const { answerQuestion } = await import("./chat-service");

function memoryStore() {
  const usage: UsageEntry[] = [];
  const reports = new Map<string, unknown>();
  const store: AssistantStore = {
    profileId: async () => "p1",
    countUsage: async (_, features) => usage.filter((entry) => features.includes(entry.feature) && (entry.status === "ok" || entry.status === "error")).length,
    logUsage: async (entry) => void usage.push(entry),
    findReport: async (_, key) => reports.get(key) ?? null,
    saveReport: async (saved) => void reports.set(saved.cacheKey, saved.report),
  };
  return { store, usage };
}

const session = { userId: "u1", email: "t@example.test", displayName: "Test", image: null };
const stats = { closedTrades: 8, wins: 4, losses: 4, winRate: 0.5, netResult: 10, expectancy: 1.25, profitFactor: 1.2, averageR: null };
const profile = {
  closedTrades: 8,
  topSymbols: [],
  sessions: [],
  bestSession: null,
  setups: [],
  medianHoldHoursWinners: null,
  medianHoldHoursLosers: null,
  plannedRewardToRisk: null,
  medianRealizedR: null,
  longShare: null,
  sizeSpread: null,
  sizing: "not enough trades" as const,
};
const weekly = {
  kind: "weekly" as const,
  currency: "USD",
  timezone: "Etc/UTC",
  habitWindowDays: 90,
  habits: stats,
  profile,
  findings: [{ pattern: "revenge_trading" as const, status: "found" as const, sampleSize: 4, evidence: ["a", "b"], facts: { quickTrades: 3 }, summary: "Three quick trades." }],
  weekStart: 1,
  weekEnd: 2,
  week: stats,
  trades: [],
};
const answer = { headline: "A steady week", overview: "o", dataNotes: [], findings: [{ pattern: "revenge_trading", title: "t", explanation: "e", evidenceTradeIds: ["a"], reflection: "r" }] };

describe("createReport", () => {
  beforeEach(() => {
    completeStructured.mockReset();
    failure = null;
  });

  it("calls the review model once, then serves the cached report", async () => {
    const { store, usage } = memoryStore();
    completeStructured.mockResolvedValue({ data: answer, usage: { inputTokens: 100, outputTokens: 50 } });
    const first = await createReport(store, session, weekly);
    const second = await createReport(store, session, weekly);
    expect(first.cached).toBe(false);
    expect(second).toMatchObject({ cached: true, report: { headline: "A steady week" } });
    expect(completeStructured).toHaveBeenCalledTimes(1);
    expect(completeStructured.mock.calls[0][0].model).toBe("openai/gpt-oss-120b");
    expect(usage.map((entry) => entry.status)).toEqual(["ok", "cached"]);
  });

  it("stops at the daily limit and logs failures", async () => {
    const { store, usage } = memoryStore();
    failure = new Error("down");
    const attempt = (weekEnd: number) => createReport(store, session, { ...weekly, weekEnd }).then(() => "ok", (error: Error) => error.message);
    const results = [await attempt(3), await attempt(4), await attempt(5)];
    expect(results).toEqual(["down", "down", expect.stringMatching(/today's 2 reviews/)]);
    expect(usage.map((entry) => entry.status)).toEqual(["error", "error", "limited"]);
  });

  it("says when there is too little data without calling the model", async () => {
    const { store } = memoryStore();
    const result = await createReport(store, session, { ...weekly, habits: { ...stats, closedTrades: 1 } });
    expect(result.report.headline).toMatch(/Not enough closed trades/);
    expect(completeStructured).not.toHaveBeenCalled();
  });
});

describe("answerQuestion", () => {
  it("refuses signal requests from code without using the model", async () => {
    const { store, usage } = memoryStore();
    const facts = { currency: "USD", timezone: "Etc/UTC", habitWindowDays: 90, habits: stats, profile, findings: [], allTime: stats, bySymbol: [], byHour: [], recentTrades: [] };
    const response = await answerQuestion(store, session, { messages: [{ role: "user", content: "Should I buy BTC now?" }], facts });
    expect(await response.text()).toMatch(/can't give buy or sell signals/);
    expect(usage.map((entry) => entry.status)).toEqual(["refused"]);
  });

  it("continues a stopped answer with the server's own instruction", async () => {
    const { store } = memoryStore();
    const facts = { currency: "USD", timezone: "Etc/UTC", habitWindowDays: 90, habits: stats, profile, findings: [], allTime: stats, bySymbol: [], byHour: [], recentTrades: [] };
    const messages = [{ role: "user" as const, content: "Which symbols cost me the most?" }, { role: "assistant" as const, content: "You lose most on" }];
    await expect(answerQuestion(store, session, { messages, facts })).rejects.toThrow(/Ask a question/);
    await answerQuestion(store, session, { messages, facts, resume: true });
    const sent = (streamChat.mock.calls.at(-1) as unknown as [{ messages: Array<{ role: string; content: string }> }])[0].messages;
    expect(sent.at(-2)).toEqual({ role: "assistant", content: "You lose most on" });
    expect(sent.at(-1)).toMatchObject({ role: "user", content: expect.stringMatching(/^Continue your previous answer/) });
  });
});
