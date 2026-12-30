"use client";

import { BookmarkIcon as MarkOutline } from "@heroicons/react/24/outline";
import { BookmarkIcon as MarkSolid } from "@heroicons/react/24/solid";
import { cn } from "@/lib/utils";
import { ASSET_CLASS_LABELS, SOURCE_LABELS } from "../../data/instruments";
import { routeSource } from "../../market/provider-routing";
import { sameInstrument, useWorkspaceStore } from "../../store/workspace-store";
import { useChartServices } from "../providers/chart-services";
import type { Instrument } from "../../types/market";

interface SymbolResultRowProps {
  instrument: Instrument;
  active: boolean;
  onHover: () => void;
  onChoose: () => void;
}

export function SymbolResultRow({ instrument, active, onHover, onChoose }: SymbolResultRowProps) {
  const watched = useWorkspaceStore((state) => state.watchlist.some((item) => sameInstrument(item, instrument)));
  const add = useWorkspaceStore((state) => state.addToWatchlist);
  const remove = useWorkspaceStore((state) => state.removeFromWatchlist);
  const Mark = watched ? MarkSolid : MarkOutline;
  const { routing } = useChartServices();

  return (
    <li role="option" aria-selected={active} onMouseEnter={onHover} className="px-2">
      <div className={cn("flex items-center gap-2 rounded-lg pr-2", active && "bg-surface-subtle")}>
        <button type="button" onClick={onChoose} className="flex min-w-0 flex-1 items-center gap-4 px-3 py-2.5 text-left">
          <span className="w-28 shrink-0 truncate font-mono text-[0.8125rem] font-semibold">{instrument.symbol}</span>
          <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-fg-muted">{instrument.name}</span>
          <span className="hidden shrink-0 text-[0.6875rem] text-fg-subtle sm:inline">
            {ASSET_CLASS_LABELS[instrument.assetClass]}
            {instrument.exchange ? ` · ${instrument.exchange}` : ""}
          </span>
          <span className="hidden w-20 shrink-0 text-right text-[0.6875rem] text-fg-subtle md:inline">
            {SOURCE_LABELS[routeSource(instrument, routing.choice, routing.available)]}
          </span>
        </button>
        <button
          type="button"
          aria-label={watched ? `Remove ${instrument.symbol} from watchlist` : `Add ${instrument.symbol} to watchlist`}
          aria-pressed={watched}
          onClick={() => (watched ? remove(instrument) : add(instrument))}
          className={cn(
            "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-surface",
            watched ? "text-accent" : "text-fg-subtle hover:text-fg",
          )}
        >
          <Mark className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
