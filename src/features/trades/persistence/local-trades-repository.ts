import type { z } from "zod";
import { accountsSchema, tradesSchema } from "../schemas/trade.schema";
import type { TradingAccount, TradesRepository } from "../types/trade";

function read<S extends z.ZodType>(key: string, schema: S): z.infer<S> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error("Browser storage is full or blocked, so your trades were not saved.");
  }
}

export function defaultAccount(): TradingAccount {
  return {
    id: crypto.randomUUID(),
    name: "Main account",
    baseCurrency: "USD",
    initialBalance: "0",
    stablecoinsAsUsd: false,
    cashflows: [],
    createdAt: Date.now(),
  };
}

export function createLocalTradesRepository(userId: string): TradesRepository {
  const accountsKey = `mychart:${userId}:accounts`;
  const tradesKey = `mychart:${userId}:trades`;
  const listTrades = () => read(tradesKey, tradesSchema) ?? [];
  const listAccounts = () => read(accountsKey, accountsSchema) ?? [];

  return {
    listAccounts: async () => {
      const accounts = listAccounts();
      if (accounts.length > 0) return accounts;
      const created = defaultAccount();
      write(accountsKey, [created]);
      return [created];
    },
    saveAccount: async (account) => {
      const others = listAccounts().filter((item) => item.id !== account.id);
      write(accountsKey, [...others, account]);
    },
    listTrades: async () => listTrades(),
    saveTrades: async (trades) => {
      const incoming = new Map(trades.map((trade) => [trade.id, trade]));
      const kept = listTrades().filter((trade) => !incoming.has(trade.id));
      write(tradesKey, [...kept, ...incoming.values()]);
    },
    deleteTrade: async (id) => write(tradesKey, listTrades().filter((trade) => trade.id !== id)),
  };
}
