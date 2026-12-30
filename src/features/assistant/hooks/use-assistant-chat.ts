"use client";

import { useRef, useState } from "react";
import type { FactSheet } from "../schemas/evidence.schema";
import { streamAnswer } from "./assistant-api";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export const REMEMBERED_QUESTIONS = 6;
const HISTORY = REMEMBERED_QUESTIONS * 2;

export function useAssistantChat() {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  const ask = async (question: string, facts: FactSheet) => {
    const history = [...turns, { role: "user" as const, content: question.trim() }].slice(-HISTORY);
    setTurns([...history, { role: "assistant", content: "" }]);
    setPending(true);
    setError(null);
    controller.current = new AbortController();
    try {
      await streamAnswer({ messages: history, facts }, (text) =>
        setTurns((current) => current.map((turn, index) => (index === current.length - 1 ? { ...turn, content: turn.content + text } : turn))),
        controller.current.signal,
      );
    } catch (failure) {
      if (!(failure instanceof DOMException && failure.name === "AbortError")) {
        setError(failure instanceof Error ? failure.message : "The assistant is unavailable right now.");
        setTurns((current) => (current.at(-1)?.content ? current : current.slice(0, -1)));
      }
    } finally {
      setPending(false);
    }
  };

  const stop = () => controller.current?.abort();
  const reset = () => {
    stop();
    setTurns([]);
    setError(null);
  };

  return { turns, pending, error, ask, stop, reset };
}
