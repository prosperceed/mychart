"use client";

import { ArrowsPointingInIcon, ArrowsPointingOutIcon, PlusIcon } from "@heroicons/react/24/outline";
import { ToolbarButton } from "@/features/chart/components/toolbar-button";
import { newConversation } from "../hooks/use-assistant-thread";
import { useAssistantStore } from "../store/assistant-store";
import { ConversationHistory } from "./conversation-history";

export function AssistantActions({ canExpand }: { canExpand: boolean }) {
  const hasTurns = useAssistantStore((state) => state.turns.length > 0);
  const expanded = useAssistantStore((state) => state.expanded);
  const setExpanded = useAssistantStore((state) => state.setExpanded);
  const saveFailed = useAssistantStore((state) => state.saveFailed);

  return (
    <div className="flex items-center gap-1">
      {saveFailed ? <span role="status" className="px-1 text-[0.625rem] text-fg-subtle">Not saved yet</span> : null}
      {hasTurns ? (
        <button type="button" onClick={newConversation} className="inline-flex h-7 items-center gap-1 rounded-full bg-fg px-2.5 text-[0.6875rem] font-medium text-bg transition-opacity hover:opacity-85">
          <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
          New chat
        </button>
      ) : null}
      <ConversationHistory />
      {canExpand ? (
        <ToolbarButton label={expanded ? "Back to the side panel" : "Open in a larger view"} onClick={() => setExpanded(!expanded)}>
          {expanded ? <ArrowsPointingInIcon className="h-4 w-4" aria-hidden="true" /> : <ArrowsPointingOutIcon className="h-4 w-4" aria-hidden="true" />}
        </ToolbarButton>
      ) : null}
    </div>
  );
}
