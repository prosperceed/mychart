import { z } from "zod";
import type { ChatRequest, ReportRequest } from "../schemas/evidence.schema";
import { marketResponseSchema, type MarketRequest } from "../schemas/market.schema";
import { reportResponseSchema } from "../schemas/report.schema";

const errorSchema = z.object({ error: z.string() });

async function failure(response: Response): Promise<Error> {
  const parsed = errorSchema.safeParse(await response.json().catch(() => null));
  return new Error(parsed.success ? parsed.data.error : "The assistant is unavailable right now.");
}

export async function requestReport(request: ReportRequest) {
  const response = await fetch("/api/assistant/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(request) });
  if (!response.ok) throw await failure(response);
  const parsed = reportResponseSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new Error("The review arrived in an unexpected format.");
  return parsed.data;
}

export async function requestMarket(request: MarketRequest) {
  const response = await fetch("/api/assistant/market", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(request) });
  if (!response.ok) throw await failure(response);
  const parsed = marketResponseSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new Error("The briefing arrived in an unexpected format.");
  return parsed.data;
}

export async function streamAnswer(request: ChatRequest, onText: (text: string) => void, signal: AbortSignal) {
  const response = await fetch("/api/assistant/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(request), signal });
  if (!response.ok || !response.body) throw await failure(response);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    onText(value);
  }
}
