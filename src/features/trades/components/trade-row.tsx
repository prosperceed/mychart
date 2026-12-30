"use client";

import { ChartBarIcon } from "@heroicons/react/24/outline";
import { formatDuration, formatMoney, formatRatio, toneOf } from "@/features/analytics/format";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { INSTRUMENTS } from "@/features/chart/data/instruments";
import { CHART_COLORS } from "@/features/chart/engine/klinechart-theme";
import { useChartStore } from "@/features/chart/store/chart-store";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import { cn } from "@/lib/utils";

interface TradeRowProps {
  result: TradeResult;
  baseCurrency: string;
  onEdit: () => void;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const TONES = { up: CHART_COLORS.up, down: CHART_COLORS.down, flat: undefined };

export function TradeRow({ result, baseCurrency, onEdit }: TradeRowProps) {
  const { trade, status } = result;
  const watchlist = useWorkspaceStore((state) => state.watchlist);
  const setInstrument = useChartStore((state) => state.setInstrument);
  const instrument = [...watchlist, ...INSTRUMENTS].find((item) => item.symbol === trade.symbol);
  const pnl = status === "closed" ? (result.netPnlBase ?? result.netPnl) : result.averageExit ? result.netPnl : null;
  const currency = status === "closed" && result.netPnlBase ? baseCurrency : trade.currency;

  return (
    <li className="group relative">
      <button type="button" onClick={onEdit} className="w-full px-4 py-2.5 text-left transition-colors hover:bg-surface-subtle">
        <span className="flex items-center gap-2">
          <span className="font-mono text-[0.8125rem] font-medium">{trade.symbol}</span>
          <span
            className={cn(
              "rounded px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-wide uppercase",
              trade.side === "long" ? "bg-accent-tint text-accent" : "bg-danger-tint text-danger",
            )}
          >
            {trade.side}
          </span>
          {status === "open" ? <span className="text-[0.625rem] font-medium text-fg-subtle uppercase">Open</span> : null}
          <span className="ml-auto font-mono text-[0.8125rem] tabular-nums" style={{ color: TONES[toneOf(pnl)] }}>
            {pnl ? formatMoney(pnl, currency, { signed: true }) : status === "open" ? "" : "Needs a rate"}
          </span>
        </span>
        <span className="mt-0.5 flex gap-3 text-[0.6875rem] text-fg-subtle">
          <span>{dateFormat.format(result.openedAt)}</span>
          <span>{formatDuration(result.holdMs)}</span>
          {result.rMultiple ? <span>{formatRatio(result.rMultiple, "R")}</span> : null}
          {trade.setup ? <span className="truncate">{trade.setup}</span> : null}
          {status === "open" && pnl ? <span>realised so far</span> : null}
        </span>
      </button>
      {instrument ? (
        <button
          type="button"
          aria-label={`Show ${trade.symbol} on the chart`}
          onClick={() => setInstrument(instrument)}
          className="absolute right-3 bottom-1.5 hidden h-6 w-6 items-center justify-center rounded-md bg-surface text-fg-subtle hover:text-fg group-hover:flex focus-visible:flex"
        >
          <ChartBarIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </li>
  );
}
