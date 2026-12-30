"use client";

import { Segmented } from "@/features/chart/components/settings/setting-row";
import type { TradeDraft } from "../hooks/use-trade-draft";
import type { TradeSide } from "../types/trade";
import { quoteCurrency } from "../import/values";
import { Field, inputClass } from "./field";

interface TradeFieldsProps {
  draft: TradeDraft;
  errors: Record<string, string>;
  onChange: (patch: Partial<TradeDraft>) => void;
}

export function TradeFields({ draft, errors, onChange }: TradeFieldsProps) {
  const setSide = (side: TradeSide) => {
    const [from, to] = side === "long" ? (["sell", "buy"] as const) : (["buy", "sell"] as const);
    const fills = draft.fills.map((fill) => ({ ...fill, action: fill.action === from ? to : from }));
    onChange({ side, fills });
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Field
        label="Symbol"
        value={draft.symbol}
        error={errors.symbol}
        className="col-span-2"
        onChange={(event) => {
          const symbol = event.target.value.toUpperCase();
          onChange({ symbol, currency: symbol.includes("/") ? quoteCurrency(symbol) : draft.currency });
        }}
      />
      <Field label="Direction">
        <Segmented<TradeSide>
          label="Direction"
          value={draft.side}
          onChange={setSide}
          options={[
            { value: "long", label: "Long" },
            { value: "short", label: "Short" },
          ]}
        />
      </Field>
      <Field label="Quote currency" value={draft.currency} error={errors.currency} onChange={(event) => onChange({ currency: event.target.value.toUpperCase() })} />
      <Field label="Stop loss" inputMode="decimal" value={draft.stopLoss} error={errors.stopLoss} onChange={(event) => onChange({ stopLoss: event.target.value })} />
      <Field label="Take profit" inputMode="decimal" value={draft.takeProfit} error={errors.takeProfit} onChange={(event) => onChange({ takeProfit: event.target.value })} />
      <Field
        label="Risk amount"
        inputMode="decimal"
        value={draft.riskAmount}
        error={errors.riskAmount}
        hint="Optional, overrides the stop for R"
        onChange={(event) => onChange({ riskAmount: event.target.value })}
      />
      <Field label="Leverage" inputMode="decimal" value={draft.leverage} error={errors.leverage} onChange={(event) => onChange({ leverage: event.target.value })} />
      <Field label="Setup" value={draft.setup} error={errors.setup} placeholder="For example breakout" className="col-span-2" onChange={(event) => onChange({ setup: event.target.value })} />
      <Field label="Tags" value={draft.tags} error={errors.tags} placeholder="Comma separated" className="col-span-2" onChange={(event) => onChange({ tags: event.target.value })} />
      <Field label="Note" error={errors.note} className="col-span-2 sm:col-span-4">
        <textarea
          value={draft.note}
          rows={2}
          maxLength={2000}
          onChange={(event) => onChange({ note: event.target.value })}
          className={`${inputClass} h-auto resize-y py-2`}
        />
      </Field>
    </div>
  );
}
