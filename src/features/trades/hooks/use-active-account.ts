"use client";

import { useTradesUiStore } from "../store/trades-ui-store";
import { useAccounts } from "./use-trades";

export function useActiveAccount() {
  const accounts = useAccounts();
  const accountId = useTradesUiStore((state) => state.accountId);
  const account = accounts.data?.find((item) => item.id === accountId) ?? accounts.data?.[0] ?? null;
  return { account, accounts: accounts.data ?? [], loading: accounts.isLoading };
}
