"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ASSET_CLASS_LABELS } from "../../data/instruments";
import { useInstrumentSearch } from "../../hooks/use-instrument-search";
import { useChartStore } from "../../store/chart-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import type { AssetClass, Instrument } from "../../types/market";
import { SymbolResultRow } from "./symbol-result-row";

const FILTERS: Array<AssetClass | "all"> = ["all", "crypto", "forex", "stocks", "indices", "etf", "commodities"];

export function SymbolSearchDialog() {
  const initialQuery = useWorkspaceStore((state) => state.symbolQuery);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const setInstrument = useChartStore((state) => state.setInstrument);
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<AssetClass | "all">("all");
  const [cursor, setCursor] = useState(0);
  const { instruments, isSearching, error } = useInstrumentSearch(query);
  const results = filter === "all" ? instruments : instruments.filter((item) => item.assetClass === filter);
  const activeIndex = Math.min(cursor, Math.max(results.length - 1, 0));

  const choose = (instrument: Instrument) => {
    setInstrument(instrument);
    openDialog(null);
  };

  return (
    <DialogContent title="Symbol search" description="Crypto streams live from Gate.io. Other markets come from Twelve Data." className="max-w-2xl">
      <div className="border-b border-border px-5 py-3">
        <label className="flex h-11 items-center gap-3 rounded-xl border border-border-strong bg-surface-subtle px-3.5 focus-within:border-accent">
          <MagnifyingGlassIcon className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setCursor(Math.min(activeIndex + 1, results.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setCursor(Math.max(activeIndex - 1, 0));
              } else if (event.key === "Enter" && results[activeIndex]) {
                choose(results[activeIndex]);
              }
            }}
            placeholder="Search, for example BTC, EUR/USD, AAPL or gold"
            aria-label="Search symbols"
            className="h-full flex-1 bg-transparent font-mono text-[0.875rem] uppercase outline-none placeholder:font-sans placeholder:normal-case placeholder:text-fg-subtle"
          />
          {isSearching ? <span className="text-[0.6875rem] text-fg-subtle">Searching</span> : null}
        </label>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by market">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => {
                setFilter(item);
                setCursor(0);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-[0.75rem] transition-colors",
                filter === item ? "border-accent bg-accent-tint text-accent" : "border-border text-fg-muted hover:text-fg",
              )}
            >
              {item === "all" ? "All" : ASSET_CLASS_LABELS[item]}
            </button>
          ))}
        </div>
      </div>
      <ul className="min-h-40 flex-1 overflow-y-auto py-1.5" role="listbox" aria-label="Symbols">
        {results.map((instrument, index) => (
          <SymbolResultRow
            key={`${instrument.source}:${instrument.symbol}:${instrument.exchange ?? ""}`}
            instrument={instrument}
            active={index === activeIndex}
            onHover={() => setCursor(index)}
            onChoose={() => choose(instrument)}
          />
        ))}
        {results.length === 0 && !isSearching ? (
          <li className="px-5 py-10 text-center text-[0.8125rem] text-fg-muted">
            {error ? "Search is unavailable right now. Try again in a moment." : "No symbols match that search."}
          </li>
        ) : null}
      </ul>
    </DialogContent>
  );
}
