"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogContent } from "@/components/ui/dialog";
import { useChartStore } from "@/features/chart/store/chart-store";
import { useFeedStore } from "@/features/chart/store/feed-store";
import { useAssistantUiStore } from "@/features/assistant/store/assistant-ui-store";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import { blankDraft, draftFromTrade, useTradeDraft, type TradeDraft } from "../hooks/use-trade-draft";
import { useTradeMutations, useTrades } from "../hooks/use-trades";
import { useTradesUiStore } from "../store/trades-ui-store";
import { FillEditor } from "./fill-editor";
import { TradeFields } from "./trade-fields";

export function TradeDialog({ accountId }: { accountId: string }) {
  const editingId = useTradesUiStore((state) => state.editingTradeId);
  const seed = useTradesUiStore((state) => state.seed);
  const existing = useTrades().data?.find((trade) => trade.id === editingId);
  const symbol = useChartStore((state) => state.instrument.symbol);
  const last = useFeedStore.getState().last?.close;
  const [initial] = useState(() =>
    existing ? draftFromTrade(existing) : (seed ?? blankDraft(accountId, symbol, last ? String(last) : "")),
  );
  return <TradeForm initial={initial} editing={Boolean(existing)} />;
}

function TradeForm({ initial, editing }: { initial: TradeDraft; editing: boolean }) {
  const { draft, errors, update, updateFill, validate } = useTradeDraft(initial, editing);
  const { saveTrades, deleteTrade } = useTradeMutations();
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const openPanel = useWorkspaceStore((state) => state.openPanel);
  const reviewTrade = useAssistantUiStore((state) => state.reviewTrade);
  const close = () => openDialog(null);
  const review = () => {
    reviewTrade(draft.id);
    openPanel("assistant");
    close();
  };

  const save = () => {
    const trade = validate();
    if (trade) saveTrades.mutate([trade], { onSuccess: close });
  };

  return (
    <DialogContent
      title={editing ? "Edit trade" : "Add trade"}
      description={
        !editing && draft.drawingId
          ? "Filled from your position on the chart. Enter the size you traded, then add the exit if it has closed."
          : "Log each fill. A trade closes when its exits match its entries."
      }
      className="max-w-3xl"
    >
      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <TradeFields draft={draft} errors={errors} onChange={update} />
          <FillEditor draft={draft} errors={errors} onChange={updateFill} onFills={(fills) => update({ fills })} />
          {saveTrades.error ? <p className="text-[0.75rem] text-danger">{saveTrades.error.message}</p> : null}
        </div>
        <div className="flex items-center gap-2 border-t border-border px-5 py-3">
          {editing ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-danger hover:text-danger"
              onClick={() => {
                if (window.confirm("Delete this trade? This cannot be undone.")) deleteTrade.mutate(draft.id, { onSuccess: close });
              }}
            >
              Delete
            </Button>
          ) : null}
          {editing ? (
            <Button type="button" variant="ghost" size="sm" onClick={review}>
              Review with assistant
            </Button>
          ) : null}
          <span className="flex-1" />
          <Button type="button" variant="ghost" size="sm" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={saveTrades.isPending}>
            {editing ? "Save trade" : "Add trade"}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
