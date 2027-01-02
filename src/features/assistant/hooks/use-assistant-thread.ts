"use client";

import { useAssistantStore, type Turn } from "../store/assistant-store";
import { joinResumed, resumePoint } from "../conversation/resume";
import { MAX_ANSWER_LENGTH } from "../schemas/conversation.schema";
import type { ChatRequest, FactSheet, ReportRequest } from "../schemas/evidence.schema";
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
      if (turn.kind === "answer" && turn.content.trim()) return [{ role: "assistant", content: turn.content.slice(0, MAX_ANSWER_LENGTH) }];
      return [];
    })
    .slice(-REMEMBERED_QUESTIONS * 2);
}

const UNAVAILABLE = "The assistant is unavailable right now.";

async function streamInto(answerId: string, request: ChatRequest, base: string) {
  const store = useAssistantStore.getState();
  store.setPending(true);
  controller = new AbortController();
  let text = base;
  let started = false;
  let finished = false;
  try {
    await streamAnswer(request, (chunk) => {
      text = started || !base ? text + chunk : joinResumed(text, chunk);
      started = true;
      useAssistantStore.getState().patch(answerId, { content: text });
    }, controller.signal);
    finished = true;
  } catch (failure) {
    const aborted = failure instanceof DOMException && failure.name === "AbortError";
    if (!aborted) useAssistantStore.getState().setError(failure instanceof Error ? failure.message : UNAVAILABLE);
  } finally {
    const latest = useAssistantStore.getState();
    if (text) latest.patch(answerId, { content: text, done: true, stopped: !finished });
    else useAssistantStore.setState({ turns: latest.turns.filter((turn) => turn.id !== answerId) });
    latest.setPending(false);
  }
}

export async function askAssistant(question: string, facts: FactSheet) {
  const store = useAssistantStore.getState();
  const content = question.trim();
  if (!content || store.pending) return;
  store.push({ id: crypto.randomUUID(), kind: "user", content });
  const answerId = crypto.randomUUID();
  const messages = history(useAssistantStore.getState().turns);
  store.push({ id: answerId, kind: "answer", content: "", done: false });
  await streamInto(answerId, { messages, facts }, "");
}

export async function continueAnswer(answerId: string, facts: FactSheet) {
  const { turns, pending, patch } = useAssistantStore.getState();
  const index = turns.findIndex((turn) => turn.id === answerId);
  const turn = turns[index];
  if (pending || turn?.kind !== "answer" || !turn.stopped) return;
  const base = resumePoint(turn.content);
  const messages = history([...turns.slice(0, index), { ...turn, content: base }]);
  patch(answerId, { content: base, done: false, stopped: false });
  await streamInto(answerId, { messages, facts, resume: true }, base);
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
