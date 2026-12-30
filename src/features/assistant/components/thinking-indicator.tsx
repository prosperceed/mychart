"use client";

import { ThinkingState } from "@/components/aicss/thinking-state/ThinkingState";
import { AssistantAvatar } from "./assistant-avatar";

export function ThinkingIndicator({ label, state = "searching" }: { label: string; state?: "searching" | "composing" }) {
  return (
    <span role="status" className="inline-flex items-center gap-2.5">
      <AssistantAvatar active state={state} />
      <ThinkingState label={label} />
    </span>
  );
}
