"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTradesRepository } from "../components/providers/trades-services";
import type { Trade, TradingAccount } from "../types/trade";

const ACCOUNTS = ["trading-accounts"];
const TRADES = ["trades"];

export function useAccounts() {
  const repository = useTradesRepository();
  return useQuery({ queryKey: ACCOUNTS, queryFn: () => repository.listAccounts(), staleTime: Infinity });
}

export function useTrades() {
  const repository = useTradesRepository();
  return useQuery({ queryKey: TRADES, queryFn: () => repository.listTrades(), staleTime: Infinity });
}

export function useTradeMutations() {
  const repository = useTradesRepository();
  const client = useQueryClient();
  const refreshTrades = () => client.invalidateQueries({ queryKey: TRADES });
  return {
    saveTrades: useMutation({ mutationFn: (trades: Trade[]) => repository.saveTrades(trades), onSuccess: refreshTrades }),
    deleteTrade: useMutation({ mutationFn: (id: string) => repository.deleteTrade(id), onSuccess: refreshTrades }),
    saveAccount: useMutation({
      mutationFn: (account: TradingAccount) => repository.saveAccount(account),
      onSuccess: () => client.invalidateQueries({ queryKey: ACCOUNTS }),
    }),
  };
}
