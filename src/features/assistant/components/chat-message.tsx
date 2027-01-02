"use client";

import { StreamingText } from "@/components/aicss/streaming-text/StreamingText";
import { TextResponse } from "@/components/aicss/text-response/TextResponse";
import { useAssistantStore } from "../store/assistant-store";
import { AssistantAvatar } from "./assistant-avatar";
import { CopyButton } from "./copy-button";
import { ThinkingIndicator } from "./thinking-indicator";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface ChatMessageProps {
  turn: ChatTurn;
  live: boolean;
  stopped?: boolean;
  onContinue?: () => void;
}

export function ChatMessage({ turn, live, stopped = false, onContinue }: ChatMessageProps) {
  const pending = useAssistantStore((state) => state.pending);
  if (turn.role === "user") {
    return (
      <div className="flex justify-end motion-safe:animate-[mc-pop-in_var(--motion-base)_var(--ease-calm)]">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-surface-subtle px-3.5 py-2 text-[0.8125rem] leading-relaxed whitespace-pre-wrap">{turn.content}</p>
      </div>
    );
  }
  if (!turn.content) return live ? <ThinkingIndicator label="Looking at your trades" /> : null;
  return (
    <article className="group flex gap-2.5" aria-label="Assistant answer">
      <AssistantAvatar active={live} state="composing" />
      <div className="min-w-0 flex-1 space-y-1.5 pt-1">
        {live ? (
          <StreamingText text={turn.content} live />
        ) : (
          <TextResponse>
            {turn.content.split(/\n{2,}/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </TextResponse>
        )}
        {live ? null : (
          <div className="flex items-center gap-2">
            {stopped && onContinue ? (
              <>
                <span className="text-[0.625rem] text-fg-subtle">Stopped</span>
                <button
                  type="button"
                  disabled={pending}
                  onClick={onContinue}
                  className="inline-flex h-6 items-center rounded-full border border-border bg-surface px-2.5 text-[0.6875rem] font-medium text-fg-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-50"
                >
                  Continue
                </button>
              </>
            ) : null}
            <div className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              <CopyButton text={turn.content} />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
