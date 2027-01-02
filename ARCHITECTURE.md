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
│   ├── auth/                 # Session schema, getSession/requireUser/requireAdmin, Google sign-in UI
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
├── proxy.ts                  # Neon Auth middleware guarding /workspace/* and /admin/*
└── instrumentation.ts        # Prefers IPv4 and allows slower address fallback for outbound requests
```

## Data Flow

1. **Request boundary:** `src/proxy.ts` runs Neon Auth's `auth.middleware()`. It validates and refreshes the session cookie and redirects signed-out requests from `/workspace/*` and `/admin/*` to `/sign-in`.
2. **Server verification:** Server Components, Server Actions, and Route Handlers call `requireUser()` or `requireAdmin()` and verify ownership with `assertOwner()` — never relying on `proxy.ts` alone.
3. **Validation boundary:** Every external input and output (env vars, forms, route handlers, CSV rows, market candles, Groq responses) is parsed with Zod.
4. **State split:** Zustand holds ephemeral chart/workspace UI state. TanStack Query manages client-fetched server state. React Context is reserved for theme and dependency injection.
5. **Metrics vs. AI:** Trade performance metrics (net P&L, ROI, win rate, profit factor, expectancy, R-multiple, drawdown, streaks) are computed purely in tested TypeScript functions — never by AI. Groq reviews logged activity and rules only.

## Database Schema Summary

- **Identity & audit:** `profiles` (`role`, `status`, preferences, `trading_rules`), `audit_logs`
- **Trading & journal:** `trading_accounts` (`base_currency`), `account_cashflows` (`deposit` | `withdrawal`), `trades` (`source`: `manual` | `csv` | `broker`, exact `numeric` money/quantities, UTC `timestamptz`, unique `(account_id, external_id)` for duplicate detection), `trade_fills` (partial fills), `journal_notes`, `tags`, `trade_tags`
- **Charting:** `watchlists`, `watchlist_items`, `chart_layouts` (`chart_type`, `indicators` JSONB), `drawings` (per user, layout, symbol, timeframe)
- **Assistant:** `ai_reports`, `habit_observations`, `assistant_conversations`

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

**FOREX.com.** This is optional and enabled by `FOREXCOM_USERNAME`, `FOREXCOM_PASSWORD` and `FOREXCOM_APP_KEY`. StoneX issues the AppKey after you sign its API terms.
- **Sign-in:** the server logs in with `POST /v2/Session` and keeps the session token for 20 minutes, signing in again on a 401. Requests send `UserName` and `Session` headers.
- **Markets:** each symbol is resolved to a market ID through `/TradingAPI/market/search`, which needs the client account ID. Market names become app symbols (spaces become dashes).
- **Candles and quotes:** candles come from `barhistory` and `barhistorybefore` (mid prices, up to 4,000 bars, including the bar still forming). Quotes come from the last two daily bars.
- **Updates:** charts poll every 10 seconds while the market is open. Live streaming (Lightstreamer) is not used yet.
- **Credentials:** these credentials can trade, so use a demo account.

Traders choose between OANDA, FOREX.com and Twelve Data in Chart settings › Data. Automatic picks OANDA, then FOREX.com, then Twelve Data, whichever is set up.

**OANDA.** This is optional and enabled by `OANDA_API_TOKEN` and `OANDA_ACCOUNT_ID` (practice or live). Candles and quotes go through REST. Live prices come from one shared upstream pricing stream per server process (`oanda-stream-hub.ts`), relayed to each chart through `/api/market/stream` as server-sent events. The browser builds candles from the ticks (`market/tick-candles.ts`). If the stream is unavailable, the chart falls back to polling.

**Twelve Data allowance.** Every Twelve Data call goes through `withCredits`:
- **Shared cache:** `shared-cache.ts` checks this server's memory first, then the `market_cache` table, so all servers and restarts share one copy. Callers asking for the same key at the same time wait on a single request.
- **Shared credits:** only on a miss does it reserve a credit in `provider_credits`. Each minute and each UTC day is a counter row, reserved with a single conditional update, so every server shares one allowance. If the database is unreachable it falls back to an in-memory budget.
- **Background reserve:** background work (watchlist quotes, search) leaves 3 credits a minute and 15% of the day for charts.
- **One window for latest candles:** first loads and refreshes read one shared window per symbol and timeframe (1,000 or 5,000 candles, 1 credit either way).
- **Freshness:** latest candles stay fresh for 1 to 15 minutes by timeframe (`twelvedata-freshness.ts`), quotes for 10 minutes, searches for 7 days and history pages for 30 days. When the provider fails or the allowance is used up, the last good copy is served for up to 6 hours (latest), 1 day (quotes) or 30 days (history).
- **Errors are not cached:** rate-limit replies are never cached. "Not on this plan" quote answers are, so unsupported symbols don't spend credits.
- **Polling:** the browser polls by timeframe and pauses while the market is closed (`market/market-hours.ts`).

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

## Assistant

```
src/features/assistant/
├── patterns/     # Pattern detectors, thresholds in one file (THRESHOLDS, PATTERN_RULES)
├── evidence/     # Builds the weekly, single-trade and chat requests from trade results
├── profile/      # Trading style profile: sessions, symbols, setups, hold times, reward to risk, sizing
├── market/       # Safe markdown-lite parser for market briefings
├── conversation/ # Saving chats: serialization, titles, debounced sync, resuming stopped answers
├── schemas/      # Zod schemas for requests, the model's report and stored reports
├── server/       # Report, chat and market services, prompts, grounding, signal guard, output guard, limits, store
├── hooks/        # Browser API calls, chat streaming, report mutation
├── store/        # Assistant panel state
└── components/   # Panel, weekly review, trade review, findings, chat
src/lib/ai/       # Groq client (fetch, no SDK), browser search call, model config and cost estimates
```

**Who computes what.** Code computes every number and detects every pattern: oversizing after losses, revenge trading, overtrading, holding losers longer than winners, widened stops and weak symbols or hours. Each finding carries its sample size, its rule and the IDs of the trades behind it. Below a pattern's minimum sample it reports "not enough data". The model only explains these findings. Trades still live in the browser, so the browser runs the detectors and sends a Zod-validated request. The server validates it again.

**Reports and chat stay separate.** Groq structured outputs do not work with streaming or tool use. So reports call `completeStructured` with a strict JSON schema generated from Zod, and the answer is validated with Zod again. `groundReport` then drops any pattern that was not measured as found and any trade ID the code did not cite, and uses the code's sample sizes. Chat streams plain text through `streamChat`, answering from a fact sheet that code prepares.

**Style profile and honest verdicts.** `buildStyleProfile` measures how the trader usually trades: top symbols, results by session (UTC), setups, median hold time of winners and losers, planned and realized reward to risk, long share and sizing spread. It goes into every request. A single-trade review also gets `styleComparison`, which puts that trade beside the profile, so the model judges the decision against the trader's own habits rather than the outcome.

**Market context.** The composer switches between *My trading* and *Markets*. In Markets mode, `POST /api/assistant/market` takes a symbol, asset class and optional question. `completeWithSearch` calls Groq with the `browser_search` tool, without streaming or structured output, and returns the answer with the pages it read. The prompt asks for fixed sections (in brief, what is scheduled, what markets expect, how markets have reacted before, scenarios, what to watch, sources) and conditional scenarios only. Figures in a briefing come from the dated sources it cites, not from Mychart's code. `containsTradeInstruction` withholds any answer that drifts into entries, targets, stops or calls, and signal questions are answered from code. Briefings are cached in the shared market cache for an hour per symbol and question, have their own daily limit (`AI_DAILY_MARKET_LIMIT`, default 10) and time limit (`AI_MARKET_TIMEOUT_MS`), and render through a parser that allows only headings, bullets, bold and http(s) links.

**Models.** `AI_MODEL_REVIEW` (default `openai/gpt-oss-120b`) writes weekly reviews and answers chat. `AI_MODEL_LIGHT` (default `openai/gpt-oss-20b`) writes single-trade reviews.

**Guardrails.** The system prompt forbids signals, predictions and position instructions. `signal-guard.ts` answers signal requests from code without calling the model. Notes and imported text are sent as quoted JSON data, and the prompt says to ignore instructions inside them. Every route checks the session and only works on the requester's own data.

**Limits and logging.** Daily limits per user (`AI_DAILY_REPORT_LIMIT`, `AI_DAILY_CHAT_LIMIT`, `AI_DAILY_MARKET_LIMIT`) reset at 00:00 UTC. Every request writes an `ai_usage` row with feature, status (ok, error, cached, limited, refused), model, tokens, estimated cost and time taken. Reports are cached in `ai_reports` by a hash of the prompt version, model and request, and their findings are copied to `habit_observations`. Calls to Groq time out (`AI_REPORT_TIMEOUT_MS`, `AI_CHAT_TIMEOUT_MS`), and database calls time out after 8 s with a clear message. The assistant panel is lazy-loaded. The measured findings show without the model, and the rest of the workspace does not depend on it.

**Saved chats.** Each conversation is stored in `assistant_conversations` (one row per chat, turns as Zod-validated JSON, indexed on user and last update). The browser saves 1.2 s after the thread settles, at once when the user switches or starts a chat, and when the tab is hidden. It skips unchanged chats. Finished reviews and briefings are saved with their results, so reopening a chat never calls the model. Anything still loading is saved as interrupted, with Try again. `/api/assistant/conversations` lists, reads, saves and deletes. Every query filters on the requester's profile, and a save to another user's ID updates nothing and returns 404. Each user keeps the 50 most recent chats, up to 200 turns each. The assistant opens on the latest chat.

**Continuing a stopped answer.** A stopped or cut-off answer keeps its text and shows Continue. The browser drops a half-written last word and sends the history with `resume: true`. The server then checks that the last message is the assistant's and adds its own instruction to continue without repeating. The continuation streams into the same answer.

**Stop history.** Editing a saved trade's stop appends `{ at, from, to }` to `trade.stopChanges`, which the widened-stop check reads. Trades logged before this change have no history.

## Authentication

Mychart uses Neon Auth (Managed Better Auth, `@neon/auth`). Sign-in and sign-up offer Google only.

- `src/lib/auth/server.ts` creates the server instance from the validated `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET`. `src/lib/auth/client.ts` is the browser client.
- `/api/auth/[...path]` proxies every auth call to Neon. The Google button calls `authClient.signIn.social({ provider: "google" })` and returns to `/workspace`. A failed flow returns to `/sign-in?error=google`.
- `getSession()` maps Neon's user to `AuthSession` (`userId`, `email`, `displayName`, `image`) without touching the app database. `requireAdmin()` reads `profiles.role` and `profiles.status`. The assistant store creates the `profiles` row, keyed by `auth_user_id`, the first time it is needed.
- Users, sessions and OAuth accounts live in the `neon_auth` schema, which Neon manages. App tables live in `public` and are created by the Drizzle migrations.
- Development uses Neon's shared Google keys. Before launch: add your own Google OAuth client in Neon (Settings › Auth › OAuth providers) with the redirect URI `{NEON_AUTH_BASE_URL}/callback/google`, add the production origin to trusted domains, and turn off email and password sign-in in the Neon console so Google is the only method server-side as well.
