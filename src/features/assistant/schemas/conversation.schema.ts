import { z } from "zod";
import { marketBriefingSchema, marketRequestSchema } from "./market.schema";
import { storedReportSchema } from "./report.schema";

export const MAX_TURNS = 200;
export const MAX_ANSWER_LENGTH = 8000;
export const MAX_CONVERSATIONS = 50;

const failed = z.object({ status: z.literal("error"), message: z.string().max(300) });
const loading = z.object({ status: z.literal("loading") });
const reviewResult = z.discriminatedUnion("status", [loading, z.object({ status: z.literal("done"), report: storedReportSchema, cached: z.boolean() }), failed]);
const marketResult = z.discriminatedUnion("status", [loading, z.object({ status: z.literal("done"), briefing: marketBriefingSchema, cached: z.boolean() }), failed]);

const base = { id: z.string().min(1).max(64) };

export const turnSchema = z.union([
  z.object({ ...base, kind: z.literal("user"), content: z.string().max(2000) }),
  z.object({ ...base, kind: z.literal("answer"), content: z.string().max(MAX_ANSWER_LENGTH), done: z.boolean(), stopped: z.boolean().optional() }),
  z.object({ ...base, kind: z.literal("review"), scope: z.literal("weekly"), result: reviewResult.optional() }),
  z.object({ ...base, kind: z.literal("review"), scope: z.literal("trade"), tradeId: z.string().min(1).max(64), result: reviewResult.optional() }),
  z.object({ ...base, kind: z.literal("habits") }),
  z.object({ ...base, kind: z.literal("market"), request: marketRequestSchema, result: marketResult.optional() }),
]);

export const conversationSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(80),
  turns: z.array(turnSchema).min(1).max(MAX_TURNS),
});

export const conversationSummarySchema = z.object({ id: z.uuid(), title: z.string(), updatedAt: z.number() });
export const conversationListSchema = z.object({ conversations: z.array(conversationSummarySchema) });
export const savedConversationSchema = conversationSchema.extend({ updatedAt: z.number() });
export const conversationIdSchema = z.object({ id: z.uuid() });

export type Turn = z.infer<typeof turnSchema>;
export type ReviewResult = z.infer<typeof reviewResult>;
export type MarketResult = z.infer<typeof marketResult>;
export type Conversation = z.infer<typeof conversationSchema>;
export type ConversationSummary = z.infer<typeof conversationSummarySchema>;
export type SavedConversation = z.infer<typeof savedConversationSchema>;
