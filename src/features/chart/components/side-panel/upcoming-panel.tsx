import type { SidePanel } from "../../store/workspace-store";
import { PanelHeader } from "./panel-header";

const CONTENT: Record<Exclude<SidePanel, "watchlist" | "alerts">, { title: string; body: string; points: string[] }> = {
  trades: {
    title: "Trades",
    body: "Log trades by hand or import a CSV, then see every entry and exit marked on this chart.",
    points: ["Form entry and CSV import with duplicate checks", "Entries and exits drawn on the chart", "Read-only broker sync later"],
  },
  performance: {
    title: "Performance",
    body: "Plain numbers about your own results, worked out by tested code rather than AI.",
    points: ["Net P&L after fees, win rate, expectancy", "Equity curve and daily calendar", "Every formula shown in a tooltip"],
  },
  assistant: {
    title: "Assistant",
    body: "A reviewer that points out habits in your own trade history. It never suggests trades.",
    points: ["Weekly and single-trade reviews", "Every finding cites the trades behind it", "Educational feedback, not financial advice"],
  },
};

export function UpcomingPanel({ panel }: { panel: Exclude<SidePanel, "watchlist" | "alerts"> }) {
  const content = CONTENT[panel];
  return (
    <>
      <PanelHeader title={content.title} />
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5">
        <span className="w-fit rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.625rem] tracking-[0.08em] text-fg-muted uppercase">
          Coming soon
        </span>
        <p className="text-[0.8125rem] leading-relaxed text-fg-muted">{content.body}</p>
        <ul className="space-y-2 text-[0.8125rem] text-fg">
          {content.points.map((point) => (
            <li key={point} className="flex gap-2.5">
              <span className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-fg-subtle" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
