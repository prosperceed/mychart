import { Badge } from "@/components/ui/badge";
import { Reveal } from "./motion/reveal";

const FEATURES = [
  {
    title: "Chart analysis",
    status: "Live",
    body: "Candles, bars, line, area and Heikin Ashi, nine indicators, and a full set of drawing tools, with layouts and drawings saved per symbol.",
    note: null,
  },
  {
    title: "Trade tracking",
    status: "Live",
    body: "Log trades by hand, import a CSV with column mapping and duplicate checks, or turn a position you drew into a trade that closes itself at its target or stop.",
    note: "Read-only broker sync is coming soon.",
  },
  {
    title: "Honest performance review",
    status: "Live",
    body: "Net results after fees, win rate, profit factor, expectancy, R-multiple and drawdown from tested code, plus an assistant that explains the habits behind them.",
    note: null,
  },
];

export function FeaturesOverviewSection() {
  return (
    <section id="features" className="mx-auto w-full max-w-7xl px-6 py-20 md:px-10 lg:px-14 lg:py-24">
      <Reveal className="max-w-xl">
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">What it does</p>
        <h2 className="mt-3 text-[clamp(1.875rem,3vw,2.625rem)] leading-[1.08] font-bold tracking-[-0.03em] text-fg">
          Built around the work that actually improves a trader.
        </h2>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <Reveal
            key={feature.title}
            delay={index * 0.08}
            y={18}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-7 transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-[0_24px_48px_-32px_rgba(0,0,0,0.4)]"
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none" />
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[0.6875rem] text-fg-subtle">0{index + 1}</span>
              <Badge variant="subtle">{feature.status}</Badge>
            </div>
            <h3 className="mt-6 text-[1.1875rem] font-semibold tracking-[-0.02em] text-fg">{feature.title}</h3>
            <p className="mt-3 text-[0.9375rem] leading-[1.65] text-fg-muted">{feature.body}</p>
            {feature.note ? <p className="mt-auto pt-5 text-[0.8125rem] text-fg-subtle">{feature.note}</p> : null}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
