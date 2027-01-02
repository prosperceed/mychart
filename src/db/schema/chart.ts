import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { profiles, timeframeEnum } from "./users";

export const chartTypeEnum = pgEnum("chart_type", [
  "candle",
  "hollow_candle",
  "bar",
  "line",
  "area",
  "heikin_ashi",
]);

export const drawingToolEnum = pgEnum("drawing_tool", [
  "trend_line",
  "ray",
  "extended_line",
  "horizontal_line",
  "horizontal_ray",
  "vertical_line",
  "arrow",
  "parallel_channel",
  "rectangle",
  "rotated_rectangle",
  "circle",
  "ellipse",
  "triangle",
  "path",
  "polyline",
  "arc",
  "curve",
  "brush",
  "highlighter",
  "arrow_mark_up",
  "arrow_mark_down",
  "fib_retracement",
  "fib_extension",
  "price_range",
  "date_price_range",
  "long_position",
  "short_position",
  "text",
]);

export interface DrawingPoint {
  time: number;
  price: number;
}

export interface DrawingStyle {
  color: string;
  lineWidth: number;
  dashed: boolean;
  text?: string;
}

export interface IndicatorConfig {
  id: string;
  type: "MA" | "EMA" | "VWAP" | "BOLL" | "RSI" | "MACD" | "STOCH" | "ATR" | "VOL";
  params: Record<string, number>;
  visible: boolean;
}

export const watchlists = pgTable(
  "watchlists",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("watchlists_profile_idx").on(table.profileId)],
);

export const watchlistItems = pgTable(
  "watchlist_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    watchlistId: uuid("watchlist_id")
      .notNull()
      .references(() => watchlists.id, { onDelete: "cascade" }),
    symbol: text("symbol").notNull(),
    displayLabel: text("display_label").notNull(),
    assetClass: text("asset_class").default("crypto").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("watchlist_items_watchlist_idx").on(table.watchlistId),
    uniqueIndex("watchlist_items_unique_symbol_idx").on(
      table.watchlistId,
      table.symbol,
    ),
  ],
);

export const chartLayouts = pgTable(
  "chart_layouts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    symbol: text("symbol").notNull(),
    timeframe: timeframeEnum("timeframe").default("4h").notNull(),
    chartType: chartTypeEnum("chart_type").default("candle").notNull(),
    indicators: jsonb("indicators")
      .$type<IndicatorConfig[]>()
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
    index("chart_layouts_profile_updated_idx").on(
      table.profileId,
      table.updatedAt,
    ),
  ],
);

export const drawings = pgTable(
  "drawings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    layoutId: uuid("layout_id")
      .notNull()
      .references(() => chartLayouts.id, { onDelete: "cascade" }),
    symbol: text("symbol").notNull(),
    timeframe: timeframeEnum("timeframe").notNull(),
    tool: drawingToolEnum("tool").notNull(),
    points: jsonb("points").$type<DrawingPoint[]>().notNull(),
    style: jsonb("style").$type<DrawingStyle>().notNull(),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("drawings_profile_symbol_idx").on(table.profileId, table.symbol),
    index("drawings_layout_created_idx").on(table.layoutId, table.createdAt),
  ],
);

export const workspaceDocuments = pgTable(
  "workspace_documents",
  {
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    data: jsonb("data").$type<unknown>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.profileId, table.key] })],
);
