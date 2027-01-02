"use client";

import {
  ArrowsPointingOutIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  BellIcon,
  CalendarDaysIcon,
  Cog6ToothIcon,
  VariableIcon,
  CameraIcon,
  RectangleStackIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import type { ChartActions } from "../../hooks/use-chart-actions";
import { useCompactLayout } from "../../hooks/use-compact-layout";
import { setChartExpanded } from "../../hooks/use-expanded-chart";
import { useDrawingStore } from "../../store/drawing-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import { ToolbarButton } from "../toolbar-button";
import { AccountMenu } from "./account-menu";
import { ChartTypeMenu } from "./chart-type-menu";
import { SymbolButton } from "./symbol-button";
import { TimeframePicker } from "./timeframe-picker";

const ICON = "h-[18px] w-[18px]";
const Divider = () => <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />;

export function TopBar({ actions, displayName }: { actions: ChartActions; displayName: string }) {
  const { compact } = useCompactLayout();
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const openAlertDialog = useWorkspaceStore((state) => state.openAlertDialog);
  const canUndo = useDrawingStore((state) => state.past.length > 0);
  const canRedo = useDrawingStore((state) => state.future.length > 0);

  return (
    <header className="flex h-12 shrink-0 items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-border bg-surface px-2 [scrollbar-width:none]">
      <Link
        href="/"
        aria-label="Mychart homepage"
        className="mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-[0.75rem] font-bold text-accent-fg"
      >
        M
      </Link>
      <SymbolButton />
      <Divider />
      <TimeframePicker />
      <Divider />
      <ChartTypeMenu />
      <Divider />
      <ToolbarButton label="Indicators" hint="/" onClick={() => openDialog("indicators")} className="px-2">
        <VariableIcon className={ICON} aria-hidden="true" />
        <span className="hidden text-[0.8125rem] lg:inline">Indicators</span>
      </ToolbarButton>
      <ToolbarButton label="Create alert" hint="Alt A" onClick={() => openAlertDialog({})} className="px-2">
        <BellIcon className={ICON} aria-hidden="true" />
        <span className="hidden text-[0.8125rem] xl:inline">Alert</span>
      </ToolbarButton>
      <Divider />
      <ToolbarButton label="Undo" hint="Ctrl Z" disabled={!canUndo} onClick={actions.undo}>
        <ArrowUturnLeftIcon className={ICON} aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton label="Redo" hint="Ctrl Y" disabled={!canRedo} onClick={actions.redo}>
        <ArrowUturnRightIcon className={ICON} aria-hidden="true" />
      </ToolbarButton>

      <div className="ml-auto flex items-center gap-1">
        <ToolbarButton label="Layouts" hint="Ctrl S" onClick={() => openDialog("layouts")} className="px-2">
          <RectangleStackIcon className={ICON} aria-hidden="true" />
          <span className="hidden text-[0.8125rem] lg:inline">Layouts</span>
        </ToolbarButton>
        <ToolbarButton label="Go to date" hint="Alt G" onClick={() => openDialog("go-to-date")}>
          <CalendarDaysIcon className={ICON} aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Chart settings" onClick={() => openDialog("chart-settings")}>
          <Cog6ToothIcon className={ICON} aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Download snapshot" hint="Alt S" onClick={actions.screenshot}>
          <CameraIcon className={ICON} aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Full screen" hint={compact ? undefined : "Shift F"} onClick={compact ? () => void setChartExpanded(true) : actions.toggleFullscreen}>
          <ArrowsPointingOutIcon className={ICON} aria-hidden="true" />
        </ToolbarButton>
        <Divider />
        <AccountMenu displayName={displayName} />
      </div>
    </header>
  );
}
