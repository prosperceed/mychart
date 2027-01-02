import { z } from "zod";
import { alertsSchema, drawingsSchema, savedLayoutsSchema, sessionSchema } from "../schemas/workspace.schema";
import type { Instrument } from "../types/market";

const DRAWINGS_KEY = /^drawings:(gateio|twelvedata|oanda|forexcom):[A-Za-z0-9./_-]{1,32}$/;

export const documentKeySchema = z.string().refine((key) => ["session", "layouts", "alerts"].includes(key) || DRAWINGS_KEY.test(key), "Unknown document");

export const drawingsKey = (instrument: Pick<Instrument, "source" | "symbol">) => `drawings:${instrument.source}:${instrument.symbol}`;

export function schemaForKey(key: string): z.ZodType | null {
  if (key === "session") return sessionSchema;
  if (key === "layouts") return savedLayoutsSchema;
  if (key === "alerts") return alertsSchema;
  return DRAWINGS_KEY.test(key) ? drawingsSchema : null;
}

export const documentResponseSchema = z.object({ data: z.unknown().nullable(), updatedAt: z.number().nullable() });

export const saveDocumentSchema = z.object({ key: documentKeySchema, data: z.unknown() });
