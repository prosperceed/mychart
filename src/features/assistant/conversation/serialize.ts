import { MAX_ANSWER_LENGTH, MAX_TURNS, type Conversation, type Turn } from "../schemas/conversation.schema";

const INTERRUPTED = { status: "error" as const, message: "Interrupted before it finished" };
const TITLE_LENGTH = 60;

function settle(turn: Turn): Turn[] {
  if (turn.kind === "answer") {
    if (!turn.content) return [];
    const content = turn.content.slice(0, MAX_ANSWER_LENGTH);
    return [turn.done ? { ...turn, content } : { ...turn, content, done: true, stopped: true }];
  }
  if (turn.kind === "review" || turn.kind === "market") {
    return [!turn.result || turn.result.status === "loading" ? { ...turn, result: INTERRUPTED } : turn];
  }
  return [turn];
}

function shorten(text: string): string {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > TITLE_LENGTH ? `${line.slice(0, TITLE_LENGTH - 1).trimEnd()}…` : line;
}

export function titleFor(turns: Turn[]): string {
  const question = turns.find((turn) => turn.kind === "user");
  if (question?.kind === "user" && question.content.trim()) return shorten(question.content);
  const first = turns[0];
  if (first?.kind === "review") return first.scope === "weekly" ? "Weekly review" : "Trade review";
  if (first?.kind === "market") return `Market briefing · ${first.request.symbol}`;
  if (first?.kind === "habits") return "My habits";
  return "Conversation";
}

export function toSaved(id: string, turns: Turn[]): Conversation | null {
  const settled = turns.flatMap(settle).slice(-MAX_TURNS);
  return settled.length ? { id, title: titleFor(settled), turns: settled } : null;
}
