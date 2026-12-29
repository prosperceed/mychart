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
