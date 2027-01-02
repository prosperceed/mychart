"use client";

import { ClipboardDocumentCheckIcon } from "@heroicons/react/24/outline";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { useAssistantStore } from "../store/assistant-store";
import { ComposerChip } from "./composer-chip";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const LIMIT = 8;

export function TradePicker({ results, disabled }: { results: TradeResult[]; disabled: boolean }) {
  const reviewTrade = useAssistantStore((state) => state.reviewTrade);
  const recent = results
    .filter((result) => result.status === "closed")
    .sort((a, b) => (b.closedAt ?? 0) - (a.closedAt ?? 0))
    .slice(0, LIMIT);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <ComposerChip icon={ClipboardDocumentCheckIcon} label="Review a trade" disabled={disabled} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-1.5">
        <p className="px-2 pt-1 pb-1.5 text-[0.6875rem] text-fg-subtle">Recent closed trades</p>
        {recent.length === 0 ? <p className="px-2 pb-2 text-[0.75rem] text-fg-muted">Close a trade first, then review it here.</p> : null}
        <ul className="space-y-0.5">
          {recent.map((result) => {
            const pnl = result.netPnlBase ?? result.netPnl;
            return (
              <li key={result.trade.id}>
                <button
                  type="button"
                  onClick={() => reviewTrade(result.trade.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[0.75rem] transition-colors hover:bg-surface-subtle"
                >
                  <span>
                    <span className="font-mono font-medium">{result.trade.symbol}</span> <span className="text-fg-subtle">· {result.trade.side}</span>
                  </span>
                  <span className="font-mono text-[0.6875rem] text-fg-muted tabular-nums">
                    {pnl ? `${pnl.isNegative() ? "" : "+"}${pnl.toFixed(2)}` : "–"} · {dateFormat.format(result.closedAt ?? result.openedAt)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
