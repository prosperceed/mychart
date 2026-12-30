import { Reveal } from "./motion/reveal";

const MARKETS = ["Crypto", "Forex", "Stocks", "ETFs", "Indices", "Commodities"];

export function MarketsStrip() {
  return (
    <section aria-label="Markets" className="border-y border-border bg-surface/60">
      <Reveal y={10} className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-6 md:flex-row md:items-center md:justify-between md:px-10 lg:px-14">
        <p className="text-[0.8125rem] text-fg-muted">One workspace for the markets you follow</p>
        <ul className="flex flex-wrap gap-2">
          {MARKETS.map((market) => (
            <li key={market} className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-[0.6875rem] tracking-[0.04em] text-fg">
              {market}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
