"use client";

import { inputClass } from "@/features/trades/components/field";
import { useTradesUiStore } from "@/features/trades/store/trades-ui-store";
import type { Trade, TradeSide } from "@/features/trades/types/trade";
import { cn } from "@/lib/utils";

const DAY = 86_400_000;
const PERIODS = [
  { key: "all", label: "All", days: null },
  { key: "7", label: "7D", days: 7 },
  { key: "30", label: "30D", days: 30 },
  { key: "90", label: "90D", days: 90 },
  { key: "365", label: "1Y", days: 365 },
] as const;

export function PerformanceFilters({ trades }: { trades: Trade[] }) {
  const filters = useTradesUiStore((state) => state.filters);
  const setFilters = useTradesUiStore((state) => state.setFilters);
  const symbols = [...new Set(trades.map((trade) => trade.symbol))].sort();
  const setups = [...new Set(trades.map((trade) => trade.setup).filter(Boolean))].sort();
  const activeDays = filters.from === null ? null : Math.round(((filters.to ?? filters.from) - filters.from) / DAY);

  return (
    <div className="space-y-2 border-b border-border px-4 py-3">
      <div className="flex gap-1" role="group" aria-label="Period">
        {PERIODS.map((period) => {
          const active = period.days === null ? filters.from === null : activeDays === period.days;
          return (
            <button
              key={period.key}
              type="button"
              aria-pressed={active}
              onClick={() => {
                const now = Date.now();
                setFilters(period.days === null ? { from: null, to: null } : { from: now - period.days * DAY, to: now });
              }}
              className={cn(
                "h-7 flex-1 rounded-md font-mono text-[0.6875rem] transition-colors",
                active ? "bg-accent-tint text-accent" : "text-fg-muted hover:bg-surface-subtle hover:text-fg",
              )}
            >
              {period.label}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <select aria-label="Symbol" value={filters.symbol ?? ""} onChange={(event) => setFilters({ symbol: event.target.value || null })} className={cn(inputClass, "h-8 px-2 text-[0.75rem]")}>
          <option value="">All symbols</option>
          {symbols.map((symbol) => (
            <option key={symbol}>{symbol}</option>
          ))}
        </select>
        <select aria-label="Setup" value={filters.setup ?? ""} onChange={(event) => setFilters({ setup: event.target.value || null })} className={cn(inputClass, "h-8 px-2 text-[0.75rem]")}>
          <option value="">All setups</option>
          {setups.map((setup) => (
            <option key={setup}>{setup}</option>
          ))}
        </select>
        <select
          aria-label="Side"
          value={filters.side ?? ""}
          onChange={(event) => setFilters({ side: (event.target.value || null) as TradeSide | null })}
          className={cn(inputClass, "h-8 px-2 text-[0.75rem]")}
        >
          <option value="">Both sides</option>
          <option value="long">Long</option>
          <option value="short">Short</option>
        </select>
      </div>
    </div>
  );
}
