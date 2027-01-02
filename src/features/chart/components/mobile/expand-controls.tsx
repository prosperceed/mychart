"use client";

import { ArrowsPointingInIcon, DevicePhoneMobileIcon } from "@heroicons/react/24/outline";
import { useCompactLayout } from "../../hooks/use-compact-layout";
import { setChartExpanded } from "../../hooks/use-expanded-chart";
import { useMobileStore } from "../../store/mobile-store";

export function ExpandControls() {
  const expanded = useMobileStore((state) => state.expanded);
  const { landscape } = useCompactLayout();
  if (!expanded) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => void setChartExpanded(false)}
        aria-label="Leave full screen"
        className="absolute top-2 right-2 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/90 text-fg shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)] backdrop-blur"
      >
        <ArrowsPointingInIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      {landscape ? null : (
        <p role="status" className="pointer-events-none absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface/90 px-3 py-1.5 text-[0.75rem] whitespace-nowrap text-fg-muted backdrop-blur">
          <DevicePhoneMobileIcon className="h-4 w-4 rotate-90" aria-hidden="true" />
          Turn your phone sideways for a wider chart
        </p>
      )}
    </>
  );
}
