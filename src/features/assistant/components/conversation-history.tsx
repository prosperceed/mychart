"use client";

import { ClockIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToolbarButton } from "@/features/chart/components/toolbar-button";
import { useConversationHistory } from "../hooks/use-conversation-history";
import { useAssistantStore } from "../store/assistant-store";
import { ConversationRow } from "./conversation-row";

export function ConversationHistory() {
  const [open, setOpen] = useState(false);
  const current = useAssistantStore((state) => state.conversationId);
  const { list, open: openChat, remove } = useConversationHistory(open);
  const conversations = list.data ?? [];
  const failure = list.error ?? openChat.error ?? remove.error;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <ToolbarButton label="Chat history" active={open}>
          <ClockIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-1.5">
        <p className="px-2 pt-1 pb-1.5 text-[0.6875rem] text-fg-subtle">Saved chats</p>
        {list.isPending ? <p className="px-2 pb-2 text-[0.75rem] text-fg-muted">Loading your chats…</p> : null}
        {list.isSuccess && conversations.length === 0 ? <p className="px-2 pb-2 text-[0.75rem] text-fg-muted">Your chats are saved here as you go.</p> : null}
        {failure ? <p role="alert" className="px-2 pb-2 text-[0.75rem] text-danger">{failure.message}</p> : null}
        <ul className="max-h-80 space-y-0.5 overflow-y-auto">
          {conversations.map((conversation) => (
            <ConversationRow
              key={conversation.id}
              conversation={conversation}
              current={conversation.id === current}
              busy={openChat.isPending || remove.isPending}
              onOpen={() => openChat.mutate(conversation.id, { onSuccess: () => setOpen(false) })}
              onDelete={() => remove.mutate(conversation.id)}
            />
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
