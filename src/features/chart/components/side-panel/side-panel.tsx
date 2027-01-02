"use client";

import { useWorkspaceStore } from "../../store/workspace-store";
import { ToolbarButton } from "../toolbar-button";
import { cn } from "@/lib/utils";
import { PANEL_ITEMS, PanelBody } from "./panel-registry";

export function SidePanel() {
  const panel = useWorkspaceStore((state) => state.panel);
  const togglePanel = useWorkspaceStore((state) => state.togglePanel);

  return (
    <>
      {panel ? (
        <aside
          aria-label={PANEL_ITEMS.find((item) => item.id === panel)?.label}
          className={cn("flex shrink-0 flex-col border-l border-border bg-surface", panel === "watchlist" || panel === "alerts" ? "w-72" : "w-[23rem]")}
        >
          <PanelBody panel={panel} />
        </aside>
      ) : null}
      <nav aria-label="Side panels" className="flex w-12 shrink-0 flex-col items-center gap-1 border-l border-border bg-surface py-2">
        {PANEL_ITEMS.map(({ id, label, icon: Icon }) => (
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
