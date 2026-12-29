"use client";

import { useWorkspaceStore } from "../store/workspace-store";
import { WatchlistRail } from "./watchlist-rail";
import { WorkspaceSidebar } from "./workspace-sidebar";
import { WorkspaceTopbar } from "./workspace-topbar";

interface WorkspaceShellProps {
  displayName: string;
  sessionMode: "mock" | "neon";
}

const VIEW_CONTENT = {
  chart: {
    eyebrow: "Chart canvas",
    title: "Focused workspace ready for market data.",
    body: "Select any symbol from the watchlist rail and switch timeframes above. Live OHLC candles and persistent drawing tools connect in the next phase.",
  },
  journal: {
    eyebrow: "Activity journal",
    title: "Record decisions while reasoning is fresh.",
    body: "Structured trade entries, pre-trade checklists, and rule adherence logs are modeled in the committed database schema and ready for form wiring.",
  },
  review: {
    eyebrow: "Habit review",
    title: "Measure patterns across your own sessions.",
    body: "The Groq-powered review assistant will evaluate logged journal entries against your stated rules without generating signals or executing trades.",
  },
};

export function WorkspaceShell({
  displayName,
  sessionMode,
}: WorkspaceShellProps) {
  const activeView = useWorkspaceStore((state) => state.activeView);
  const activeSymbol = useWorkspaceStore((state) => state.activeSymbol);
  const activeTimeframe = useWorkspaceStore((state) => state.activeTimeframe);
  const watchlistOpen = useWorkspaceStore((state) => state.watchlistOpen);

  const view = VIEW_CONTENT[activeView];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg text-fg">
      <WorkspaceSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <WorkspaceTopbar
          displayName={displayName}
          sessionMode={sessionMode}
        />

        <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto p-6 md:p-10">
          <div className="w-full max-w-xl rounded-2xl border border-border bg-surface p-8 md:p-10">
            <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
              {view.eyebrow}
              {activeView === "chart"
                ? ` · ${activeSymbol} · ${activeTimeframe}`
                : ""}
            </p>
            <h1 className="mt-3 text-[1.625rem] font-bold leading-[1.15] tracking-[-0.03em] text-fg">
              {view.title}
            </h1>
            <p className="mt-4 text-[0.9375rem] leading-[1.65] text-fg-muted">
              {view.body}
            </p>
          </div>
        </main>
      </div>

      {watchlistOpen ? <WatchlistRail /> : null}
    </div>
  );
}
