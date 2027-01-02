"use client";

import { useState } from "react";
import { useViewer } from "@/features/auth/components/viewer-provider";
import { useAssistantStore } from "../store/assistant-store";
import { AssistantAvatar } from "./assistant-avatar";
import { firstName, greetingFor } from "./greeting";

export function AssistantGreeting({ roomy }: { roomy: boolean }) {
  const { displayName } = useViewer();
  const [greeting] = useState(() => greetingFor(new Date().getHours()));
  const name = firstName(displayName);
  const markets = useAssistantStore((state) => state.mode === "markets");

  return (
    <div className="flex flex-col items-center text-center">
      <AssistantAvatar active size={roomy ? 64 : 32} state="breathing" />
      <h3 className={roomy ? "mt-5 text-[1.75rem] leading-tight font-semibold tracking-[-0.02em]" : "mt-4 text-[1.0625rem] leading-snug font-semibold tracking-[-0.01em]"}>
        {greeting}
        {name ? `, ${name}` : ""}
        <br />
        What should we <span className="text-accent">{markets ? "look into?" : "review today?"}</span>
      </h3>
      <p className={roomy ? "mt-3 max-w-md text-[0.875rem] text-fg-muted" : "mt-2 max-w-[17rem] text-[0.75rem] text-fg-muted"}>
        {markets
          ? "I research the news and scheduled events, and explain how markets have reacted before. I never tell you what to trade."
          : "I explain the habits Mychart measures in your own trades. I never tell you what to trade."}
      </p>
    </div>
  );
}
