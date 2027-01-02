import "server-only";
import { z } from "zod";
import { ApiError } from "@/lib/server/api-error";
import { aiConfig } from "./config";
import { completionSchema, type GroqUsage } from "./groq-schemas";

export const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const IGNORED_KEYWORDS = new Set(["$schema", "maxLength", "minLength", "maxItems", "minItems"]);

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface Usage {
  inputTokens: number;
  outputTokens: number;
}

export const toUsage = (usage: GroqUsage | undefined | null): Usage => ({
  inputTokens: usage?.prompt_tokens ?? 0,
  outputTokens: usage?.completion_tokens ?? 0,
});

export function strictJsonSchema(schema: z.ZodType): unknown {
  const strip = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(strip);
    if (typeof value !== "object" || value === null) return value;
    return Object.fromEntries(Object.entries(value).filter(([key]) => !IGNORED_KEYWORDS.has(key)).map(([key, item]) => [key, strip(item)]));
  };
  return strip(z.toJSONSchema(schema, { target: "draft-7" }));
}

export async function postToGroq(body: Record<string, unknown>, timeoutMs: number): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(GROQ_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${aiConfig().apiKey}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new ApiError(timedOut ? "The assistant took too long to answer. Try again." : "The assistant could not be reached.", timedOut ? 504 : 502);
  }
  if (response.status === 401 || response.status === 403) throw new ApiError("The assistant is not set up correctly on the server.", 503);
  if (response.status === 429) throw new ApiError("The assistant is busy right now. Try again in a minute.", 429);
  if (!response.ok) throw new GroqError("The assistant returned an error. Try again.", 502, await errorCode(response));
  return response;
}

export class GroqError extends ApiError {
  constructor(
    message: string,
    status: number,
    readonly code: string | null,
  ) {
    super(message, status);
  }
}

const errorBodySchema = z.object({ error: z.object({ code: z.string() }) });

async function errorCode(response: Response): Promise<string | null> {
  const parsed = errorBodySchema.safeParse(await response.json().catch(() => null));
  return parsed.success ? parsed.data.error.code : null;
}

interface StructuredRequest<S extends z.ZodType> {
  model: string;
  messages: ChatMessage[];
  schema: S;
  name: string;
  timeoutMs: number;
}

export async function completeStructured<S extends z.ZodType>(request: StructuredRequest<S>): Promise<{ data: z.output<S>; usage: Usage }> {
  const response = await postToGroq(
    {
      model: request.model,
      messages: request.messages,
      temperature: 0.3,
      max_completion_tokens: 4000,
      reasoning_effort: "medium",
      include_reasoning: false,
      response_format: { type: "json_schema", json_schema: { name: request.name, strict: true, schema: strictJsonSchema(request.schema) } },
    },
    request.timeoutMs,
  );
  const parsed = completionSchema.safeParse(await response.json().catch(() => null));
  const content = parsed.success ? parsed.data.choices[0].message.content : null;
  let json: unknown = null;
  try {
    json = content ? JSON.parse(content) : null;
  } catch {
    json = null;
  }
  const data = request.schema.safeParse(json);
  if (!parsed.success || !data.success) throw new ApiError("The assistant's answer came back in an unexpected shape. Try again.", 502);
  return { data: data.data, usage: toUsage(parsed.data.usage) };
}
