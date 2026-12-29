"use client";

import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { useChartStore } from "../../store/chart-store";
import { useFeedStore } from "../../store/feed-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import { useChartServices } from "../providers/chart-services";

export function ChartStatusOverlay() {
  const status = useFeedStore((state) => state.status);
  const instrument = useChartStore((state) => state.instrument);
  const timeframe = useChartStore((state) => state.timeframe);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const { engine, provider } = useChartServices();

  if (status.state === "loading") {
    return (
      <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 overflow-hidden" role="status" aria-label="Loading chart data">
        <span className="block h-full w-1/3 animate-[mc-progress_1.1s_var(--ease-calm)_infinite] bg-accent/70" />
      </div>
    );
  }

  if (status.state !== "error") return null;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-bg/80 p-6 backdrop-blur-[1px]">
      <div role="alert" className="max-w-sm rounded-2xl border border-border bg-surface p-6 text-center shadow-[0_24px_60px_-30px_rgba(0,0,0,0.6)]">
        <ExclamationTriangleIcon className="mx-auto h-6 w-6 text-danger" aria-hidden="true" />
        <h2 className="mt-3 text-[0.9375rem] font-semibold">No chart data for {instrument.symbol}</h2>
        <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-fg-muted">{status.message}</p>
        <div className="mt-5 flex justify-center gap-2">
          <Button size="sm" variant="outline" onClick={() => openDialog("symbol")}>
            Pick another symbol
          </Button>
          <Button size="sm" onClick={() => engine?.load(instrument, timeframe, provider)}>
            Try again
          </Button>
        </div>
      </div>
    </div>
  );
}
