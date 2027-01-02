"use client";

import { ChevronDoubleRightIcon } from "@heroicons/react/24/outline";
import { useFeedStore } from "../../store/feed-store";
import { useChartServices } from "../providers/chart-services";

export function LatestButton() {
  const atLatest = useFeedStore((state) => state.atLatest);
  const ready = useFeedStore((state) => state.status.state === "ready");
  const { engine } = useChartServices();
  if (atLatest || !ready) return null;

  return (
    <button
      type="button"
      onClick={() => engine?.scrollToLatest()}
      aria-label="Back to the latest candle"
      title="Back to the latest candle"
      className="absolute right-20 bottom-10 z-20 inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface/95 px-3 text-[0.75rem] font-medium text-fg shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)] backdrop-blur transition-colors hover:bg-surface-subtle motion-safe:animate-[mc-pop-in_var(--motion-base)_var(--ease-calm)]"
    >
      Latest
      <ChevronDoubleRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}
