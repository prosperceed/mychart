import { z } from "zod";
import { PATTERN_IDS } from "../patterns/thresholds";

const id = z.string().min(1).max(64);
const number = z.number().finite();
const label = z.string().trim().max(60);

export const statsSchema = z.object({
  closedTrades: z.number().int().min(0),
  wins: z.number().int().min(0),
  losses: z.number().int().min(0),
  winRate: number.nullable(),
  netResult: number,
  expectancy: number.nullable(),
  profitFactor: number.nullable(),
  averageR: number.nullable(),
});

export const findingSchema = z.object({
  pattern: z.enum(PATTERN_IDS),
  status: z.enum(["found", "not_found", "insufficient"]),
  sampleSize: z.number().int().min(0).max(100_000),
  evidence: z.array(id).max(300),
  facts: z.record(z.string().max(40), z.union([number, z.string().max(60)])),
  summary: z.string().max(600),
});

export const tradeBriefSchema = z.object({
  id,
  symbol: label,
  side: z.enum(["long", "short"]),
  status: z.enum(["open", "closed"]),
  openedAt: z.number().int().positive(),
  closedAt: z.number().int().positive().nullable(),
  result: number.nullable(),
  r: number.nullable(),
  holdHours: number.nullable(),
  sizeVsUsual: number.nullable(),
  setup: label,
  note: z.string().max(500),
});

export const segmentSchema = z.object({ key: label, trades: z.number().int().min(0), winRate: number, netResult: number });

export const styleProfileSchema = z.object({
  closedTrades: z.number().int().min(0),
  topSymbols: z.array(segmentSchema).max(5),
  sessions: z.array(segmentSchema).max(5),
  bestSession: label.nullable(),
  setups: z.array(segmentSchema).max(5),
  medianHoldHoursWinners: number.nullable(),
  medianHoldHoursLosers: number.nullable(),
  plannedRewardToRisk: number.nullable(),
  medianRealizedR: number.nullable(),
  longShare: number.nullable(),
  sizeSpread: number.nullable(),
  sizing: z.enum(["steady", "varies a lot", "not enough trades"]),
});

const shared = {
  currency: z.string().regex(/^[A-Z0-9]{2,10}$/),
  timezone: z.string().min(1).max(64),
  habitWindowDays: z.number().int().positive().max(3650),
  habits: statsSchema,
  findings: z.array(findingSchema).max(10),
  profile: styleProfileSchema,
};

export const weeklyEvidenceSchema = z.object({
  kind: z.literal("weekly"),
  ...shared,
  weekStart: z.number().int().positive(),
  weekEnd: z.number().int().positive(),
  week: statsSchema,
  trades: z.array(tradeBriefSchema).max(150),
});

export const tradeEvidenceSchema = z.object({
  kind: z.literal("trade"),
  ...shared,
  trade: tradeBriefSchema,
  context: z.record(z.string().max(40), z.union([number, z.string().max(80), z.boolean()])),
});

export const factSheetSchema = z.object({
  ...shared,
  allTime: statsSchema,
  bySymbol: z.array(segmentSchema).max(30),
  byHour: z.array(segmentSchema).max(24),
  recentTrades: z.array(tradeBriefSchema).max(40),
});

export const reportRequestSchema = z.discriminatedUnion("kind", [weeklyEvidenceSchema, tradeEvidenceSchema]);

const chatMessageSchema = z.union([
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(2000) }),
  z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(8000) }),
]);

export const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(20),
  facts: factSheetSchema,
  resume: z.boolean().optional(),
});

export type Stats = z.infer<typeof statsSchema>;
export type TradeBrief = z.infer<typeof tradeBriefSchema>;
export type WeeklyEvidence = z.infer<typeof weeklyEvidenceSchema>;
export type TradeEvidence = z.infer<typeof tradeEvidenceSchema>;
export type ReportRequest = z.infer<typeof reportRequestSchema>;
export type FactSheet = z.infer<typeof factSheetSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
