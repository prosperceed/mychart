"use client";

import { cn } from "@/lib/utils";
import { DEFAULT_WATCHLIST } from "../data/default-watchlist";
import { useWorkspaceStore } from "../store/workspace-store";

export function WatchlistRail() {
  const activeSymbol = useWorkspaceStore((state) => state.activeSymbol);
  const setActiveSymbol = useWorkspaceStore((state) => state.setActiveSymbol);

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-l border-border bg-surface lg:flex">
      <div className="flex h-12 items-center justify-between border-b border-border px-4">
        <h2 className="font-mono text-[0.6875rem] font-semibold tracking-[0.08em] text-fg-muted uppercase">
          Watchlist
        </h2>
        <span className="font-mono text-[0.625rem] text-fg-subtle">
          {DEFAULT_WATCHLIST.length} pairs
        </span>
      </div>

      <ul className="flex-1 divide-y divide-border overflow-y-auto">
        {DEFAULT_WATCHLIST.map((item) => {
          const isActive = item.symbol === activeSymbol;
          return (
            <li key={item.symbol}>
              <button
                type="button"
                onClick={() => setActiveSymbol(item.symbol)}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-3 text-left transition-colors",
                  isActive ? "bg-accent-tint" : "hover:bg-surface-subtle/70",
                )}
              >
                <div>
                  <div
                    className={cn(
                      "font-mono text-[0.8125rem] font-medium",
                      isActive ? "text-accent" : "text-fg",
                    )}
                  >
                    {item.label}
                  </div>
                  <div className="mt-0.5 text-[0.7rem] text-fg-subtle capitalize">
                    {item.assetClass}
                  </div>
                </div>
                {isActive ? (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
