"use client";

import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import type { Turn } from "../store/assistant-store";
import { ChatMessage } from "./chat-message";
import { HabitsMessage } from "./habits-message";
import { MarketMessage } from "./market-message";
import { ReviewMessage } from "./review-message";

type Scope = { results: TradeResult[]; currency: string; timezone: string; now: number };

export function AssistantThread({ turns, scope, onContinue }: { turns: Turn[]; scope: Scope; onContinue: (answerId: string) => void }) {
  return turns.map((turn) => {
    if (turn.kind === "user") return <ChatMessage key={turn.id} turn={{ role: "user", content: turn.content }} live={false} />;
    if (turn.kind === "answer") {
      return <ChatMessage key={turn.id} turn={{ role: "assistant", content: turn.content }} live={!turn.done} stopped={turn.stopped} onContinue={() => onContinue(turn.id)} />;
    }
    if (turn.kind === "market") return <MarketMessage key={turn.id} turn={turn} />;
    if (turn.kind === "habits") return <HabitsMessage key={turn.id} scope={scope} />;
    return <ReviewMessage key={turn.id} turn={turn} scope={scope} />;
  });
}
