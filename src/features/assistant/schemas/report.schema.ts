import { z } from "zod";
import { PATTERN_IDS } from "../patterns/thresholds";

export const modelReportSchema = z.object({
  headline: z.string().max(200),
  overview: z.string().max(1500),
  findings: z
    .array(
      z.object({
        pattern: z.enum(PATTERN_IDS),
        title: z.string().max(140),
        explanation: z.string().max(1200),
        evidenceTradeIds: z.array(z.string().max(64)).max(40),
        reflection: z.string().max(400),
      }),
    )
    .max(7),
  dataNotes: z.array(z.string().max(400)).max(6),
});

export const storedReportSchema = z.object({
  kind: z.enum(["weekly", "trade"]),
  headline: z.string(),
  overview: z.string(),
  findings: z.array(
    z.object({
      pattern: z.enum(PATTERN_IDS),
      title: z.string(),
      explanation: z.string(),
      evidenceTradeIds: z.array(z.string()),
      sampleSize: z.number().int().min(0),
      rule: z.string(),
      reflection: z.string(),
    }),
  ),
  dataNotes: z.array(z.string()),
  model: z.string().nullable(),
  createdAt: z.number(),
});

export const reportResponseSchema = z.object({ report: storedReportSchema, cached: z.boolean() });

export type ModelReport = z.infer<typeof modelReportSchema>;
export type StoredReport = z.infer<typeof storedReportSchema>;
