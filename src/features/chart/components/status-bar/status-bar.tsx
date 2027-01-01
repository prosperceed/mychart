"use client";

import { XMarkIcon } from "@heroicons/react/20/solid";
import { cn } from "@/lib/utils";
import { SOURCE_LABELS } from "../../data/instruments";
import { isMarketOpen } from "../../market/market-hours";
import { pollIntervalMs } from "../../market/market-provider";
import { routeSource } from "../../market/provider-routing";
import { useChartStore } from "../../store/chart-store";
import { useChartServices } from "../providers/chart-services";
import { useFeedStore } from "../../store/feed-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import type { PriceScaleMode } from "../../types/engine";
import { TimezoneClock } from "./timezone-clock";

const SCALES: Array<{ value: PriceScaleMode; label: string; title: string }> = [
  { value: "percent", label: "%", title: "Percentage scale" },
  { value: "log", label: "log", title: "Logarithmic scale" },
];

export function StatusBar() {
  const instrument = useChartStore((state) => state.instrument);
  const priceScale = useChartStore((state) => state.priceScale);
  const setPriceScale = useChartStore((state) => state.setPriceScale);
  const status = useFeedStore((state) => state.status);
  const notice = useWorkspaceStore((state) => state.notice);
  const setNotice = useWorkspaceStore((state) => state.setNotice);
  const timeframe = useChartStore((state) => state.timeframe);
  const { routing } = useChartServices();
  const source = routeSource(instrument, routing.choice, routing.available);
  const live = source === "gateio" || source === "oanda";
  const open = isMarketOpen({ ...instrument, source });

  const feedLabel =
    status.state === "loading"
      ? "Loading"
      : status.state === "error"
        ? "No data"
        : !open
          ? "Market closed"
          : live
            ? "Live"
            : pollIntervalMs(timeframe, source) < 60_000
              ? `Updates every ${pollIntervalMs(timeframe, source) / 1000} s`
              : `Updates every ${pollIntervalMs(timeframe, source) / 60_000} min`;

  return (
    <footer className="flex h-8 shrink-0 items-center gap-3 border-t border-border bg-surface px-3 text-[0.6875rem] text-fg-muted">
      <span className="flex items-center gap-1.5">
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            status.state === "ready" ? "bg-accent" : status.state === "error" ? "bg-danger" : "bg-fg-subtle",
            status.state === "ready" && live && open && "motion-safe:animate-pulse",
          )}
          aria-hidden="true"
        />
        {feedLabel}
      </span>
      <span className="hidden text-fg-subtle sm:inline">Data: {SOURCE_LABELS[source]}</span>
      {notice ? (
        <span role="status" className="flex items-center gap-1 rounded-md bg-danger-tint px-2 py-0.5 text-danger">
          {notice}
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>
            <XMarkIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </span>
      ) : null}

      <div className="ml-auto flex items-center gap-1">
        {SCALES.map((scale) => (
          <button
            key={scale.value}
            type="button"
            title={scale.title}
            aria-pressed={priceScale === scale.value}
            onClick={() => setPriceScale(priceScale === scale.value ? "normal" : scale.value)}
            className={cn(
              "h-6 rounded-md px-2 font-mono transition-colors",
              priceScale === scale.value ? "bg-accent-tint text-accent" : "hover:bg-surface-subtle hover:text-fg",
            )}
          >
            {scale.label}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
        <TimezoneClock />
      </div>
    </footer>
  );
}
