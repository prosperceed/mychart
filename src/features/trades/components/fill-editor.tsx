"use client";

import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { exitFill, newFill, type FillDraft, type TradeDraft } from "../hooks/use-trade-draft";
import { inputClass } from "./field";

interface FillEditorProps {
  draft: TradeDraft;
  errors: Record<string, string>;
  onChange: (id: string, patch: Partial<FillDraft>) => void;
  onFills: (fills: FillDraft[]) => void;
}

const cell = cn(inputClass, "h-8 px-2 font-mono text-[0.75rem]");

export function FillEditor({ draft, errors, onChange, onFills }: FillEditorProps) {
  const opening = draft.side === "long" ? "buy" : "sell";
  const closing = draft.side === "long" ? "sell" : "buy";
  const quick = [
    { label: "Add entry", fill: () => newFill(opening, draft.currency, draft.fills.at(-1)?.price ?? "") },
    { label: "Add exit", fill: () => newFill(closing, draft.currency, draft.fills.at(-1)?.price ?? "") },
    ...(draft.takeProfit.trim() ? [{ label: "Exit at target", fill: () => exitFill(draft, draft.takeProfit.trim()) }] : []),
    ...(draft.stopLoss.trim() ? [{ label: "Exit at stop", fill: () => exitFill(draft, draft.stopLoss.trim()) }] : []),
  ];
  const fillError = (index: number) =>
    Object.entries(errors).find(([path]) => path.startsWith(`fills.${index}.`))?.[1];

  return (
    <section aria-label="Fills" className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-[0.8125rem] font-medium">Fills</h3>
        <div className="flex flex-wrap justify-end gap-1">
          {quick.map(({ label, fill }) => (
            <button
              key={label}
              type="button"
              onClick={() => onFills([...draft.fills, fill()])}
              className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[0.75rem] text-fg-muted hover:bg-surface-subtle hover:text-fg"
            >
              <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-[4.5rem_1fr_1fr_5rem_4.5rem_10.5rem_1.75rem] gap-1.5 px-0.5 text-[0.6875rem] text-fg-subtle">
        <span>Action</span>
        <span>Quantity</span>
        <span>Price</span>
        <span>Fee</span>
        <span>Fee in</span>
        <span>Time</span>
        <span />
      </div>
      {draft.fills.map((fill, index) => (
        <div key={fill.id} className="space-y-1">
          <div className="grid grid-cols-[4.5rem_1fr_1fr_5rem_4.5rem_10.5rem_1.75rem] items-center gap-1.5">
            <select
              aria-label="Buy or sell"
              value={fill.action}
              onChange={(event) => onChange(fill.id, { action: event.target.value as FillDraft["action"] })}
              className={cell}
            >
              <option value="buy">Buy</option>
              <option value="sell">Sell</option>
            </select>
            <input aria-label="Quantity" inputMode="decimal" autoFocus={index === 0 && Boolean(draft.drawingId) && !fill.quantity} value={fill.quantity} onChange={(event) => onChange(fill.id, { quantity: event.target.value })} className={cell} />
            <input aria-label="Price" inputMode="decimal" value={fill.price} onChange={(event) => onChange(fill.id, { price: event.target.value })} className={cell} />
            <input aria-label="Fee" inputMode="decimal" value={fill.fee} onChange={(event) => onChange(fill.id, { fee: event.target.value })} className={cell} />
            <input aria-label="Fee currency" value={fill.feeCurrency} onChange={(event) => onChange(fill.id, { feeCurrency: event.target.value.toUpperCase() })} className={cell} />
            <input aria-label="Time" type="datetime-local" value={fill.executedAt} onChange={(event) => onChange(fill.id, { executedAt: event.target.value })} className={cell} />
            <button
              type="button"
              aria-label="Remove fill"
              disabled={draft.fills.length === 1}
              onClick={() => onFills(draft.fills.filter((item) => item.id !== fill.id))}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-fg-subtle hover:text-danger disabled:opacity-30"
            >
              <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          {fillError(index) ? <p className="text-[0.6875rem] text-danger">{fillError(index)}</p> : null}
        </div>
      ))}
      {errors.fills ? <p className="text-[0.75rem] text-danger">{errors.fills}</p> : null}
    </section>
  );
}
