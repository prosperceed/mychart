import type { ReportRequest } from "../schemas/evidence.schema";

const signed = (value: number | null, suffix = "") => (value === null ? "–" : `${value >= 0 ? "+" : ""}${value}${suffix}`);
const percent = (value: number | null) => (value === null ? "–" : `${Math.round(value * 100)}%`);
const yesNo = (value: unknown) => (value === true ? "Yes" : value === false ? "No" : String(value));

function entries(request: ReportRequest): Array<[string, string]> {
  if (request.kind === "weekly") {
    return [
      ["Closed", String(request.week.closedTrades)],
      ["Won", percent(request.week.winRate)],
      ["Result", signed(request.week.netResult, ` ${request.currency}`)],
    ];
  }
  const { trade, context } = request;
  return [
    ["Result", signed(trade.result, ` ${request.currency}`)],
    ["R", trade.r === null ? "–" : signed(trade.r, "R")],
    ["Planned R:R", String(context.plannedRewardToRisk)],
    ["After a loss", yesNo(context.openedAfterLoss)],
    ["Hold vs usual", `${context.holdVsMedianHold}×`],
    ["Stop widened", yesNo(context.stopWidened)],
  ];
}

export function ReviewStats({ request }: { request: ReportRequest }) {
  return (
    <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border">
      {entries(request).map(([label, value]) => (
        <div key={label} className="bg-surface px-2.5 py-2">
          <dt className="text-[0.5625rem] tracking-[0.06em] text-fg-subtle uppercase">{label}</dt>
          <dd className="mt-0.5 font-mono text-[0.75rem] text-fg tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
