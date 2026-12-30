"use client";

import Decimal from "decimal.js";
import { useState } from "react";
import { tradeSchema } from "../schemas/trade.schema";
import type { Fill, Trade } from "../types/trade";
import { quoteCurrency } from "../import/values";

export interface FillDraft extends Omit<Fill, "executedAt"> {
  executedAt: string;
}

export interface TradeDraft extends Omit<Trade, "fills" | "tags" | "stopLoss" | "takeProfit" | "riskAmount"> {
  fills: FillDraft[];
  tags: string;
  stopLoss: string;
  takeProfit: string;
  riskAmount: string;
  plannedExitAt?: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function toLocalInput(time: number): string {
  const date = new Date(time);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function newFill(action: Fill["action"], currency: string, price = ""): FillDraft {
  return { id: crypto.randomUUID(), action, quantity: "", price, fee: "0", feeCurrency: currency, executedAt: toLocalInput(Date.now()) };
}

const NUMBER = /^\d+(\.\d+)?$/;

export function remainingQuantity(draft: TradeDraft): string {
  const opening = draft.side === "long" ? "buy" : "sell";
  const open = draft.fills.reduce((total, fill) => {
    if (!NUMBER.test(fill.quantity.trim())) return total;
    return fill.action === opening ? total.plus(fill.quantity.trim()) : total.minus(fill.quantity.trim());
  }, new Decimal(0));
  return open.gt(0) ? open.toString() : "";
}

export function exitFill(draft: TradeDraft, price: string): FillDraft {
  const fill = newFill(draft.side === "long" ? "sell" : "buy", draft.currency, price);
  return { ...fill, quantity: remainingQuantity(draft), executedAt: toLocalInput(draft.plannedExitAt ?? Date.now()) };
}

export function draftFromTrade(trade: Trade): TradeDraft {
  return {
    ...trade,
    tags: trade.tags.join(", "),
    stopLoss: trade.stopLoss ?? "",
    takeProfit: trade.takeProfit ?? "",
    riskAmount: trade.riskAmount ?? "",
    fills: trade.fills.map((fill) => ({ ...fill, executedAt: toLocalInput(fill.executedAt) })),
  };
}

export function blankDraft(accountId: string, symbol: string, price: string): TradeDraft {
  const currency = quoteCurrency(symbol);
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    accountId,
    symbol,
    side: "long",
    currency,
    source: "manual",
    setup: "",
    tags: "",
    leverage: "1",
    stopLoss: "",
    takeProfit: "",
    riskAmount: "",
    note: "",
    fills: [newFill("buy", currency, price)],
    createdAt: now,
    updatedAt: now,
  };
}

const optional = (value: string) => (value.trim() === "" ? undefined : value.trim());

function withStopChange(trade: Trade, previous: string | undefined, now: number): Trade {
  const from = previous?.trim() || null;
  const to = trade.stopLoss ?? null;
  if (from === to) return trade;
  return { ...trade, stopChanges: [...(trade.stopChanges ?? []), { at: now, from, to }].slice(-50) };
}

export function useTradeDraft(initial: TradeDraft, existing = false) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (patch: Partial<TradeDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const updateFill = (id: string, patch: Partial<FillDraft>) =>
    setDraft((current) => ({ ...current, fills: current.fills.map((fill) => (fill.id === id ? { ...fill, ...patch } : fill)) }));

  const validate = (): Trade | null => {
    const candidate = {
      ...draft,
      symbol: draft.symbol.trim().toUpperCase(),
      tags: draft.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      stopLoss: optional(draft.stopLoss),
      takeProfit: optional(draft.takeProfit),
      riskAmount: optional(draft.riskAmount),
      updatedAt: Date.now(),
      fills: draft.fills.map((fill) => ({ ...fill, executedAt: new Date(fill.executedAt).getTime() || 0 })),
    };
    const parsed = tradeSchema.safeParse(candidate);
    if (parsed.success) {
      setErrors({});
      return existing ? withStopChange(parsed.data, initial.stopLoss, Date.now()) : parsed.data;
    }
    setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [issue.path.join("."), issue.message])));
    return null;
  };

  return { draft, errors, update, updateFill, setDraft, validate };
}
