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
import { PerformancePanel } from "@/features/analytics/components/performance-panel";
import { TradesPanel } from "@/features/trades/components/trades-panel";
import type { SidePanel } from "../../store/workspace-store";
import { AlertsPanel } from "./alerts-panel";
import { WatchlistPanel } from "./watchlist-panel";

const AssistantPanel = dynamic(() => import("@/features/assistant/components/assistant-panel").then((mod) => mod.AssistantPanel), {
  loading: () => <p className="px-4 py-6 text-[0.8125rem] text-fg-muted">Loading the assistant…</p>,
});

export const PANEL_ITEMS: Array<{ id: SidePanel; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }> = [
  { id: "watchlist", label: "Watchlist", icon: QueueListIcon },
  { id: "alerts", label: "Alerts", icon: BellIcon },
  { id: "trades", label: "Trades", icon: ClipboardDocumentListIcon },
  { id: "performance", label: "Performance", icon: PresentationChartBarIcon },
  { id: "assistant", label: "Assistant", icon: ChatBubbleLeftRightIcon },
];

export function PanelBody({ panel }: { panel: SidePanel }) {
  if (panel === "watchlist") return <WatchlistPanel />;
  if (panel === "alerts") return <AlertsPanel />;
  if (panel === "trades") return <TradesPanel />;
  if (panel === "performance") return <PerformancePanel />;
  return <AssistantPanel />;
}
