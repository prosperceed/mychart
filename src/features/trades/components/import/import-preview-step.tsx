"use client";

import { formatPrice } from "@/features/analytics/format";
import type { RowError } from "../../import/build-trades";
import type { Trade } from "../../types/trade";

interface PreviewStepProps {
  fresh: Trade[];
  duplicates: Trade[];
  errors: RowError[];
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function ImportPreviewStep({ fresh, duplicates, errors }: PreviewStepProps) {
  return (
    <div className="space-y-4 px-5 py-4">
      <dl className="grid grid-cols-3 gap-3">
        {[
          ["Ready to import", fresh.length, "text-accent"],
          ["Already imported", duplicates.length, "text-fg-muted"],
          ["Rows with problems", errors.length, errors.length ? "text-danger" : "text-fg-muted"],
        ].map(([label, value, tone]) => (
          <div key={label as string} className="rounded-xl border border-border px-3 py-2.5">
            <dt className="text-[0.6875rem] text-fg-subtle">{label}</dt>
            <dd className={`font-mono text-[1.125rem] font-semibold ${tone}`}>{value}</dd>
          </div>
        ))}
      </dl>
      {errors.length > 0 ? (
        <section>
          <h3 className="mb-1.5 text-[0.75rem] font-medium">Skipped rows</h3>
          <ul className="max-h-28 space-y-0.5 overflow-y-auto rounded-xl bg-danger-tint px-3 py-2 text-[0.75rem] text-danger">
            {errors.slice(0, 50).map((error, index) => (
              <li key={`${error.row}-${index}`}>{error.row > 0 ? `Row ${error.row}: ` : ""}{error.message}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {fresh.length > 0 ? (
        <section>
          <h3 className="mb-1.5 text-[0.75rem] font-medium">First trades</h3>
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-left text-[0.75rem]">
              <thead className="bg-surface-subtle text-fg-subtle">
                <tr>
                  <th className="px-3 py-1.5 font-normal">Symbol</th>
                  <th className="px-3 py-1.5 font-normal">Side</th>
                  <th className="px-3 py-1.5 font-normal">Opened</th>
                  <th className="px-3 py-1.5 font-normal">Entry</th>
                  <th className="px-3 py-1.5 font-normal">Fills</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {fresh.slice(0, 8).map((trade) => (
                  <tr key={trade.id}>
                    <td className="px-3 py-1.5">{trade.symbol}</td>
                    <td className="px-3 py-1.5 capitalize">{trade.side}</td>
                    <td className="px-3 py-1.5">{dateFormat.format(trade.fills[0]?.executedAt ?? 0)}</td>
                    <td className="px-3 py-1.5">{formatPrice(trade.fills[0]?.price ?? null)}</td>
                    <td className="px-3 py-1.5">{trade.fills.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
