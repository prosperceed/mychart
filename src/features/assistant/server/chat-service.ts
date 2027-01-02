import "server-only";
import type { AuthSession } from "@/features/auth/schemas/auth.schema";
import { aiConfig } from "@/lib/ai/config";
import { streamChat } from "@/lib/ai/groq-stream";
import { ApiError } from "@/lib/server/api-error";
import type { ChatRequest } from "../schemas/evidence.schema";
import type { AssistantStore } from "./assistant-store";
import { chatMessages } from "./prompts";
import { asksForSignal, SIGNAL_REPLY } from "./signal-guard";
import { assertWithinLimit, record, storeCall } from "./usage";

const textResponse = (body: ReadableStream<Uint8Array> | string) =>
  new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });

export async function answerQuestion(store: AssistantStore, session: AuthSession, request: ChatRequest, now = Date.now()): Promise<Response> {
  const last = request.messages.at(-1);
  const question = request.resume ? request.messages.findLast((message) => message.role === "user") : last;
  if (!question || question.role !== "user" || last?.role !== (request.resume ? "assistant" : "user")) throw new ApiError("Ask a question to continue.", 400);
  if (asksForSignal(question.content)) {
    void store
      .profileId(session)
      .then((profileId) => record(store, { profileId, feature: "chat", status: "refused", model: null, error: null }, null, null))
      .catch(() => undefined);
    return textResponse(SIGNAL_REPLY);
  }
  const profileId = await storeCall(() => store.profileId(session));
  await assertWithinLimit(store, profileId, "chat", now);
  const config = aiConfig();
  const model = config.reviewModel;
  const startedAt = Date.now();
  try {
    const stream = await streamChat({
      model,
      messages: chatMessages(request.facts, request.messages, request.resume === true),
      timeoutMs: config.chatTimeoutMs,
      onFinish: ({ usage, error }) => void record(store, { profileId, feature: "chat", status: error ? "error" : "ok", model, error }, usage, startedAt),
    });
    return textResponse(stream);
  } catch (error) {
    await record(store, { profileId, feature: "chat", status: "error", model, error: error instanceof ApiError ? error.message : "unexpected error" }, null, startedAt);
    throw error;
  }
}
