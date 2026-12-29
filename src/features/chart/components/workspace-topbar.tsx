"use client";

import { ViewColumnsIcon } from "@heroicons/react/24/outline";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useWorkspaceStore, type Timeframe } from "../store/workspace-store";

const TIMEFRAMES: Timeframe[] = ["5m", "15m", "1h", "4h", "1d", "1w"];

export function WorkspaceTopbar({
  displayName,
  sessionMode,
}: {
  displayName: string;
  sessionMode: "mock" | "neon";
}) {
  const activeSymbol = useWorkspaceStore((state) => state.activeSymbol);
  const activeTimeframe = useWorkspaceStore((state) => state.activeTimeframe);
  const activeView = useWorkspaceStore((state) => state.activeView);
  const watchlistOpen = useWorkspaceStore((state) => state.watchlistOpen);
  const setActiveTimeframe = useWorkspaceStore(
    (state) => state.setActiveTimeframe,
  );
  const toggleWatchlist = useWorkspaceStore((state) => state.toggleWatchlist);

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface/90 px-4 md:px-6">
      <div className="flex items-center gap-4">
        <span className="font-mono text-[0.9375rem] font-semibold tracking-tight text-fg">
          {activeSymbol}
        </span>

        {activeView === "chart" ? (
          <div
            role="group"
            aria-label="Chart timeframe"
            className="hidden items-center gap-1 rounded-full border border-border bg-surface-subtle p-1 sm:flex"
          >
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setActiveTimeframe(tf)}
                className={cn(
                  "rounded-full px-2.5 py-1 font-mono text-[0.6875rem] font-medium transition-colors",
                  activeTimeframe === tf
                    ? "bg-surface text-fg shadow-xs"
                    : "text-fg-muted hover:text-fg",
                )}
              >
                {tf}
              </button>
            ))}
          </div>
        ) : null}

        {sessionMode === "mock" ? (
          <Badge variant="subtle" className="hidden lg:inline-flex">
            Mock Session
          </Badge>
        ) : null}
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleWatchlist}
          aria-label={watchlistOpen ? "Hide watchlist" : "Show watchlist"}
          aria-pressed={watchlistOpen}
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors hover:border-border-strong",
            watchlistOpen
              ? "bg-accent-tint text-accent"
              : "bg-surface/80 text-fg-muted hover:text-fg",
          )}
        >
          <ViewColumnsIcon className="h-4 w-4" aria-hidden="true" />
        </button>

        <ThemeToggle />

        <span
          title={displayName}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-subtle font-mono text-[0.6875rem] font-semibold text-fg"
        >
          {initials || "TR"}
        </span>
      </div>
    </header>
  );
}
