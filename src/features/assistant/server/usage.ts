import "server-only";
import { aiConfig, estimateCostUsd } from "@/lib/ai/config";
import type { Usage } from "@/lib/ai/groq-client";
import { ApiError } from "@/lib/server/api-error";
import type { AssistantStore, UsageEntry, UsageFeature } from "./assistant-store";

const DAY = 86_400_000;
const STORE_TIMEOUT_MS = 8_000;

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("assistant store timed out")), STORE_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function storeCall<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await withTimeout(run());
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error("assistant store failed", error);
    throw new ApiError("The assistant is unavailable right now. Everything else keeps working.", 503);
  }
}

export async function assertWithinLimit(store: AssistantStore, profileId: string, feature: UsageFeature, now: number) {
  const config = aiConfig();
  const chat = feature === "chat";
  const limit = chat ? config.dailyChats : config.dailyReports;
  const features: UsageFeature[] = chat ? ["chat"] : ["weekly_review", "trade_review"];
  const used = await storeCall(() => store.countUsage(profileId, features, Math.floor(now / DAY) * DAY));
  if (used < limit) return;
  await record(store, { profileId, feature, status: "limited", model: null, error: null }, null, null);
  throw new ApiError(`You have used today's ${limit} ${chat ? "questions" : "reviews"}. They reset at 00:00 UTC.`, 429);
}

export async function record(
  store: AssistantStore,
  entry: Pick<UsageEntry, "profileId" | "feature" | "status" | "model" | "error">,
  usage: Usage | null,
  startedAt: number | null,
) {
  const tokens = usage ?? { inputTokens: 0, outputTokens: 0 };
  await store
    .logUsage({
      ...entry,
      inputTokens: tokens.inputTokens,
      outputTokens: tokens.outputTokens,
      estimatedCostUsd: usage && entry.model ? estimateCostUsd(entry.model, tokens.inputTokens, tokens.outputTokens) : null,
      latencyMs: startedAt === null ? null : Date.now() - startedAt,
    })
    .catch((error: unknown) => console.error("assistant usage log failed", error));
}
