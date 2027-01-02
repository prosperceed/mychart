import type { AuthSession } from "@/features/auth/schemas/auth.schema";
import type { StoredReport } from "../schemas/report.schema";

export type UsageFeature = "weekly_review" | "trade_review" | "chat" | "market_context";
export type UsageStatus = "ok" | "error" | "cached" | "limited" | "refused";

export interface UsageEntry {
  profileId: string;
  feature: UsageFeature;
  status: UsageStatus;
  model: string | null;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number | null;
  latencyMs: number | null;
  error: string | null;
}

export interface SavedReport {
  profileId: string;
  cacheKey: string;
  tradeId: string | null;
  periodStart: number;
  periodEnd: number;
  tradesAnalyzed: number;
  currency: string;
  report: StoredReport;
}

export interface AssistantStore {
  profileId(session: AuthSession): Promise<string>;
  countUsage(profileId: string, features: UsageFeature[], since: number): Promise<number>;
  logUsage(entry: UsageEntry): Promise<void>;
  findReport(profileId: string, cacheKey: string): Promise<unknown>;
  saveReport(saved: SavedReport): Promise<void>;
}
