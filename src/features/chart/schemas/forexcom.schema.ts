import { z } from "zod";

const wcfDate = z.string().transform((value, context) => {
  const match = /\/Date\((-?\d+)/.exec(value);
  if (!match) context.addIssue({ code: "custom", message: "Invalid date" });
  return match ? Number(match[1]) : 0;
});

const price = z.number().finite();

export const forexComBarSchema = z.object({ BarDate: wcfDate, Open: price, High: price, Low: price, Close: price });

export const forexComBarsSchema = z.object({
  PriceBars: z.array(forexComBarSchema),
  PartialPriceBar: forexComBarSchema.nullable().optional(),
});

export const forexComSessionSchema = z.object({
  Session: z.string().min(36).nullable().optional(),
  PasswordChangeRequired: z.boolean().optional(),
  AllowedAccountOperator: z.boolean().optional(),
  Is2FAEnabled: z.boolean().optional(),
});

export const forexComAccountSchema = z.object({ ClientAccountId: z.number().int().positive() });

export const forexComMarketsSchema = z.object({
  Markets: z.array(z.object({ MarketId: z.number().int().positive(), Name: z.string().min(1) })),
});

export const forexComErrorSchema = z.object({
  HttpStatus: z.number().int(),
  ErrorMessage: z.string().optional(),
  ErrorCode: z.number().int().optional(),
});
