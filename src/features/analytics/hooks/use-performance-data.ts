"use client";

import { useMemo } from "react";
import { useActiveAccount } from "../../trades/hooks/use-active-account";
import { useTrades } from "../../trades/hooks/use-trades";
import { tradeResult } from "../metrics/trade-result";
import { useFxTable } from "./use-fx-table";

export function usePerformanceData() {
  const { account, accounts, loading } = useActiveAccount();
  const trades = useTrades();
  const accountTrades = useMemo(
    () => (trades.data ?? []).filter((trade) => trade.accountId === account?.id),
    [trades.data, account?.id],
  );
  const fx = useFxTable(account, accountTrades);
  const table = fx.table;
  const results = useMemo(
    () => (account && table ? accountTrades.map((trade) => tradeResult(trade, table, account.baseCurrency)) : []),
    [account, accountTrades, table],
  );
  return {
    account,
    accounts,
    trades: accountTrades,
    results,
    fx,
    loading: loading || trades.isLoading,
  };
}
