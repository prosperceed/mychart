import "server-only";
import { and, count, eq, gte, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { aiReports, aiUsage, habitObservations } from "@/db/schema/assistant";
import { profiles } from "@/db/schema/users";
import type { AssistantStore } from "./assistant-store";

const COUNTED = ["ok", "error"] as const;

export const drizzleAssistantStore: AssistantStore = {
  async profileId(session) {
    const [row] = await getDb()
      .insert(profiles)
      .values({ authUserId: session.userId, email: session.email, displayName: session.displayName })
      .onConflictDoUpdate({ target: profiles.authUserId, set: { updatedAt: new Date() } })
      .returning({ id: profiles.id });
    return row.id;
  },

  async countUsage(profileId, features, since) {
    const [row] = await getDb()
      .select({ value: count() })
      .from(aiUsage)
      .where(and(eq(aiUsage.profileId, profileId), inArray(aiUsage.feature, features), inArray(aiUsage.status, [...COUNTED]), gte(aiUsage.createdAt, new Date(since))));
    return row?.value ?? 0;
  },

  async logUsage(entry) {
    await getDb()
      .insert(aiUsage)
      .values({ ...entry, estimatedCostUsd: entry.estimatedCostUsd === null ? null : entry.estimatedCostUsd.toFixed(6) });
  },

  async findReport(profileId, cacheKey) {
    const [row] = await getDb()
      .select({ content: aiReports.content })
      .from(aiReports)
      .where(and(eq(aiReports.profileId, profileId), eq(aiReports.cacheKey, cacheKey)))
      .limit(1);
    return row?.content ?? null;
  },

  async saveReport(saved) {
    const db = getDb();
    const [row] = await db
      .insert(aiReports)
      .values({
        profileId: saved.profileId,
        kind: saved.report.kind,
        cacheKey: saved.cacheKey,
        tradeId: saved.tradeId,
        content: saved.report,
        periodStart: new Date(saved.periodStart),
        periodEnd: new Date(saved.periodEnd),
        tradesAnalyzed: saved.tradesAnalyzed,
        modelUsed: saved.report.model ?? "none",
        summary: saved.report.headline,
        metrics: { currency: saved.currency, planAdherenceRate: null, ruleBreakCount: 0 },
      })
      .onConflictDoNothing()
      .returning({ id: aiReports.id });
    if (!row || saved.report.findings.length === 0) return;
    await db.insert(habitObservations).values(
      saved.report.findings.map((finding) => ({
        reportId: row.id,
        category: finding.pattern,
        severity: "caution" as const,
        finding: finding.title,
        evidenceTradeIds: finding.evidenceTradeIds,
        suggestion: finding.reflection || finding.explanation,
      })),
    );
  },
};
