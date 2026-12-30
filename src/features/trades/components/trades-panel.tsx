"use client";

import { ArrowUpTrayIcon, Cog6ToothIcon, EyeIcon, EyeSlashIcon, PlusIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { usePerformanceData } from "@/features/analytics/hooks/use-performance-data";
import { PanelHeader } from "@/features/chart/components/side-panel/panel-header";
import { ToolbarButton } from "@/features/chart/components/toolbar-button";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import { useTradesUiStore } from "../store/trades-ui-store";
import { TradeRow } from "./trade-row";

export function TradesPanel() {
  const { account, results, loading } = usePerformanceData();
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const setEditing = useTradesUiStore((state) => state.setEditingTradeId);
  const showOnChart = useTradesUiStore((state) => state.showOnChart);
  const toggleShowOnChart = useTradesUiStore((state) => state.toggleShowOnChart);
  const sorted = [...results].sort((a, b) => (b.closedAt ?? b.openedAt) - (a.closedAt ?? a.openedAt));

  const add = () => {
    setEditing(null);
    openDialog("trade");
  };

  return (
    <>
      <PanelHeader title="Trades">
        <ToolbarButton label={showOnChart ? "Hide trades on chart" : "Show trades on chart"} active={showOnChart} onClick={toggleShowOnChart}>
          {showOnChart ? <EyeIcon className="h-4 w-4" aria-hidden="true" /> : <EyeSlashIcon className="h-4 w-4" aria-hidden="true" />}
        </ToolbarButton>
        <ToolbarButton label="Import CSV" onClick={() => openDialog("import-trades")}>
          <ArrowUpTrayIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Add trade" onClick={add}>
          <PlusIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      </PanelHeader>
      {account ? (
        <button
          type="button"
          onClick={() => openDialog("account")}
          className="flex items-center justify-between border-b border-border px-4 py-2 text-left text-[0.75rem] text-fg-muted hover:bg-surface-subtle"
        >
          <span>
            {account.name} · <span className="font-mono">{account.baseCurrency}</span>
          </span>
          <Cog6ToothIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
      {!loading && results.length === 0 ? (
        <div className="space-y-3 px-4 py-8 text-center">
          <p className="text-[0.8125rem] leading-relaxed text-fg-muted">
            No trades yet. Log one by hand or import a CSV from your broker or exchange.
          </p>
          <div className="flex justify-center gap-2">
            <Button size="sm" onClick={add}>
              Add trade
            </Button>
            <Button size="sm" variant="outline" onClick={() => openDialog("import-trades")}>
              Import CSV
            </Button>
          </div>
        </div>
      ) : null}
      <ul className="flex-1 divide-y divide-border overflow-y-auto">
        {account
          ? sorted.map((result) => (
              <TradeRow
                key={result.trade.id}
                result={result}
                baseCurrency={account.baseCurrency}
                onEdit={() => {
                  setEditing(result.trade.id);
                  openDialog("trade");
                }}
              />
            ))
          : null}
      </ul>
    </>
  );
}
