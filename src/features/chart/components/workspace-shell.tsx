"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { TradesServicesProvider } from "@/features/trades/components/providers/trades-services";
import { usePositionAutoClose } from "@/features/trades/hooks/use-position-auto-close";
import { useAlertMonitor } from "../hooks/use-alert-monitor";
import { useAlertPersistence } from "../hooks/use-alert-persistence";
import { useChartActions } from "../hooks/use-chart-actions";
import { useKeyboardShortcuts } from "../hooks/use-keyboard-shortcuts";
import { useSessionPersistence } from "../hooks/use-session-persistence";
import { ChartCanvas } from "./chart/chart-canvas";
import { DialogHost } from "./dialogs/dialog-host";
import { DrawingToolbar } from "./drawing-toolbar/drawing-toolbar";
import { ChartServicesProvider } from "./providers/chart-services";
import { SidePanel } from "./side-panel/side-panel";
import { StatusBar } from "./status-bar/status-bar";
import { TopBar } from "./top-bar/top-bar";
import type { ProviderAvailability } from "../types/market";

interface WorkspaceShellProps {
  userId: string;
  displayName: string;
  availability: ProviderAvailability;
}

function WorkspaceLayout({ displayName }: { displayName: string }) {
  const hydrated = useSessionPersistence();
  useAlertPersistence();
  useAlertMonitor();
  usePositionAutoClose();
  const actions = useChartActions();
  useKeyboardShortcuts(actions);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-bg text-fg">
      <TopBar actions={actions} displayName={displayName} />
      <div className="flex min-h-0 flex-1">
        <DrawingToolbar actions={actions} />
        {hydrated ? (
          <ChartCanvas actions={actions} />
        ) : (
          <div className="flex-1 bg-bg" role="status" aria-label="Restoring your workspace" />
        )}
        <SidePanel />
      </div>
      <StatusBar />
      <DialogHost />
    </div>
  );
}

export function WorkspaceShell({ userId, displayName, availability }: WorkspaceShellProps) {
  return (
    <TooltipProvider delayDuration={350} skipDelayDuration={150}>
      <ChartServicesProvider userId={userId} availability={availability}>
        <TradesServicesProvider userId={userId}>
          <WorkspaceLayout displayName={displayName} />
        </TradesServicesProvider>
      </ChartServicesProvider>
    </TooltipProvider>
  );
}
