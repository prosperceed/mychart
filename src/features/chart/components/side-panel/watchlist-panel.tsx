"use client";

import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { CHART_COLORS } from "../../engine/klinechart-theme";
import { useQuotes } from "../../hooks/use-quotes";
import { useChartStore } from "../../store/chart-store";
import { useFeedStore } from "../../store/feed-store";
import type { Quote } from "../../types/market";
import { sameInstrument, useWorkspaceStore } from "../../store/workspace-store";
import { ToolbarButton } from "../toolbar-button";
import { PanelHeader } from "./panel-header";

function withLivePrice(quote: Quote | undefined, live: number | undefined): Quote | undefined {
  if (!quote || live === undefined) return quote;
  const previousClose = quote.last / (1 + quote.changePercent / 100);
  return { ...quote, last: live, changePercent: ((live - previousClose) / previousClose) * 100 };
}

export function WatchlistPanel() {
  const watchlist = useWorkspaceStore((state) => state.watchlist);
  const remove = useWorkspaceStore((state) => state.removeFromWatchlist);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const instrument = useChartStore((state) => state.instrument);
  const setInstrument = useChartStore((state) => state.setInstrument);
  const quotes = useQuotes(watchlist);
  const livePrice = useFeedStore((state) => state.last?.close);

  return (
    <>
      <PanelHeader title="Watchlist">
        <ToolbarButton label="Add symbol" onClick={() => openDialog("symbol")}>
          <PlusIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      </PanelHeader>
      <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 border-b border-border px-4 py-1.5 font-mono text-[0.625rem] tracking-[0.06em] text-fg-subtle uppercase">
        <span>Symbol</span>
        <span className="text-right">Last</span>
        <span className="w-14 text-right">Chg%</span>
      </div>
      {watchlist.length === 0 ? (
        <p className="px-4 py-8 text-center text-[0.8125rem] text-fg-muted">
          Your watchlist is empty. Add a symbol to follow it here.
        </p>
      ) : null}
      <ul className="flex-1 overflow-y-auto py-1">
        {watchlist.map((item) => {
          const active = sameInstrument(item, instrument);
          const quote = withLivePrice(quotes.data.get(item.symbol), active ? livePrice : undefined);
          const change = quote?.changePercent ?? 0;
          return (
            <li key={`${item.source}:${item.symbol}`} className="group relative">
              <button
                type="button"
                onClick={() => setInstrument(item)}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "grid w-full grid-cols-[1fr_auto_auto] items-center gap-x-3 px-4 py-2 text-left transition-colors",
                  active ? "bg-accent-tint" : "hover:bg-surface-subtle",
                )}
              >
                <span className="min-w-0">
                  <span className={cn("block truncate font-mono text-[0.8125rem] font-medium", active && "text-accent")}>
                    {item.symbol}
                  </span>
                  <span className="block truncate text-[0.6875rem] text-fg-subtle">{item.name}</span>
                </span>
                <span className="text-right font-mono text-[0.75rem] tabular-nums">
                  {quote
                    ? quote.last.toLocaleString("en-US", { maximumFractionDigits: item.pricePrecision })
                    : "—"}
                </span>
                <span
                  className="w-14 text-right font-mono text-[0.75rem] tabular-nums"
                  style={{ color: quote ? (change >= 0 ? CHART_COLORS.up : CHART_COLORS.down) : undefined }}
                >
                  {quote ? `${change >= 0 ? "+" : ""}${change.toFixed(2)}%` : "—"}
                </span>
              </button>
              <button
                type="button"
                aria-label={`Remove ${item.symbol} from watchlist`}
                onClick={() => remove(item)}
                className="absolute top-1/2 right-1 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md bg-surface text-fg-subtle hover:text-danger group-hover:flex focus-visible:flex"
              >
                <XMarkIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-border px-4 py-2.5 text-[0.6875rem] leading-relaxed text-fg-subtle">
        The symbol on your chart updates live. Others refresh every 30 seconds, or every 5 minutes from Twelve Data, and pause while their market is closed. A dash means the data source has no quote for that symbol.
      </p>
    </>
  );
}
