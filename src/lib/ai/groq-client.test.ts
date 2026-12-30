import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("server-only", () => ({}));
vi.mock("./config", () => ({ aiConfig: () => ({ apiKey: "test-key" }) }));

const { completeStructured, strictJsonSchema } = await import("./groq-client");
const { readDeltas } = await import("./groq-stream");

const schema = z.object({ headline: z.string().max(10), items: z.array(z.object({ id: z.string() })).max(2) });

describe("strictJsonSchema", () => {
  it("keeps required fields and closed objects but drops length limits", () => {
    expect(strictJsonSchema(schema)).toEqual({
      type: "object",
      properties: { headline: { type: "string" }, items: { type: "array", items: { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false } } },
      required: ["headline", "items"],
      additionalProperties: false,
    });
  });
});

describe("completeStructured", () => {
  it("sends a strict schema and validates the answer", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ choices: [{ message: { content: '{"headline":"Calm","items":[]}' }, finish_reason: "stop" }], usage: { prompt_tokens: 120, completion_tokens: 30 } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const result = await completeStructured({ model: "openai/gpt-oss-120b", messages: [{ role: "user", content: "hi" }], schema, name: "review", timeoutMs: 1000 });
    expect(result).toEqual({ data: { headline: "Calm", items: [] }, usage: { inputTokens: 120, outputTokens: 30 } });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.response_format).toMatchObject({ type: "json_schema", json_schema: { name: "review", strict: true } });
    expect(body.stream).toBeUndefined();
  });

  it("rejects answers that do not match the schema", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"headline":"Far too long a headline","items":[]}' }, finish_reason: "stop" }] })));
    await expect(completeStructured({ model: "m", messages: [], schema, name: "review", timeoutMs: 1000 })).rejects.toThrow(/unexpected shape/);
  });

  it("explains rate limits and bad keys plainly", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 429 })));
    await expect(completeStructured({ model: "m", messages: [], schema, name: "r", timeoutMs: 1000 })).rejects.toThrow(/busy/);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 401 })));
    await expect(completeStructured({ model: "m", messages: [], schema, name: "r", timeoutMs: 1000 })).rejects.toThrow(/not set up/);
  });
});

describe("readDeltas", () => {
  it("reads text and usage from stream lines", () => {
    expect(readDeltas('data: {"choices":[{"delta":{"content":"Hel"}}]}')).toEqual({ text: "Hel", usage: null });
    expect(readDeltas('data: {"choices":[],"x_groq":{"usage":{"prompt_tokens":5,"completion_tokens":7}}}')).toEqual({ text: "", usage: { inputTokens: 5, outputTokens: 7 } });
    expect(readDeltas("data: [DONE]")).toBeNull();
  });
});
