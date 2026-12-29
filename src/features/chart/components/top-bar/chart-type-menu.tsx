"use client";

import {
  ChartBarIcon,
  ChartBarSquareIcon,
  PresentationChartLineIcon,
  Square3Stack3DIcon,
} from "@heroicons/react/24/outline";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import type { ComponentType, SVGProps } from "react";
import { Menu, MenuContent, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@/components/ui/menu";
import { useChartStore } from "../../store/chart-store";
import { CHART_TYPES, type ChartType } from "../../types/engine";

const TYPES: Record<ChartType, { label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }> = {
  candle: { label: "Candles", icon: ChartBarIcon },
  hollow_candle: { label: "Hollow candles", icon: ChartBarIcon },
  heikin_ashi: { label: "Heikin Ashi", icon: Square3Stack3DIcon },
  bar: { label: "Bars", icon: ChartBarSquareIcon },
  line: { label: "Line", icon: PresentationChartLineIcon },
  area: { label: "Area", icon: PresentationChartLineIcon },
};

export function ChartTypeMenu() {
  const chartType = useChartStore((state) => state.chartType);
  const setChartType = useChartStore((state) => state.setChartType);
  const Current = TYPES[chartType].icon;

  return (
    <Menu>
      <MenuTrigger
        aria-label={`Chart type, current ${TYPES[chartType].label}`}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[0.8125rem] text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg"
      >
        <Current className="h-[18px] w-[18px]" aria-hidden="true" />
        <span className="hidden xl:inline">{TYPES[chartType].label}</span>
        <ChevronDownIcon className="h-3.5 w-3.5" aria-hidden="true" />
      </MenuTrigger>
      <MenuContent className="w-52">
        <MenuLabel>Chart type</MenuLabel>
        <MenuRadioGroup value={chartType} onValueChange={(value) => setChartType(value as ChartType)}>
          {CHART_TYPES.map((type) => {
            const Icon = TYPES[type].icon;
            return (
              <MenuRadioItem key={type} value={type}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {TYPES[type].label}
              </MenuRadioItem>
            );
          })}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
