"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { ASSET_CLASS_LABELS } from "../../data/instruments";
import { CHART_COLORS } from "../../engine/klinechart-theme";
import { useChartStore } from "../../store/chart-store";
import { useFeedStore } from "../../store/feed-store";
import { useWorkspaceStore } from "../../store/workspace-store";

export function SymbolButton() {
  const instrument = useChartStore((state) => state.instrument);
  const last = useFeedStore((state) => state.last);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const rising = last ? last.close >= last.open : true;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => openDialog("symbol")}
        className="group flex h-9 items-center gap-2 rounded-lg border border-transparent px-2.5 transition-colors hover:border-border hover:bg-surface-subtle"
        aria-label={`Change symbol, current ${instrument.symbol}`}
      >
        <MagnifyingGlassIcon className="h-4 w-4 text-fg-subtle group-hover:text-fg" aria-hidden="true" />
        <span className="font-mono text-[0.875rem] font-semibold tracking-tight">{instrument.symbol}</span>
        <span className="hidden rounded bg-surface-subtle px-1.5 py-0.5 text-[0.625rem] font-medium tracking-wide text-fg-muted uppercase xl:inline">
          {ASSET_CLASS_LABELS[instrument.assetClass]}
        </span>
      </button>
      {last ? (
        <span
          className="hidden font-mono text-[0.8125rem] tabular-nums md:inline"
          style={{ color: rising ? CHART_COLORS.up : CHART_COLORS.down }}
          aria-label="Last price"
        >
          {last.close.toLocaleString("en-US", {
            minimumFractionDigits: instrument.pricePrecision,
            maximumFractionDigits: instrument.pricePrecision,
          })}
        </span>
      ) : null}
    </div>
  );
}
