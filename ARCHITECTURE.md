# Mychart Architecture

Mychart is a focused trading analysis workspace with an AI assistant that records, measures, and points out habits and flaws across the trader's own logged activity. The trader makes every decision.

## Folder Tree

```text
src/
├── app/                      # Next.js 16 App Router (routing, metadata, error boundaries only)
│   ├── (marketing)/          # Public static landing page (no chart, AI, or admin JS)
│   ├── (auth)/               # Sign-in and sign-up routes (noindex)
│   ├── (workspace)/          # Protected charting & trade workspace (noindex)
│   ├── (admin)/              # Protected admin routes (noindex, requireAdmin)
│   ├── error.tsx
│   ├── global-error.tsx
│   ├── globals.css           # Design tokens (colour, type, spacing, radius, motion)
│   ├── layout.tsx
│   └── not-found.tsx
├── components/
│   ├── theme-toggle.tsx
│   └── ui/                   # shadcn-style primitives (Heroicons only)
├── db/
│   ├── index.ts              # Lazy Neon HTTP + Drizzle client
│   ├── seed.ts               # Clearly marked [TEST DATA] seed script
│   ├── migrations/           # Committed Drizzle Kit SQL migrations
│   └── schema/               # Domain-split PostgreSQL schema (15 tables)
│       ├── users.ts          # profiles, audit_logs
│       ├── trades.ts         # trading_accounts, account_cashflows, trades, trade_fills, journal_notes, tags, trade_tags
│       ├── chart.ts          # watchlists, watchlist_items, chart_layouts, drawings
│       ├── assistant.ts      # ai_reports, habit_observations
│       └── index.ts
├── features/
│   ├── marketing/            # Landing components, SEO helpers
│   ├── auth/                 # Zod schemas, HMAC session helpers, requireUser/requireAdmin, forms
│   ├── chart/                # Workspace shell, Zustand store, KLineChart engine, market data
│   ├── trades/               # Trade CRUD, CSV import, broker adapter interface
│   ├── analytics/            # Pure tested metric calculations and formulas
│   ├── assistant/            # Groq review client, Zod-validated AI output
│   └── admin/                # Admin views and audit tooling
├── lib/
│   ├── env.ts                # Zod v4 startup environment validation
│   ├── query-provider.tsx    # TanStack Query v5 client provider
│   ├── theme-provider.tsx    # Light/dark theme context (useSyncExternalStore)
│   └── utils.ts
└── proxy.ts                  # Next.js 16 Proxy guarding /workspace/* and /admin/*
```

## Data Flow

1. **Request boundary:** `src/proxy.ts` performs fast cookie checks and redirects unauthenticated requests from `/workspace/*` and `/admin/*` to `/sign-in`.
2. **Server verification:** Server Components, Server Actions, and Route Handlers call `requireUser()` or `requireAdmin()` and verify ownership with `assertOwner()` — never relying on `proxy.ts` alone.
3. **Validation boundary:** Every external input and output (env vars, forms, route handlers, CSV rows, market candles, Groq responses) is parsed with Zod.
4. **State split:** Zustand holds ephemeral chart/workspace UI state. TanStack Query manages client-fetched server state. React Context is reserved for theme and dependency injection.
5. **Metrics vs. AI:** Trade performance metrics (net P&L, ROI, win rate, profit factor, expectancy, R-multiple, drawdown, streaks) are computed purely in tested TypeScript functions — never by AI. Groq reviews logged activity and rules only.

## Database Schema Summary

- **Identity & audit:** `profiles` (`role`, `status`, preferences, `trading_rules`), `audit_logs`
- **Trading & journal:** `trading_accounts` (`base_currency`), `account_cashflows` (`deposit` | `withdrawal`), `trades` (`source`: `manual` | `csv` | `broker`, exact `numeric` money/quantities, UTC `timestamptz`, unique `(account_id, external_id)` for duplicate detection), `trade_fills` (partial fills), `journal_notes`, `tags`, `trade_tags`
- **Charting:** `watchlists`, `watchlist_items`, `chart_layouts` (`chart_type`, `indicators` JSONB), `drawings` (per user, layout, symbol, timeframe)
- **Assistant:** `ai_reports`, `habit_observations`

## Chart Workspace

```text
src/features/chart/
├── types/          # ChartEngine, MarketDataProvider, indicator and storage contracts
├── indicators/     # Pure, unit-tested indicator maths and the indicator catalogue
├── engine/         # KLineChart adapter (the only code that imports klinecharts)
│   └── overlays/   # Custom drawing tools: fib, positions, ranges, shapes, text
├── market/         # Browser MarketDataProvider: API client, Gate.io WebSocket, polling
├── server/         # Upstream sources (Gate.io, Twelve Data, OANDA), credit budget, cached market service
├── persistence/    # ChartStorage implementation (per-user browser storage)
├── store/          # Zustand: chart settings, drawings + undo history, workspace UI, feed
├── hooks/          # Engine sync, persistence, shortcuts, quotes, symbol search
└── components/     # Top bar, drawing toolbar, canvas, side panel, status bar, dialogs
```

**Data flow.** The browser calls `/api/market/{candles,quotes,search}`. Each route checks the session, validates the query with Zod, and calls the cached market service. Responses from Gate.io (crypto) and Twelve Data (forex, stocks, indices, ETFs, commodities) are parsed with Zod. The Twelve Data key stays on the server. Live crypto bars stream from the Gate.io WebSocket in the browser.

**Providers.** Crypto comes from Gate.io and stocks and ETFs from Twelve Data. Currency pairs and metals can come from OANDA or Twelve Data. The trader picks one in Chart settings › Data (`appearance.data.provider`: `auto`, `oanda` or `twelvedata`). `market/provider-routing.ts` swaps the source only at request time, so watchlists, drawings and alerts keep their saved keys. OANDA's own index and commodity markets are found through search when OANDA is set up. FOREX.com is listed as coming soon: its API needs a key from FOREX.com support and signs in with the account password.

**OANDA.** This is optional and enabled by `OANDA_API_TOKEN` and `OANDA_ACCOUNT_ID` (practice or live). Candles and quotes go through REST. Live prices come from one shared upstream pricing stream per server process (`oanda-stream-hub.ts`), relayed to each chart through `/api/market/stream` as server-sent events. The browser builds candles from the ticks (`market/tick-candles.ts`). If the stream is unavailable, the chart falls back to polling.

**Twelve Data allowance.** `credit-budget.ts` holds spending under `TWELVE_DATA_CREDITS_PER_MINUTE` and `TWELVE_DATA_CREDITS_PER_DAY`. A few credits a minute are reserved for the chart over the watchlist and search. When the allowance is used up, the last good result is served instead of an error. The budget is kept per server process. Polling follows the timeframe (1 minute intraday, 2 minutes for hourly charts, 5 minutes for daily and above). It also pauses while the market is closed (`market/market-hours.ts`). Twelve Data quotes are cached for 5 minutes.

**Engine boundary.** Features talk only to `ChartEngine`. `KLineChartEngine` implements it and is loaded with a dynamic import, so no chart code reaches the landing page or the server. Indicators are computed by Mychart's own tested functions and registered as KLineChart indicators. Heikin Ashi is a tested data transform.

**Persistence.** The session (symbol, timeframe, chart type, scale, timezone, indicators, watchlist), named layouts, and drawings per symbol are saved through `ChartStorage`. Today that is per-user browser storage. The database tables and enums are ready for a server implementation once Neon Auth and the database are live.

**Chart settings and alerts.** `ChartAppearance` (candles, status line, scales, canvas, alerts) lives in its own Zustand store, is saved with the session, and is turned into KLineChart styles by `engine/klinechart-styles.ts`. The canvas background and watermark are a CSS layer behind the transparent chart canvas. Price alerts are stored through `ChartStorage`, drawn as draggable alert lines, and checked by `useAlertMonitor` against live prices (crypto) and 30-second quotes (other markets) using the tested `alerts/alert-crossing.ts`. They run only while the workspace is open.

**Drawing styles.** Each drawing carries a full `DrawingStyle` (line style, extend, fill with opacity or gradient, text with font and alignment). Overlays render it through `engine/overlays/style.ts` and the pure, tested `geometry.ts`. Older saved drawings are upgraded by the Zod schema.

## Trades and Performance

```text
src/features/trades/
├── types/         # Trade, Fill, TradingAccount, Cashflow, TradesRepository
├── schemas/       # Zod rules: decimals as strings, fills must open first and never over-close
├── import/        # CSV parsing (papaparse), column mapping, row parsing, fill grouping, duplicates,
│                  # TradeImporter interface (CSV today; read-only broker sync later behind it)
├── persistence/   # TradesRepository in per-user browser storage
├── markers/       # Trade results -> chart markers (fills and entry-to-exit links)
└── components/    # Trades panel, trade form, fill editor, import wizard, account dialog
src/features/analytics/
├── fx/            # Rate table: latest published rate on or before a day, via USD; null if missing
├── metrics/       # Pure, tested: trade result, summary, equity and drawdown, daily, filters
├── formulas.ts    # The single text definition of every metric, shown in tooltips
├── server/        # Frankfurter (ECB reference rates) behind /api/fx, cached
└── components/    # Performance panel, metric cards, equity curve, daily calendar
```

**Money.** Quantities, prices and fees are stored as decimal strings and calculated with `decimal.js`. A trade's P&L uses the average-cost method across fills. Fees are converted into the trade's currency at the fill time; a fee in the traded asset is valued at the fill price.

**Currencies.** Closed P&L is converted into the account's base currency on the close date. When a rate is missing the trade is left out of the totals and the panel says so. USDT and USDC count as US dollars only when the account turns that on.

**What counts.** Summary metrics use closed trades only. Drawdown is measured on starting balance plus cumulative P&L, so deposits cannot hide it; return uses starting balance plus deposits minus withdrawals.
