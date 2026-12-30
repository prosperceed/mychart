"use client";

import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import { useTradesUiStore } from "@/features/trades/store/trades-ui-store";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export function TradeChips({ ids, results, limit = 8 }: { ids: string[]; results: TradeResult[]; limit?: number }) {
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const setEditing = useTradesUiStore((state) => state.setEditingTradeId);
  const byId = new Map(results.map((result) => [result.trade.id, result]));
  const shown = ids.filter((id) => byId.has(id)).slice(0, limit);
  if (shown.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1" aria-label="Trades behind this finding">
      {shown.map((id) => {
        const result = byId.get(id);
        if (!result) return null;
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              setEditing(id);
              openDialog("trade");
            }}
            className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[0.625rem] text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
          >
            {result.trade.symbol} · {dateFormat.format(result.openedAt)}
          </button>
        );
      })}
      {ids.length > shown.length ? <span className="px-1 py-0.5 text-[0.625rem] text-fg-subtle">+{ids.length - shown.length} more</span> : null}
    </div>
  );
}
