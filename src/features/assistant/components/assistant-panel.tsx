"use client";

import { PanelHeader } from "@/features/chart/components/side-panel/panel-header";
import { useCompactLayout } from "@/features/chart/hooks/use-compact-layout";
import { useAssistantStore } from "../store/assistant-store";
import { AssistantActions } from "./assistant-actions";
import { AssistantSurface } from "./assistant-surface";

export function AssistantPanel() {
  const { compact } = useCompactLayout();
  const expanded = useAssistantStore((state) => state.expanded);
  const setExpanded = useAssistantStore((state) => state.setExpanded);

  return (
    <>
      <PanelHeader title="Assistant">
        <AssistantActions canExpand={!compact} />
      </PanelHeader>
      {expanded && !compact ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-[0.8125rem] text-fg-muted">The assistant is open in the larger view.</p>
          <button type="button" onClick={() => setExpanded(false)} className="text-[0.75rem] font-medium text-fg underline underline-offset-4">
            Bring it back here
          </button>
        </div>
      ) : (
        <AssistantSurface roomy={false} />
      )}
    </>
  );
}
