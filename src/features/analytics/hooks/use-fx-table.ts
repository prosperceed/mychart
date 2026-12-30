"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { errorResponseSchema } from "../../chart/schemas/market-query.schema";
import type { Trade, TradingAccount } from "../../trades/types/trade";
import { baseAsset } from "../metrics/trade-result";
import { fxResponseSchema } from "../schemas/fx.schema";
import { createFxTable, dayKey } from "../fx/fx-table";

const WEEK = 7 * 86_400_000;
const PEGGED = new Set(["USDT", "USDC"]);

function neededCurrencies(account: TradingAccount, trades: Trade[]): string[] {
  const codes = new Set<string>([account.baseCurrency]);
  for (const trade of trades) {
    codes.add(trade.currency);
    for (const fill of trade.fills) {
      if (fill.fee !== "0" && fill.feeCurrency !== baseAsset(trade.symbol)) codes.add(fill.feeCurrency);
    }
  }
  account.cashflows.forEach((flow) => codes.add(flow.currency));
  return [...codes]
    .map((code) => (account.stablecoinsAsUsd && PEGGED.has(code) ? "USD" : code))
    .filter((code, index, list) => code !== "USD" && list.indexOf(code) === index)
    .sort();
}

async function fetchRates(currencies: string[], from: string) {
  const response = await fetch(`/api/fx?${new URLSearchParams({ currencies: currencies.join(","), from })}`);
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = errorResponseSchema.safeParse(body);
    throw new Error(parsed.success ? parsed.data.error : "Exchange rates are unavailable right now.");
  }
  return fxResponseSchema.parse(body);
}

export function useFxTable(account: TradingAccount | null, trades: Trade[]) {
  const currencies = useMemo(() => (account ? neededCurrencies(account, trades) : []), [account, trades]);
  const times = [
    ...trades.flatMap((trade) => trade.fills.map((fill) => fill.executedAt)),
    ...(account?.cashflows.map((flow) => flow.occurredAt) ?? []),
  ];
  const from = times.length > 0 ? dayKey(Math.min(...times) - WEEK) : null;
  const query = useQuery({
    queryKey: ["fx", currencies, from],
    queryFn: () => fetchRates(currencies, from ?? ""),
    enabled: currencies.length > 0 && from !== null,
    staleTime: 60 * 60_000,
  });
  const table = useMemo(
    () => (account ? createFxTable(query.data?.rates ?? {}, account.stablecoinsAsUsd) : null),
    [account, query.data],
  );
  return { table, unsupported: query.data?.unsupported ?? [], loading: query.isLoading, error: query.error };
}
