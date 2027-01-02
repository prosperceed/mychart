import "server-only";
import { z } from "zod";
import { ApiError } from "@/lib/server/api-error";
import { safeUrl } from "./safe-url";
import { GroqError, postToGroq, toUsage, type ChatMessage, type Usage } from "./groq-client";

const searchResponseSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullable(),
          executed_tools: z
            .array(z.object({ search_results: z.object({ results: z.array(z.object({ title: z.string().optional(), url: z.string() })).optional() }).nullable().optional() }))
            .nullable()
            .optional(),
        }),
      }),
    )
    .min(1),
  usage: z.object({ prompt_tokens: z.number(), completion_tokens: z.number() }).optional(),
});

export interface Source {
  title: string;
  url: string;
}

const CITATION_MARK = /【[^】]*】/g;
const MAX_SOURCES = 8;

const BOLD_HEADING = /^[ \t]*\**[ \t]*(#{1,6})[ \t]*\**[ \t]*(.+?)[ \t]*\**[ \t]*$/gm;

export function cleanAnswer(content: string): string {
  const headings = content.replace(BOLD_HEADING, (_, hashes: string, text: string) => `${hashes} ${text.replace(/\*+/g, "").trim()}`);
  const start = headings.indexOf("## ");
  const body = start > 0 ? headings.slice(start) : headings;
  return body.replace(CITATION_MARK, "").replace(/[ \t]+\n/g, "\n").trim();
}

export async function completeWithSearch(request: { model: string; messages: ChatMessage[]; timeoutMs: number }): Promise<{ content: string; sources: Source[]; usage: Usage }> {
  const response = await withRetry(() =>
    postToGroq(
      {
        model: request.model,
        messages: request.messages,
        temperature: 0.3,
        max_completion_tokens: 3000,
        reasoning_effort: "low",
        include_reasoning: false,
        tool_choice: "required",
        tools: [{ type: "browser_search" }],
      },
      request.timeoutMs,
    ),
  );
  const parsed = searchResponseSchema.safeParse(await response.json().catch(() => null));
  const message = parsed.success ? parsed.data.choices[0].message : null;
  if (!parsed.success || !message?.content) throw new ApiError("The market research came back empty. Try again.", 502);
  const seen = new Set<string>();
  const sources = (message.executed_tools ?? [])
    .flatMap((tool) => tool.search_results?.results ?? [])
    .flatMap((result) => {
      const url = safeUrl(result.url);
      if (!url || seen.has(url)) return [];
      seen.add(url);
      return [{ title: result.title?.trim() || new URL(url).hostname, url }];
    })
    .slice(0, MAX_SOURCES);
  return { content: cleanAnswer(message.content), sources, usage: toUsage(parsed.data.usage) };
}

const PARSE_RETRIES = 1;

async function withRetry(send: () => Promise<Response>, attempt = 0): Promise<Response> {
  try {
    return await send();
  } catch (error) {
    if (error instanceof GroqError && error.code === "output_parse_failed" && attempt < PARSE_RETRIES) return withRetry(send, attempt + 1);
    throw error;
  }
}
