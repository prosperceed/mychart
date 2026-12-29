import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { profiles } from "./users";

export const reviewSeverityEnum = pgEnum("review_severity", [
  "info",
  "caution",
  "critical",
]);

export const aiReports = pgTable(
  "ai_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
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
