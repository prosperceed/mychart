import {
  boolean,
  index,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { drawings } from "./chart";
import { profiles } from "./users";

export const tradeSourceEnum = pgEnum("trade_source", [
  "manual",
  "csv",
  "broker",
]);

export const tradeSideEnum = pgEnum("trade_side", ["long", "short"]);

export const tradeStatusEnum = pgEnum("trade_status", ["open", "closed"]);

export const cashflowTypeEnum = pgEnum("cashflow_type", [
  "deposit",
  "withdrawal",
]);

export const tradingAccounts = pgTable(
  "trading_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    broker: text("broker"),
    baseCurrency: text("base_currency").default("USD").notNull(),
    initialBalance: numeric("initial_balance", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),
    isTestData: boolean("is_test_data").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("trading_accounts_profile_created_idx").on(
      table.profileId,
      table.createdAt,
    ),
  ],
);

export const accountCashflows = pgTable(
  "account_cashflows",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => tradingAccounts.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    type: cashflowTypeEnum("type").notNull(),
    amount: numeric("amount", { precision: 20, scale: 8 }).notNull(),
    currency: text("currency").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("account_cashflows_profile_time_idx").on(
      table.profileId,
      table.occurredAt,
    ),
    index("account_cashflows_account_time_idx").on(
      table.accountId,
      table.occurredAt,
    ),
  ],
);

export const trades = pgTable(
  "trades",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    accountId: uuid("account_id")
      .notNull()
      .references(() => tradingAccounts.id, { onDelete: "cascade" }),
    symbol: text("symbol").notNull(),
    side: tradeSideEnum("side").notNull(),
    status: tradeStatusEnum("status").default("open").notNull(),
    source: tradeSourceEnum("source").default("manual").notNull(),
    currency: text("currency").default("USD").notNull(),
    externalId: text("external_id"),
    drawingId: uuid("drawing_id").references(() => drawings.id, { onDelete: "set null" }),
    setup: text("setup"),
    leverage: numeric("leverage", { precision: 10, scale: 4 })
      .default("1")
      .notNull(),
    stopLoss: numeric("stop_loss", { precision: 20, scale: 8 }),
    takeProfit: numeric("take_profit", { precision: 20, scale: 8 }),
    stopChanges: jsonb("stop_changes").$type<Array<{ at: number; from: string | null; to: string | null }>>().default([]).notNull(),
    initialRiskAmount: numeric("initial_risk_amount", {
      precision: 20,
      scale: 8,
    }),
    openedAt: timestamp("opened_at", { withTimezone: true }).notNull(),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    isTestData: boolean("is_test_data").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("trades_profile_opened_idx").on(table.profileId, table.openedAt),
    index("trades_account_symbol_idx").on(table.accountId, table.symbol),
    uniqueIndex("trades_account_external_unique_idx").on(
      table.accountId,
      table.externalId,
    ),
  ],
);

export const tradeFills = pgTable(
  "trade_fills",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    side: tradeSideEnum("side").notNull(),
    quantity: numeric("quantity", { precision: 24, scale: 10 }).notNull(),
    price: numeric("price", { precision: 20, scale: 8 }).notNull(),
    fee: numeric("fee", { precision: 20, scale: 8 }).default("0").notNull(),
    feeCurrency: text("fee_currency").notNull(),
    externalFillId: text("external_fill_id"),
    executedAt: timestamp("executed_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("trade_fills_trade_time_idx").on(table.tradeId, table.executedAt),
    index("trade_fills_profile_time_idx").on(table.profileId, table.executedAt),
  ],
);

export const journalNotes = pgTable(
  "journal_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    tradeId: uuid("trade_id").references(() => trades.id, {
      onDelete: "set null",
    }),
    title: text("title"),
    body: text("body").notNull(),
    emotionalState: text("emotional_state"),
    followedPlan: boolean("followed_plan"),
    brokenRuleIds: jsonb("broken_rule_ids")
      .$type<string[]>()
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
    index("journal_notes_profile_created_idx").on(
      table.profileId,
      table.createdAt,
    ),
    index("journal_notes_trade_idx").on(table.tradeId),
  ],
);

export const tags = pgTable(
  "tags",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").default("#4e9a57").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("tags_profile_name_unique_idx").on(table.profileId, table.name),
  ],
);

export const tradeTags = pgTable(
  "trade_tags",
  {
    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.tradeId, table.tagId] })],
);
