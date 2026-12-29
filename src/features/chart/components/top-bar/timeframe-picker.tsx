"use client";

import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { Menu, MenuContent, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@/components/ui/menu";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useChartStore } from "../../store/chart-store";
import { TIMEFRAME_LABELS, TIMEFRAMES, type Timeframe } from "../../types/market";

const SHORT: Record<Timeframe, string> = {
  "1m": "1m",
  "5m": "5m",
  "15m": "15m",
  "30m": "30m",
  "1h": "1h",
  "4h": "4h",
  "1d": "D",
  "1w": "W",
  "1M": "M",
};

const FAVOURITES: Timeframe[] = ["1m", "5m", "15m", "1h", "4h", "1d", "1w"];

export function TimeframePicker() {
  const timeframe = useChartStore((state) => state.timeframe);
  const setTimeframe = useChartStore((state) => state.setTimeframe);

  return (
    <div className="flex items-center gap-0.5" role="group" aria-label="Timeframe">
      {FAVOURITES.map((item) => (
        <Tooltip key={item} content={TIMEFRAME_LABELS[item]}>
          <button
            type="button"
            onClick={() => setTimeframe(item)}
            aria-pressed={timeframe === item}
            className={cn(
              "hidden h-8 min-w-8 rounded-lg px-1.5 font-mono text-[0.75rem] font-medium transition-colors sm:inline-block",
              timeframe === item ? "bg-accent-tint text-accent" : "text-fg-muted hover:bg-surface-subtle hover:text-fg",
            )}
          >
            {SHORT[item]}
          </button>
        </Tooltip>
      ))}
      <Menu>
        <MenuTrigger
          aria-label="All timeframes"
          className={cn(
            "inline-flex h-8 items-center gap-0.5 rounded-lg px-1.5 font-mono text-[0.75rem] text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg",
            !FAVOURITES.includes(timeframe) && "text-accent",
          )}
        >
          <span className="sm:hidden">{SHORT[timeframe]}</span>
          <span className="hidden sm:inline">{FAVOURITES.includes(timeframe) ? "" : SHORT[timeframe]}</span>
          <ChevronDownIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </MenuTrigger>
        <MenuContent className="w-48">
          <MenuLabel>Timeframe</MenuLabel>
          <MenuRadioGroup value={timeframe} onValueChange={(value) => setTimeframe(value as Timeframe)}>
            {TIMEFRAMES.map((item) => (
              <MenuRadioItem key={item} value={item}>
                <span className="w-8 font-mono text-[0.75rem]">{SHORT[item]}</span>
                <span>{TIMEFRAME_LABELS[item]}</span>
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    </div>
  );
}
