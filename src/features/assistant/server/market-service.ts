import "server-only";
import type { AuthSession } from "@/features/auth/schemas/auth.schema";
import { marketCacheStore } from "@/features/chart/server/market-cache-store";
import { createSharedCache, type SharedCache } from "@/features/chart/server/shared-cache";
import { aiConfig } from "@/lib/ai/config";
import { completeWithSearch } from "@/lib/ai/groq-search";
import { ApiError } from "@/lib/server/api-error";
import { marketBriefingSchema, type MarketBriefing, type MarketRequest } from "../schemas/market.schema";
import type { AssistantStore } from "./assistant-store";
import { containsTradeInstruction, splitSources, WITHHELD_ANSWER } from "./market-output";
import { MARKET_PROMPT_VERSION, marketMessages } from "./market-prompts";
import { asksForSignal } from "./signal-guard";
import { assertWithinLimit, record, storeCall } from "./usage";

const HOUR = 3_600_000;
const FRESHNESS = { freshMs: HOUR, staleMs: HOUR };

export const MARKET_SIGNAL_REPLY =
  "## In brief\nI can't give trade calls, targets or predictions. I can explain what is scheduled, what markets expect, and how they have usually reacted to similar news. Try asking, for example, how this pair tends to react to a surprise in inflation data.";

const holder = globalThis as typeof globalThis & { marketContextCache?: SharedCache };
const cache = () => (holder.marketContextCache ??= createSharedCache(marketCacheStore));

const parse = (payload: unknown) => {
  const parsed = marketBriefingSchema.safeParse(payload);
  return parsed.success ? parsed.data : null;
};

export async function marketContext(store: AssistantStore, session: AuthSession, request: MarketRequest, now = Date.now()): Promise<{ briefing: MarketBriefing; cached: boolean }> {
  if (request.question && asksForSignal(request.question)) {
    return { briefing: { content: MARKET_SIGNAL_REPLY, sources: [], generatedAt: now, withheld: false }, cached: false };
  }
  const profileId = await storeCall(() => store.profileId(session));
  const config = aiConfig();
  const model = config.reviewModel;
  const question = request.question?.toLowerCase().replace(/\s+/g, " ") ?? "briefing";
  const key = `ai-market:${MARKET_PROMPT_VERSION}:${request.symbol}:${question}:${Math.floor(now / HOUR)}`;

  let researched = false;
  const briefing = await cache()(key, FRESHNESS, parse, async () => {
    researched = true;
    await assertWithinLimit(store, profileId, "market_context", now);
    const startedAt = Date.now();
    try {
      const { content, sources: found, usage } = await completeWithSearch({ model, messages: marketMessages(request, now), timeoutMs: config.marketTimeoutMs });
      const { body, sources } = splitSources(content, found);
      const withheld = containsTradeInstruction(body);
      await record(store, { profileId, feature: "market_context", status: "ok", model, error: withheld ? "withheld: trade instruction" : null }, usage, startedAt);
      return { content: withheld ? WITHHELD_ANSWER : body, sources: withheld ? [] : sources, generatedAt: Date.now(), withheld };
    } catch (error) {
      await record(store, { profileId, feature: "market_context", status: "error", model, error: error instanceof ApiError ? error.message : "unexpected error" }, null, startedAt);
      throw error;
    }
  });
  return { briefing, cached: !researched };
}
