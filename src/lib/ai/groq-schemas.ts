import { z } from "zod";

const usage = z.object({ prompt_tokens: z.number().int().min(0), completion_tokens: z.number().int().min(0) });

export const completionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }), finish_reason: z.string().nullable() })).min(1),
  usage: usage.optional(),
});

export const streamChunkSchema = z.object({
  choices: z.array(z.object({ delta: z.object({ content: z.string().nullable().optional() }).optional() })).default([]),
  usage: usage.nullable().optional(),
  x_groq: z.object({ usage: usage.optional() }).optional(),
});

export type GroqUsage = z.infer<typeof usage>;
