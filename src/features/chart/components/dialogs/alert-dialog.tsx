"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogContent } from "@/components/ui/dialog";
import { useAlertStore } from "../../store/alert-store";
import { useChartStore } from "../../store/chart-store";
import { useFeedStore } from "../../store/feed-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import { ALERT_CONDITION_LABELS, type AlertCondition } from "../../types/alert";
import { Segmented, SettingRow } from "../settings/setting-row";

export function AlertDialog() {
  const draft = useWorkspaceStore((state) => state.alertDraft);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const instrument = useChartStore((state) => state.instrument);
  const existing = useAlertStore((state) => state.alerts.find((alert) => alert.id === draft.alertId));
  const addAlert = useAlertStore((state) => state.addAlert);
  const updateAlert = useAlertStore((state) => state.updateAlert);
  const last = useFeedStore.getState().last?.close;
  const symbol = existing?.symbol ?? instrument.symbol;
  const precision = instrument.pricePrecision;

  const [condition, setCondition] = useState<AlertCondition>(existing?.condition ?? "crossing");
  const [price, setPrice] = useState(String((existing?.price ?? draft.price ?? last ?? 0).toFixed(precision)));
  const [message, setMessage] = useState(existing?.message ?? "");
  const value = Number(price);
  const valid = Number.isFinite(value) && value > 0;

  const save = () => {
    if (!valid) return;
    if (existing) {
      updateAlert(existing.id, { condition, price: value, message: message.trim(), active: true, triggeredAt: null });
    } else {
      addAlert({ source: instrument.source, symbol: instrument.symbol, condition, price: value, message: message.trim() });
    }
    openDialog(null);
  };

  return (
    <DialogContent title={existing ? "Edit alert" : "Create alert"} description={`${symbol} · fires once, then pauses until you turn it back on`} className="max-w-md">
      <form
        className="space-y-2 px-5 py-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <SettingRow label="Condition">
          <Segmented<AlertCondition>
            label="Condition"
            value={condition}
            onChange={setCondition}
            options={(Object.keys(ALERT_CONDITION_LABELS) as AlertCondition[]).map((key) => ({
              value: key,
              label: ALERT_CONDITION_LABELS[key],
            }))}
          />
        </SettingRow>
        <SettingRow label="Price" hint={last ? `Last price ${last.toFixed(precision)}` : undefined}>
          <input
            autoFocus
            type="number"
            step={1 / 10 ** precision}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            aria-label="Alert price"
            aria-invalid={!valid}
            className="h-9 w-40 rounded-lg border border-border-strong bg-surface-subtle px-3 font-mono text-[0.8125rem] outline-none focus:border-accent aria-invalid:border-danger"
          />
        </SettingRow>
        <label className="block pt-2">
          <span className="text-[0.8125rem]">Message</span>
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={200}
            placeholder="Optional, for example: retest of the weekly high"
            className="mt-1.5 h-9 w-full rounded-lg border border-border-strong bg-surface-subtle px-3 text-[0.8125rem] outline-none focus:border-accent"
          />
        </label>
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" size="sm" onClick={() => openDialog(null)}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={!valid}>
            {existing ? "Save alert" : "Create alert"}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
