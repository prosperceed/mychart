import { z } from "zod";
import { instrumentSchema } from "@/features/chart/schemas/market-query.schema";

export const marketRequestSchema = z.object({
  symbol: z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9./_-]+$/),
  assetClass: instrumentSchema.shape.assetClass,
  question: z.string().trim().min(1).max(500).nullable(),
});

export const marketBriefingSchema = z.object({
  content: z.string(),
  sources: z.array(z.object({ title: z.string(), url: z.string() })),
  generatedAt: z.number(),
  withheld: z.boolean(),
});

export const marketResponseSchema = z.object({ briefing: marketBriefingSchema, cached: z.boolean() });

export type MarketRequest = z.infer<typeof marketRequestSchema>;
export type MarketResponse = z.infer<typeof marketResponseSchema>;
export type MarketBriefing = z.infer<typeof marketBriefingSchema>;
