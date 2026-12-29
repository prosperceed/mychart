"use client";

import {
  BellIcon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  PresentationChartBarIcon,
  QueueListIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";
import { useWorkspaceStore, type SidePanel as Panel } from "../../store/workspace-store";
import { ToolbarButton } from "../toolbar-button";
import { AlertsPanel } from "./alerts-panel";
import { UpcomingPanel } from "./upcoming-panel";
import { WatchlistPanel } from "./watchlist-panel";

const ITEMS: Array<{ id: Panel; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }> = [
  { id: "watchlist", label: "Watchlist", icon: QueueListIcon },
  { id: "alerts", label: "Alerts", icon: BellIcon },
  { id: "trades", label: "Trades", icon: ClipboardDocumentListIcon },
  { id: "performance", label: "Performance", icon: PresentationChartBarIcon },
  { id: "assistant", label: "Assistant", icon: ChatBubbleLeftRightIcon },
];

export function SidePanel() {
  const panel = useWorkspaceStore((state) => state.panel);
  const togglePanel = useWorkspaceStore((state) => state.togglePanel);

  return (
    <>
      {panel ? (
        <aside
          aria-label={ITEMS.find((item) => item.id === panel)?.label}
          className="hidden w-72 shrink-0 flex-col border-l border-border bg-surface md:flex"
        >
          {panel === "watchlist" ? <WatchlistPanel /> : panel === "alerts" ? <AlertsPanel /> : <UpcomingPanel panel={panel} />}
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
