"use client";

import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { BookmarkIcon as BookmarkOutline } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolid } from "@heroicons/react/24/solid";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { TIMEFRAME_SPECS, type TimeframeSpec } from "../../market/timeframes";
import { useChartStore } from "../../store/chart-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import { TIMEFRAMES, type Timeframe } from "../../types/market";

const GROUPS: Array<TimeframeSpec["group"]> = ["Minutes", "Hours", "Days"];

export function TimeframePicker() {
  const timeframe = useChartStore((state) => state.timeframe);
  const setTimeframe = useChartStore((state) => state.setTimeframe);
  const favourites = useWorkspaceStore((state) => state.favouriteTimeframes);
  const toggleFavourite = useWorkspaceStore((state) => state.toggleFavouriteTimeframe);
  const [open, setOpen] = useState(false);
  const inline = favourites.includes(timeframe) ? favourites : TIMEFRAMES.filter((item) => favourites.includes(item) || item === timeframe);

  return (
    <div className="flex items-center gap-0.5" role="group" aria-label="Timeframe">
      {inline.map((item) => (
        <Tooltip key={item} content={TIMEFRAME_SPECS[item].label}>
          <button
            type="button"
            onClick={() => setTimeframe(item)}
            aria-pressed={timeframe === item}
            className={cn(
              "hidden h-8 min-w-8 rounded-lg px-1.5 font-mono text-[0.75rem] font-medium transition-colors sm:inline-block",
              timeframe === item ? "bg-accent-tint text-accent" : "text-fg-muted hover:bg-surface-subtle hover:text-fg",
            )}
          >
            {TIMEFRAME_SPECS[item].short}
          </button>
        </Tooltip>
      ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          aria-label="All timeframes"
          className="inline-flex h-8 items-center gap-0.5 rounded-lg px-1.5 font-mono text-[0.75rem] text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg"
        >
          <span className="sm:hidden">{TIMEFRAME_SPECS[timeframe].short}</span>
          <ChevronDownIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent className="max-h-[min(34rem,80vh)] w-60 overflow-y-auto">
          <p className="px-2.5 pt-1.5 pb-2 text-[0.6875rem] text-fg-subtle">Bookmark a timeframe to pin it to the top bar.</p>
          {GROUPS.map((group) => (
            <section key={group} className="border-t border-border py-1 first:border-t-0">
              <h3 className="px-2.5 pt-1 pb-1 font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">{group}</h3>
              {TIMEFRAMES.filter((item) => TIMEFRAME_SPECS[item].group === group).map((item) => (
                <TimeframeRow
                  key={item}
                  timeframe={item}
                  active={item === timeframe}
                  favourite={favourites.includes(item)}
                  onSelect={() => {
                    setTimeframe(item);
                    setOpen(false);
                  }}
                  onToggleFavourite={() => toggleFavourite(item)}
                />
              ))}
            </section>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
}

interface TimeframeRowProps {
  timeframe: Timeframe;
  active: boolean;
  favourite: boolean;
  onSelect: () => void;
  onToggleFavourite: () => void;
}

function TimeframeRow({ timeframe, active, favourite, onSelect, onToggleFavourite }: TimeframeRowProps) {
  const spec = TIMEFRAME_SPECS[timeframe];
  const Mark = favourite ? BookmarkSolid : BookmarkOutline;
  return (
    <div className={cn("group flex items-center rounded-lg pr-1", active ? "bg-accent-tint" : "hover:bg-surface-subtle")}>
      <button type="button" onClick={onSelect} className={cn("flex flex-1 items-center gap-3 px-2.5 py-1.5 text-left text-[0.8125rem]", active && "text-accent")}>
        <span className="w-9 font-mono text-[0.75rem]">{spec.short}</span>
        {spec.label}
      </button>
      <button
        type="button"
        onClick={onToggleFavourite}
        aria-pressed={favourite}
        aria-label={favourite ? `Remove ${spec.label} from favourites` : `Add ${spec.label} to favourites`}
        className={cn(
          "inline-flex h-7 w-7 items-center justify-center rounded-md transition-opacity",
          favourite ? "text-accent" : "text-fg-subtle opacity-0 group-hover:opacity-100 hover:text-fg focus-visible:opacity-100",
        )}
      >
        <Mark className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
