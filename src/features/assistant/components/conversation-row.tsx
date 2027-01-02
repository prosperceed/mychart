"use client";

import { TrashIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ConversationSummary } from "../schemas/conversation.schema";

const dateFormat = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

interface ConversationRowProps {
  conversation: ConversationSummary;
  current: boolean;
  busy: boolean;
  onOpen: () => void;
  onDelete: () => void;
}

export function ConversationRow({ conversation, current, busy, onOpen, onDelete }: ConversationRowProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className={cn("group flex items-center gap-1 rounded-lg transition-colors hover:bg-surface-subtle", current && "bg-surface-subtle")}>
      <button type="button" disabled={busy} onClick={onOpen} aria-current={current ? "true" : undefined} className="min-w-0 flex-1 px-2 py-1.5 text-left disabled:opacity-60">
        <span className="block truncate text-[0.75rem] font-medium text-fg">{conversation.title}</span>
        <span className="block text-[0.625rem] text-fg-subtle">{dateFormat.format(conversation.updatedAt)}</span>
      </button>
      {confirming ? (
        <span className="flex shrink-0 items-center gap-1 pr-1.5">
          <button type="button" disabled={busy} onClick={onDelete} className="rounded-md border border-danger/30 bg-danger-tint px-2 py-1 text-[0.625rem] font-medium text-danger disabled:opacity-60">
            Delete
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="rounded-md px-1.5 py-1 text-[0.625rem] text-fg-muted hover:text-fg">
            Keep
          </button>
        </span>
      ) : (
        <button
          type="button"
          aria-label={`Delete “${conversation.title}”`}
          onClick={() => setConfirming(true)}
          className="mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-fg-subtle opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:text-danger focus-visible:opacity-100"
        >
          <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
