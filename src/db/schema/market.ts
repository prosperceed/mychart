import { index, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const marketCache = pgTable(
  "market_cache",
  {
    key: text("key").primaryKey(),
    payload: jsonb("payload").$type<unknown>().notNull(),
    fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("market_cache_fetched_idx").on(table.fetchedAt)],
);

export const providerCredits = pgTable(
  "provider_credits",
  {
    provider: text("provider").notNull(),
    window: text("window").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    credits: integer("credits").default(0).notNull(),
  },
  (table) => [primaryKey({ columns: [table.provider, table.window, table.windowStart] })],
);
