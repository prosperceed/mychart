import Decimal from "decimal.js";
import { z } from "zod";
import type { Fill, TradeSide } from "../types/trade";

const NUMBER = /^\d+(\.\d+)?$/;

const decimal = (label: string, { allowZero = false } = {}) =>
  z
    .string()
    .trim()
    .regex(NUMBER, `${label} must be a number`)
    .refine((value) => !NUMBER.test(value) || allowZero || new Decimal(value).gt(0), `${label} must be more than zero`);

export const currencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{2,10}$/, "Use a currency code such as USD or USDT");

export const fillSchema = z.object({
  id: z.string().min(1),
  action: z.enum(["buy", "sell"]),
  quantity: decimal("Quantity"),
  price: decimal("Price"),
  fee: decimal("Fee", { allowZero: true }),
  feeCurrency: currencySchema,
  executedAt: z.number().int().positive("Choose when it happened"),
  externalId: z.string().max(120).optional(),
});

export function fillsProblem(side: TradeSide, fills: Fill[]): string | null {
  const opening = side === "long" ? "buy" : "sell";
  const ordered = [...fills].sort((a, b) => a.executedAt - b.executedAt);
  if (ordered[0] && ordered[0].action !== opening) return `A ${side} trade must start with a ${opening}`;
  let open = new Decimal(0);
  for (const [index, fill] of ordered.entries()) {
    open = fill.action === opening ? open.plus(fill.quantity) : open.minus(fill.quantity);
    if (open.lt(0)) return "A closing fill is larger than the open position at that time";
    if (open.isZero() && index < ordered.length - 1) {
      return "The position is fully closed before a later fill. Log the later fills as a new trade";
    }
  }
  return null;
}

export const tradeSchema = z
  .object({
    id: z.string().min(1),
    accountId: z.string().min(1),
    symbol: z.string().trim().min(1, "Enter a symbol").max(32),
    side: z.enum(["long", "short"]),
    currency: currencySchema,
    source: z.enum(["manual", "csv", "broker"]),
    externalId: z.string().max(120).optional(),
    drawingId: z.uuid().optional(),
    setup: z.string().trim().max(60),
    tags: z.array(z.string().trim().min(1).max(30)).max(12),
    leverage: decimal("Leverage"),
    stopLoss: decimal("Stop loss").optional(),
    takeProfit: decimal("Take profit").optional(),
    riskAmount: decimal("Risk").optional(),
    stopChanges: z
      .array(z.object({ at: z.number().int().positive(), from: z.string().max(40).nullable(), to: z.string().max(40).nullable() }))
      .max(50)
      .optional(),
    note: z.string().max(2000),
    fills: z.array(fillSchema).min(1, "Add at least one fill").max(200),
    createdAt: z.number(),
    updatedAt: z.number(),
  })
  .superRefine((trade, context) => {
    if (!trade.fills.every((fill) => NUMBER.test(fill.quantity))) return;
    const problem = fillsProblem(trade.side, trade.fills);
    if (problem) context.addIssue({ code: "custom", path: ["fills"], message: problem });
  });

export const tradesSchema = z.array(tradeSchema).max(20_000);

export const cashflowSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["deposit", "withdrawal"]),
  amount: decimal("Amount"),
  currency: currencySchema,
  occurredAt: z.number().int().positive(),
  note: z.string().max(200),
});

export const accountSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "Name the account").max(40),
  baseCurrency: currencySchema,
  initialBalance: decimal("Starting balance", { allowZero: true }),
  stablecoinsAsUsd: z.boolean(),
  cashflows: z.array(cashflowSchema).max(2000),
  createdAt: z.number(),
});

export const accountsSchema = z.array(accountSchema).max(20);
