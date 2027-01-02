"use client";

import { StreamingText } from "@/components/aicss/streaming-text/StreamingText";
import { TextResponse } from "@/components/aicss/text-response/TextResponse";
interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}
import { AssistantAvatar } from "./assistant-avatar";
import { CopyButton } from "./copy-button";
import { ThinkingIndicator } from "./thinking-indicator";

export function ChatMessage({ turn, live }: { turn: ChatTurn; live: boolean }) {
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
          <div className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
            <CopyButton text={turn.content} />
          </div>
        )}
      </div>
    </article>
  );
}
