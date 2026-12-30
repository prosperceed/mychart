"use client";

import { Button } from "@/components/ui/button";

export function WritingState({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-2 rounded-xl bg-surface-subtle px-3.5 py-3">
      <p className="text-[0.75rem] text-fg-muted">{label}</p>
      {[92, 78, 85].map((width) => (
        <span key={width} className="block h-2 rounded-full bg-border motion-safe:animate-pulse" style={{ width: `${width}%` }} aria-hidden="true" />
      ))}
    </div>
  );
}

export function FailedState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="space-y-2 rounded-xl border border-danger/30 bg-danger-tint px-3.5 py-3">
      <p className="text-[0.75rem] leading-relaxed text-danger">{message}</p>
      <p className="text-[0.6875rem] text-fg-muted">The measured findings below do not need the assistant and stay available.</p>
      <Button size="sm" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function ReportSummary({ headline, overview, notes, saved }: { headline: string; overview: string; notes: string[]; saved: boolean }) {
  return (
    <section className="space-y-2 rounded-xl bg-surface-subtle px-3.5 py-3" aria-label="Review">
      <h3 className="text-[0.875rem] leading-snug font-semibold">{headline}</h3>
      {overview ? <p className="text-[0.75rem] leading-relaxed text-fg-muted">{overview}</p> : null}
      {notes.length ? (
        <ul className="space-y-1 text-[0.6875rem] text-fg-subtle">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
      {saved ? <p className="text-[0.625rem] text-fg-subtle">Saved review. It is written again when your trades change.</p> : null}
    </section>
  );
}
