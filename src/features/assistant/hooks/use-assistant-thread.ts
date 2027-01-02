"use client";

import { useAssistantStore, type Turn } from "../store/assistant-store";
import type { FactSheet, ReportRequest } from "../schemas/evidence.schema";
import type { MarketRequest } from "../schemas/market.schema";
import { requestMarket, requestReport, streamAnswer } from "./assistant-api";

export const REMEMBERED_QUESTIONS = 6;

let controller: AbortController | null = null;

type Message = { role: "user" | "assistant"; content: string };

function history(turns: Turn[]): Message[] {
  return turns
    .flatMap((turn, index): Message[] => {
      if (turn.kind === "user" && turns[index + 1]?.kind === "market") return [];
      if (turn.kind === "user") return [{ role: "user", content: turn.content }];
      if (turn.kind === "answer" && turn.content) return [{ role: "assistant", content: turn.content }];
      return [];
    })
    .slice(-REMEMBERED_QUESTIONS * 2);
}

export async function askAssistant(question: string, facts: FactSheet) {
  const store = useAssistantStore.getState();
  const content = question.trim();
  if (!content || store.pending) return;
  store.push({ id: crypto.randomUUID(), kind: "user", content });
  const answerId = crypto.randomUUID();
  const messages = history(useAssistantStore.getState().turns);
  store.push({ id: answerId, kind: "answer", content: "", done: false });
  store.setPending(true);
  controller = new AbortController();
  let text = "";
  try {
    await streamAnswer({ messages, facts }, (chunk) => {
      text += chunk;
      useAssistantStore.getState().patch(answerId, { content: text });
    }, controller.signal);
  } catch (failure) {
    if (!(failure instanceof DOMException && failure.name === "AbortError")) {
      useAssistantStore.getState().setError(failure instanceof Error ? failure.message : "The assistant is unavailable right now.");
    }
  } finally {
    const latest = useAssistantStore.getState();
    if (text) latest.patch(answerId, { done: true });
    else useAssistantStore.setState({ turns: latest.turns.filter((turn) => turn.id !== answerId) });
    latest.setPending(false);
  }
}

export function stopAssistant() {
  controller?.abort();
}

export function newConversation() {
  stopAssistant();
  useAssistantStore.getState().reset();
}

export async function runReview(turnId: string, request: ReportRequest) {
  const { patch } = useAssistantStore.getState();
  patch(turnId, { result: { status: "loading" } });
  try {
    const { report, cached } = await requestReport(request);
    patch(turnId, { result: { status: "done", report, cached } });
  } catch (failure) {
    patch(turnId, { result: { status: "error", message: failure instanceof Error ? failure.message : "The assistant is unavailable right now." } });
  }
}

export async function runMarket(turnId: string, request: MarketRequest) {
  const { patch } = useAssistantStore.getState();
  patch(turnId, { result: { status: "loading" } });
  try {
    const { briefing, cached } = await requestMarket(request);
    patch(turnId, { result: { status: "done", briefing, cached } });
  } catch (failure) {
    patch(turnId, { result: { status: "error", message: failure instanceof Error ? failure.message : "Market context is unavailable right now." } });
  }
}
