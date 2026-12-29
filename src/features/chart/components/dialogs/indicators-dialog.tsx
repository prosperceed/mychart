"use client";

import { MagnifyingGlassIcon, PlusIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { DialogContent } from "@/components/ui/dialog";
import { INDICATORS } from "../../indicators/catalog";
import { useChartStore } from "../../store/chart-store";
import { INDICATOR_TYPES } from "../../types/indicator";
import { ActiveIndicatorRow } from "./active-indicator-row";

export function IndicatorsDialog() {
  const indicators = useChartStore((state) => state.indicators);
  const addIndicator = useChartStore((state) => state.addIndicator);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const available = INDICATOR_TYPES.filter((type) => {
    const definition = INDICATORS[type];
    return !needle || `${type} ${definition.name}`.toLowerCase().includes(needle);
  });

  return (
    <DialogContent title="Indicators" description="Every value is worked out in tested code inside Mychart." className="max-w-3xl">
      <div className="grid min-h-0 flex-1 md:grid-cols-[1fr_1.1fr]">
        <section className="flex min-h-0 flex-col border-b border-border md:border-r md:border-b-0" aria-label="Add an indicator">
          <label className="mx-4 mt-4 flex h-10 items-center gap-2.5 rounded-xl border border-border-strong bg-surface-subtle px-3 focus-within:border-accent">
            <MagnifyingGlassIcon className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search indicators"
              aria-label="Search indicators"
              className="h-full flex-1 bg-transparent text-[0.8125rem] outline-none placeholder:text-fg-subtle"
            />
          </label>
          <ul className="flex-1 overflow-y-auto p-2">
            {available.map((type) => {
              const definition = INDICATORS[type];
              return (
                <li key={type}>
                  <button
                    type="button"
                    onClick={() => addIndicator(type)}
                    className="group flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-subtle"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.8125rem] font-medium">{definition.name}</span>
                      <span className="block text-[0.75rem] text-fg-muted">{definition.description}</span>
                    </span>
                    <PlusIcon className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle group-hover:text-accent" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="flex min-h-0 flex-col" aria-label="Indicators on the chart">
          <h3 className="px-5 pt-4 pb-2 font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">
            On the chart · {indicators.length}
          </h3>
          {indicators.length === 0 ? (
            <p className="px-5 py-6 text-[0.8125rem] text-fg-muted">No indicators yet. Pick one from the list.</p>
          ) : null}
          <ul className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
            {indicators.map((indicator) => (
              <ActiveIndicatorRow key={indicator.id} indicator={indicator} />
            ))}
          </ul>
        </section>
      </div>
    </DialogContent>
  );
}
