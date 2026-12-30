import {
  index,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["trader", "admin"]);

export const userStatusEnum = pgEnum("user_status", ["active", "suspended"]);

export const themePreferenceEnum = pgEnum("theme_preference", [
  "light",
  "dark",
]);

export const timeframeEnum = pgEnum("timeframe", [
  "1m",
  "2m",
  "3m",
  "5m",
  "10m",
  "15m",
  "30m",
  "45m",
  "1h",
  "2h",
  "3h",
  "4h",
  "6h",
  "8h",
  "12h",
  "1d",
  "3d",
  "1w",
  "1M",
  "3M",
  "6M",
  "12M",
]);

export interface TradingRule {
  id: string;
  label: string;
  category: "risk" | "timing" | "execution" | "exit";
}

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    authUserId: text("auth_user_id").notNull().unique(),
    email: text("email").notNull().unique(),
    displayName: text("display_name").notNull(),
    role: userRoleEnum("role").default("trader").notNull(),
    status: userStatusEnum("status").default("active").notNull(),
    theme: themePreferenceEnum("theme").default("light").notNull(),
    defaultSymbol: text("default_symbol").default("BTCUSDT").notNull(),
    defaultTimeframe: timeframeEnum("default_timeframe").default("4h").notNull(),
    tradingRules: jsonb("trading_rules")
      .$type<TradingRule[]>()
      .default([])
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("profiles_email_idx").on(table.email),
    index("profiles_role_status_idx").on(table.role, table.status),
  ],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorProfileId: uuid("actor_profile_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .default({})
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("audit_logs_actor_created_idx").on(
      table.actorProfileId,
      table.createdAt,
    ),
    index("audit_logs_entity_idx").on(table.entityType, table.entityId),
  ],
);
