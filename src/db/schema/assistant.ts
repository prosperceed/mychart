import {
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { profiles } from "./users";

export const reviewSeverityEnum = pgEnum("review_severity", [
  "info",
  "caution",
  "critical",
]);

export const aiReportKindEnum = pgEnum("ai_report_kind", ["weekly", "trade"]);

export const aiUsageFeatureEnum = pgEnum("ai_usage_feature", ["weekly_review", "trade_review", "chat", "market_context"]);

export const aiUsageStatusEnum = pgEnum("ai_usage_status", ["ok", "error", "cached", "limited", "refused"]);

export const aiReports = pgTable(
  "ai_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    kind: aiReportKindEnum("kind").default("weekly").notNull(),
    cacheKey: text("cache_key"),
    tradeId: text("trade_id"),
    content: jsonb("content").$type<unknown>(),
    periodStart: timestamp("period_start", { withTimezone: true }).notNull(),
    periodEnd: timestamp("period_end", { withTimezone: true }).notNull(),
    tradesAnalyzed: integer("trades_analyzed").default(0).notNull(),
    modelUsed: text("model_used").notNull(),
    summary: text("summary").notNull(),
    metrics: jsonb("metrics")
      .$type<{
        currency: string;
        planAdherenceRate: number | null;
        ruleBreakCount: number;
      }>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("ai_reports_profile_created_idx").on(
      table.profileId,
      table.createdAt,
    ),
    uniqueIndex("ai_reports_profile_cache_key_idx").on(table.profileId, table.cacheKey),
  ],
);

export const aiUsage = pgTable(
  "ai_usage",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    feature: aiUsageFeatureEnum("feature").notNull(),
    status: aiUsageStatusEnum("status").notNull(),
    model: text("model"),
    inputTokens: integer("input_tokens").default(0).notNull(),
    outputTokens: integer("output_tokens").default(0).notNull(),
    estimatedCostUsd: numeric("estimated_cost_usd", { precision: 12, scale: 6 }),
    latencyMs: integer("latency_ms"),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("ai_usage_profile_created_idx").on(table.profileId, table.createdAt),
    index("ai_usage_created_idx").on(table.createdAt),
  ],
);

export const habitObservations = pgTable(
  "habit_observations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reportId: uuid("report_id")
      .notNull()
      .references(() => aiReports.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    severity: reviewSeverityEnum("severity").default("info").notNull(),
    finding: text("finding").notNull(),
    evidenceTradeIds: jsonb("evidence_trade_ids")
      .$type<string[]>()
      .default([])
      .notNull(),
    suggestion: text("suggestion").notNull(),
  },
  (table) => [index("habit_observations_report_idx").on(table.reportId)],
);

export const assistantConversations = pgTable(
  "assistant_conversations",
  {
    id: uuid("id").primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    turns: jsonb("turns").$type<unknown[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("assistant_conversations_profile_updated_idx").on(table.profileId, table.updatedAt)],
);
