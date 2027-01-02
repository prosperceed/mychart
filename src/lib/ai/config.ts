import "server-only";
import { getServerEnv } from "@/lib/env";

const PRICES_PER_MILLION: Record<string, { input: number; output: number }> = {
  "openai/gpt-oss-120b": { input: 0.33, output: 0.71 },
  "openai/gpt-oss-20b": { input: 0.17, output: 0.36 },
};

export function aiConfig() {
  const env = getServerEnv();
  return {
    apiKey: env.GROQ_API_KEY,
    reviewModel: env.AI_MODEL_REVIEW,
    lightModel: env.AI_MODEL_LIGHT,
    dailyReports: env.AI_DAILY_REPORT_LIMIT,
    dailyChats: env.AI_DAILY_CHAT_LIMIT,
    reportTimeoutMs: env.AI_REPORT_TIMEOUT_MS,
    chatTimeoutMs: env.AI_CHAT_TIMEOUT_MS,
    dailyMarket: env.AI_DAILY_MARKET_LIMIT,
    marketTimeoutMs: env.AI_MARKET_TIMEOUT_MS,
  };
}

export function estimateCostUsd(model: string, inputTokens: number, outputTokens: number): number | null {
  const price = PRICES_PER_MILLION[model];
  return price ? (inputTokens * price.input + outputTokens * price.output) / 1_000_000 : null;
}
