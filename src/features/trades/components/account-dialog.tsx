"use client";

import { TrashIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogContent } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import { useTradeMutations } from "../hooks/use-trades";
import { toLocalInput } from "../hooks/use-trade-draft";
import { accountSchema } from "../schemas/trade.schema";
import type { Cashflow, TradingAccount } from "../types/trade";
import { Field, inputClass } from "./field";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export function AccountDialog({ account }: { account: TradingAccount }) {
  const [draft, setDraft] = useState(account);
  const [flow, setFlow] = useState(() => ({ type: "deposit" as Cashflow["type"], amount: "", when: toLocalInput(Date.now()) }));
  const [error, setError] = useState<string | null>(null);
  const { saveAccount } = useTradeMutations();
  const openDialog = useWorkspaceStore((state) => state.openDialog);

  const addFlow = () => {
    const occurredAt = new Date(flow.when).getTime();
    const next = [...draft.cashflows, { id: crypto.randomUUID(), type: flow.type, amount: flow.amount.trim(), currency: draft.baseCurrency, occurredAt, note: "" }];
    const parsed = accountSchema.shape.cashflows.safeParse(next);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the amount and date");
    setError(null);
    setDraft({ ...draft, cashflows: parsed.data.sort((a, b) => a.occurredAt - b.occurredAt) });
    setFlow({ ...flow, amount: "" });
  };

  const save = () => {
    const parsed = accountSchema.safeParse(draft);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the account details");
    saveAccount.mutate(parsed.data, { onSuccess: () => openDialog(null) });
  };

  return (
    <DialogContent title="Account" description="Performance is reported in this account's currency." className="max-w-lg">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="col-span-2" />
          <Field label="Base currency" value={draft.baseCurrency} onChange={(event) => setDraft({ ...draft, baseCurrency: event.target.value.toUpperCase() })} />
          <Field label="Starting balance" inputMode="decimal" value={draft.initialBalance} onChange={(event) => setDraft({ ...draft, initialBalance: event.target.value })} />
        </div>
        <label className="flex items-start justify-between gap-4">
          <span>
            <span className="block text-[0.8125rem]">Count USDT and USDC as US dollars</span>
            <span className="block text-[0.6875rem] text-fg-subtle">Off by default. Turn on only if you accept a 1:1 rate for these stablecoins.</span>
          </span>
          <Switch checked={draft.stablecoinsAsUsd} onCheckedChange={(stablecoinsAsUsd) => setDraft({ ...draft, stablecoinsAsUsd })} aria-label="Count stablecoins as US dollars" />
        </label>
        <section className="space-y-2">
          <h3 className="text-[0.8125rem] font-medium">Deposits and withdrawals</h3>
          <div className="grid grid-cols-[7rem_1fr_11rem_auto] gap-1.5">
            <select aria-label="Type" value={flow.type} onChange={(event) => setFlow({ ...flow, type: event.target.value as Cashflow["type"] })} className={`${inputClass} h-8`}>
              <option value="deposit">Deposit</option>
              <option value="withdrawal">Withdrawal</option>
            </select>
            <input aria-label="Amount" inputMode="decimal" placeholder={`Amount in ${draft.baseCurrency}`} value={flow.amount} onChange={(event) => setFlow({ ...flow, amount: event.target.value })} className={`${inputClass} h-8`} />
            <input aria-label="Date" type="datetime-local" value={flow.when} onChange={(event) => setFlow({ ...flow, when: event.target.value })} className={`${inputClass} h-8`} />
            <Button size="sm" variant="outline" className="h-8" onClick={addFlow}>
              Add
            </Button>
          </div>
          <ul className="divide-y divide-border rounded-xl border border-border text-[0.8125rem]">
            {draft.cashflows.length === 0 ? <li className="px-3 py-3 text-fg-subtle">None yet.</li> : null}
            {draft.cashflows.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-3 py-2">
                <span className="w-24 capitalize text-fg-muted">{item.type}</span>
                <span className="flex-1 font-mono">{item.amount} {item.currency}</span>
                <span className="text-[0.75rem] text-fg-subtle">{dateFormat.format(item.occurredAt)}</span>
                <button type="button" aria-label="Remove" onClick={() => setDraft({ ...draft, cashflows: draft.cashflows.filter((entry) => entry.id !== item.id) })} className="text-fg-subtle hover:text-danger">
                  <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
        {error ? <p role="alert" className="text-[0.75rem] text-danger">{error}</p> : null}
      </div>
      <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
        <Button variant="ghost" size="sm" onClick={() => openDialog(null)}>
          Cancel
        </Button>
        <Button size="sm" onClick={save} disabled={saveAccount.isPending}>
          Save account
        </Button>
      </div>
    </DialogContent>
  );
}
