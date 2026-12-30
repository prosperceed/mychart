import "server-only";
import type { ChatMessage, Usage } from "./groq-client";
import { postToGroq, toUsage } from "./groq-client";
import { streamChunkSchema } from "./groq-schemas";

interface StreamRequest {
  model: string;
  messages: ChatMessage[];
  timeoutMs: number;
  onFinish: (result: { usage: Usage; error: string | null }) => void;
}

export function readDeltas(line: string): { text: string; usage: Usage | null } | null {
  if (!line.startsWith("data:")) return null;
  const payload = line.slice(5).trim();
  if (payload === "[DONE]") return null;
  try {
    const parsed = streamChunkSchema.safeParse(JSON.parse(payload));
    if (!parsed.success) return null;
    const usage = parsed.data.usage ?? parsed.data.x_groq?.usage;
    return { text: parsed.data.choices.map((choice) => choice.delta?.content ?? "").join(""), usage: usage ? toUsage(usage) : null };
  } catch {
    return null;
  }
}

export async function streamChat(request: StreamRequest): Promise<ReadableStream<Uint8Array>> {
  const response = await postToGroq(
    { model: request.model, messages: request.messages, temperature: 0.4, max_completion_tokens: 1500, reasoning_effort: "low", include_reasoning: false, stream: true },
    request.timeoutMs,
  );
  const body = response.body;
  if (!body) throw new Error("The assistant sent an empty reply.");
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = body.pipeThrough(new TextDecoderStream()).getReader();
      let usage: Usage = { inputTokens: 0, outputTokens: 0 };
      let error: string | null = null;
      let buffer = "";
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const delta = readDeltas(line.trim());
            if (delta?.usage) usage = delta.usage;
            if (delta?.text) controller.enqueue(encoder.encode(delta.text));
          }
        }
      } catch {
        error = "stream interrupted";
        controller.enqueue(encoder.encode("\n\nThe answer was cut off. Try asking again."));
      } finally {
        controller.close();
        request.onFinish({ usage, error });
      }
    },
  });
}
