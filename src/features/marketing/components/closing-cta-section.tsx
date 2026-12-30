import Link from "next/link";
import { Reveal } from "./motion/reveal";

export function ClosingCtaSection() {
  return (
    <section aria-labelledby="closing-cta" className="mx-auto w-full max-w-7xl px-6 pb-20 md:px-10 lg:px-14 lg:pb-24">
      <Reveal y={18} className="relative overflow-hidden rounded-3xl border border-border bg-surface px-7 py-14 text-center sm:px-12 lg:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-accent-soft/40 blur-3xl" />
        <div className="relative">
          <h2 id="closing-cta" className="mx-auto max-w-[20ch] text-[clamp(1.875rem,3.4vw,2.75rem)] leading-[1.06] font-bold tracking-[-0.03em] text-fg">
            Start with your next trade.
          </h2>
          <p className="mx-auto mt-4 max-w-[44ch] text-[1rem] leading-[1.6] text-fg-muted">
            Chart it, log it and let the numbers show you what to work on.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link
              href="/sign-up"
              className="inline-flex h-11 items-center justify-center rounded-full bg-fg px-7 text-[0.875rem] font-medium text-bg transition-opacity hover:opacity-88 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Get started
            </Link>
            <Link href="/sign-in" className="text-[0.875rem] font-medium text-fg-muted transition-colors hover:text-fg">
              I already have an account
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
