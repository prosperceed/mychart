import "server-only";
import { createHash } from "node:crypto";
import type { AuthSession } from "@/features/auth/schemas/auth.schema";
import { aiConfig } from "@/lib/ai/config";
import { completeStructured } from "@/lib/ai/groq-client";
import { ApiError } from "@/lib/server/api-error";
import type { ReportRequest } from "../schemas/evidence.schema";
import { modelReportSchema, storedReportSchema, type StoredReport } from "../schemas/report.schema";
import type { AssistantStore } from "./assistant-store";
import { codeOnlyReport, groundReport } from "./ground";
import { PROMPT_VERSION, reportMessages } from "./prompts";
import { assertWithinLimit, record, storeCall } from "./usage";

const MIN_CLOSED_TRADES = 3;

function scopeOf(request: ReportRequest) {
  if (request.kind === "weekly") {
    return { feature: "weekly_review" as const, tradeId: null, from: request.weekStart, to: request.weekEnd, analysed: request.week.closedTrades, enough: request.habits.closedTrades >= MIN_CLOSED_TRADES };
  }
  const time = request.trade.closedAt ?? request.trade.openedAt;
  return { feature: "trade_review" as const, tradeId: request.trade.id, from: request.trade.openedAt, to: time, analysed: 1, enough: request.trade.status === "closed" };
}

export async function createReport(store: AssistantStore, session: AuthSession, request: ReportRequest, now = Date.now()): Promise<{ report: StoredReport; cached: boolean }> {
  const config = aiConfig();
  const scope = scopeOf(request);
  if (!scope.enough) {
    const reason = request.kind === "weekly" ? `Not enough closed trades yet. Reviews need at least ${MIN_CLOSED_TRADES} in the last 90 days.` : "This trade is still open. Reviews cover closed trades.";
    return { report: codeOnlyReport(request, now, reason), cached: false };
  }
  const model = request.kind === "weekly" ? config.reviewModel : config.lightModel;
  const profileId = await storeCall(() => store.profileId(session));
  const cacheKey = createHash("sha256").update(JSON.stringify({ PROMPT_VERSION, model, request })).digest("hex");
  const cached = storedReportSchema.safeParse(await storeCall(() => store.findReport(profileId, cacheKey)));
  if (cached.success) {
    await record(store, { profileId, feature: scope.feature, status: "cached", model, error: null }, null, null);
    return { report: cached.data, cached: true };
  }

  await assertWithinLimit(store, profileId, scope.feature, now);
  const startedAt = Date.now();
  try {
    const { data, usage } = await completeStructured({ model, messages: reportMessages(request), schema: modelReportSchema, name: "trading_review", timeoutMs: config.reportTimeoutMs });
    const report = groundReport(data, request, model, now);
    await record(store, { profileId, feature: scope.feature, status: "ok", model, error: null }, usage, startedAt);
    await storeCall(() =>
      store.saveReport({ profileId, cacheKey, tradeId: scope.tradeId, periodStart: scope.from, periodEnd: scope.to, tradesAnalyzed: scope.analysed, currency: request.currency, report }),
    );
    return { report, cached: false };
  } catch (error) {
    const message = error instanceof ApiError ? error.message : "unexpected error";
    await record(store, { profileId, feature: scope.feature, status: "error", model, error: message }, null, startedAt);
    throw error;
  }
}
