"use client";

import {
  BellIcon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  PresentationChartBarIcon,
  QueueListIcon,
} from "@heroicons/react/24/outline";
import dynamic from "next/dynamic";
import type { ComponentType, SVGProps } from "react";
import { useWorkspaceStore, type SidePanel as Panel } from "../../store/workspace-store";
import { ToolbarButton } from "../toolbar-button";
import { PerformancePanel } from "@/features/analytics/components/performance-panel";
import { TradesPanel } from "@/features/trades/components/trades-panel";
import { cn } from "@/lib/utils";
import { AlertsPanel } from "./alerts-panel";
import { WatchlistPanel } from "./watchlist-panel";

const AssistantPanel = dynamic(() => import("@/features/assistant/components/assistant-panel").then((mod) => mod.AssistantPanel), {
  loading: () => <p className="px-4 py-6 text-[0.8125rem] text-fg-muted">Loading the assistant…</p>,
});

const ITEMS: Array<{ id: Panel; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }> = [
  { id: "watchlist", label: "Watchlist", icon: QueueListIcon },
  { id: "alerts", label: "Alerts", icon: BellIcon },
  { id: "trades", label: "Trades", icon: ClipboardDocumentListIcon },
  { id: "performance", label: "Performance", icon: PresentationChartBarIcon },
  { id: "assistant", label: "Assistant", icon: ChatBubbleLeftRightIcon },
];

function PanelBody({ panel }: { panel: Panel }) {
  if (panel === "watchlist") return <WatchlistPanel />;
  if (panel === "alerts") return <AlertsPanel />;
  if (panel === "trades") return <TradesPanel />;
  if (panel === "performance") return <PerformancePanel />;
  return <AssistantPanel />;
}

export function SidePanel() {
  const panel = useWorkspaceStore((state) => state.panel);
  const togglePanel = useWorkspaceStore((state) => state.togglePanel);

  return (
    <>
      {panel ? (
        <aside
          aria-label={ITEMS.find((item) => item.id === panel)?.label}
          className={cn(
            "hidden shrink-0 flex-col border-l border-border bg-surface md:flex",
            panel === "watchlist" || panel === "alerts" ? "w-72" : "w-[23rem]",
          )}
        >
          <PanelBody panel={panel} />
        </aside>
      ) : null}
      <nav
        aria-label="Side panels"
        className="hidden w-12 shrink-0 flex-col items-center gap-1 border-l border-border bg-surface py-2 md:flex"
      >
        {ITEMS.map(({ id, label, icon: Icon }) => (
          <ToolbarButton
            key={id}
            label={panel === id ? `Hide ${label.toLowerCase()}` : label}
            side="left"
            active={panel === id}
            onClick={() => togglePanel(id)}
            className="h-9 w-9"
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </ToolbarButton>
        ))}
      </nav>
    </>
  );
}
