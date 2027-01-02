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
import dynamic from "next/dynamic";
import { ViewerProvider } from "@/features/auth/components/viewer-provider";
import { useAssistantStore } from "@/features/assistant/store/assistant-store";
import { useCompactLayout } from "../hooks/use-compact-layout";
import { useDocumentTitle } from "../hooks/use-document-title";
import { useExpandedChartSync } from "../hooks/use-expanded-chart";
import { useMobileHistory } from "../hooks/use-mobile-history";
import { useMobileStore } from "../store/mobile-store";
import { ExpandControls } from "./mobile/expand-controls";
import { MobileNav } from "./mobile/mobile-nav";
import { MobileView } from "./mobile/mobile-view";
import { StatusBar } from "./status-bar/status-bar";
import { TopBar } from "./top-bar/top-bar";
import type { ProviderAvailability } from "../types/market";

const AssistantOverlay = dynamic(() => import("@/features/assistant/components/assistant-overlay").then((mod) => mod.AssistantOverlay));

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
  useDocumentTitle();
  const { compact, landscape } = useCompactLayout();
  const expanded = useMobileStore((state) => state.expanded);
  const assistantExpanded = useAssistantStore((state) => state.expanded);
  useMobileHistory(compact);
  useExpandedChartSync();
  const chrome = !expanded;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-bg text-fg">
      {chrome ? <TopBar actions={actions} displayName={displayName} /> : null}
      <div className="relative flex min-h-0 flex-1">
        <DrawingToolbar actions={actions} />
        {hydrated ? (
          <ChartCanvas actions={actions} />
        ) : (
          <div className="flex-1 bg-bg" role="status" aria-label="Restoring your workspace" />
        )}
        {compact ? null : <SidePanel />}
        {compact && landscape && chrome ? <MobileNav vertical /> : null}
        {compact ? <MobileView /> : null}
        <ExpandControls />
        {assistantExpanded && !compact ? <AssistantOverlay /> : null}
      </div>
      {chrome && !(compact && landscape) ? <StatusBar /> : null}
      {compact && !landscape && chrome ? <MobileNav vertical={false} /> : null}
      <DialogHost />
    </div>
  );
}

export function WorkspaceShell({ userId, displayName, availability }: WorkspaceShellProps) {
  return (
    <TooltipProvider delayDuration={350} skipDelayDuration={150}>
      <ChartServicesProvider userId={userId} availability={availability}>
        <TradesServicesProvider userId={userId}>
          <ViewerProvider displayName={displayName}>
            <WorkspaceLayout displayName={displayName} />
          </ViewerProvider>
        </TradesServicesProvider>
      </ChartServicesProvider>
    </TooltipProvider>
  );
}
