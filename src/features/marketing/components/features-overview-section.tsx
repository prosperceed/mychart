import { Badge } from "@/components/ui/badge";
import { Reveal } from "./motion/reveal";

const FEATURES = [
  {
    title: "Chart analysis",
    status: "In progress",
    body: "Focused multi-timeframe charts with persistent drawings and saved layouts tied to each symbol you follow.",
  },
  {
    title: "Automatic trade tracking",
    status: "Coming soon",
    body: "Start with manual entries and CSV imports with duplicate checks, then move to read-only broker sync once available.",
  },
  {
    title: "Honest performance review",
    status: "Coming soon",
    body: "Exact math for net P&L, drawdown, expectancy, and R-multiple, paired with an assistant that flags repeated rule breaks.",
  },
];

export function FeaturesOverviewSection() {
  return (
    <section
      id="features"
      className="mx-auto w-full max-w-7xl border-t border-border px-6 py-20 md:px-10 lg:px-14 lg:py-24"
    >
      <Reveal className="max-w-xl">
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
          What it does
        </p>
        <h2 className="mt-3 text-[clamp(1.875rem,3vw,2.625rem)] font-bold leading-[1.08] tracking-[-0.03em] text-fg">
          Built around the work that actually improves a trader.
        </h2>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <Reveal
            key={feature.title}
            delay={index * 0.08}
            y={18}
            className="flex flex-col rounded-2xl border border-border bg-surface p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[1.125rem] font-semibold tracking-[-0.02em] text-fg">
                {feature.title}
              </h3>
              <Badge variant="subtle">{feature.status}</Badge>
            </div>
            <p className="mt-4 text-[0.9375rem] leading-[1.65] text-fg-muted">
              {feature.body}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
