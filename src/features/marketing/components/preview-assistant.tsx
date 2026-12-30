const FINDINGS = [
  { title: "Quick trades after a loss", status: "Seen", tone: "bg-danger-tint text-danger" },
  { title: "Bigger size after a loss", status: "Not seen", tone: "bg-accent-tint text-accent" },
  { title: "Holding losers longer", status: "Not enough data", tone: "bg-surface-subtle text-fg-subtle" },
];

export function PreviewAssistant() {
  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <span className="font-mono text-[0.5625rem] tracking-[0.12em] text-fg-subtle uppercase">Assistant</span>
      {FINDINGS.map((finding) => (
        <div key={finding.title} className="rounded-lg border border-border bg-surface/80 px-2.5 py-2">
          <p className="text-[0.625rem] leading-tight font-medium text-fg">{finding.title}</p>
          <span className={`mt-1.5 inline-block rounded px-1.5 py-0.5 text-[0.5rem] font-semibold ${finding.tone}`}>{finding.status}</span>
        </div>
      ))}
      <p className="mt-auto text-[0.5625rem] leading-snug text-fg-subtle">Each finding cites the trades behind it and its sample size.</p>
    </div>
  );
}
