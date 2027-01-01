import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { PreviewChart } from "./preview-chart";

const PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY"];

export function ChartCardBody() {
  return (
    <>
      <div className="mb-2 flex items-center gap-1 font-mono text-[0.5625rem] text-fg-muted">
        {PAIRS.map((pair, index) => (
          <span key={pair} className={index === 0 ? "rounded bg-fg px-1.5 py-0.5 font-semibold text-bg" : "rounded px-1.5 py-0.5"}>
            {pair}
          </span>
        ))}
        <span className="rounded bg-surface-subtle px-1.5 py-0.5">4h</span>
        <span className="ml-auto flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse" aria-hidden="true" />
          Live
        </span>
      </div>
      <PreviewChart />
      <div className="mt-2 flex items-center justify-between border-t border-border pt-2 font-mono text-[0.5625rem]">
        <span className="text-fg-muted">Long position</span>
        <span className="rounded bg-accent-tint px-1.5 py-0.5 font-medium text-accent">Shading toward target</span>
      </div>
    </>
  );
}

const LEVELS = [
  { label: "Stop", width: "28%", tone: "bg-danger/70" },
  { label: "Entry", width: "46%", tone: "bg-fg-subtle/70" },
  { label: "Target", width: "86%", tone: "bg-accent" },
];

export function RecordCardBody() {
  return (
    <>
      <div className="flex items-center justify-between rounded-xl border border-border bg-surface/70 px-3 py-2">
        <span className="text-[0.6875rem] text-fg">
          <span className="font-semibold">Long</span> <span className="text-fg-muted">· EUR/USD</span>
        </span>
        <span className="flex items-center gap-1 rounded-full bg-accent-tint px-2 py-0.5 text-[0.5625rem] font-semibold text-accent">
          <CheckCircleIcon className="h-3 w-3" aria-hidden="true" />
          Closed at target
        </span>
      </div>
      <ul className="mt-3 space-y-1.5" aria-label="Planned levels">
        {LEVELS.map((level) => (
          <li key={level.label} className="grid grid-cols-[3rem_1fr] items-center gap-2">
            <span className="font-mono text-[0.5625rem] text-fg-subtle">{level.label}</span>
            <span className="h-1.5 rounded-full bg-surface-subtle">
              <span className={`block h-full rounded-full ${level.tone}`} style={{ width: level.width }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[0.625rem] text-fg-muted">Added from the position on your chart</p>
    </>
  );
}

const FINDINGS = [
  { title: "Quick trades after a loss", status: "Seen", tone: "bg-danger-tint text-danger" },
  { title: "Bigger size after a loss", status: "Not seen", tone: "bg-accent-tint text-accent" },
];

export function HabitCardBody() {
  return (
    <>
      <ul className="space-y-1.5">
        {FINDINGS.map((finding) => (
          <li key={finding.title} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface/70 px-2.5 py-2">
            <span className="text-[0.6875rem] leading-tight text-fg">{finding.title}</span>
            <span className={`shrink-0 rounded px-1.5 py-0.5 text-[0.5rem] font-semibold ${finding.tone}`}>{finding.status}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2.5 text-[0.625rem] leading-snug text-fg-muted">Each finding cites the trades behind it and its sample size.</p>
    </>
  );
}
