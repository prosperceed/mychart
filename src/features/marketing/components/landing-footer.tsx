import Link from "next/link";
import { Reveal } from "./motion/reveal";

export function LandingFooter() {
  return (
    <footer className="mx-auto w-full max-w-7xl px-6 pt-6 pb-12 md:px-10 lg:px-14">
      <Reveal y={14}>
        <div className="border-t border-border pt-8">
          <p className="max-w-3xl text-[0.75rem] leading-[1.6] text-fg-subtle">
            Risk disclaimer: Trading financial markets involves substantial risk
            of loss and is not suitable for every investor. Mychart is an
            analysis and journaling tool only. It does not provide financial,
            investment, or trading advice, and it does not promise profit or
            prevent loss.
          </p>

          <div className="mt-8 flex flex-col items-start justify-between gap-6 border-t border-border pt-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.8125rem] text-fg-muted">
              <span className="font-mono text-[0.75rem] font-semibold tracking-[0.08em] text-fg uppercase">
                Mychart
              </span>
              <Link
                href="/privacy"
                className="transition-colors hover:text-fg"
              >
                Privacy
              </Link>
              <Link href="/terms" className="transition-colors hover:text-fg">
                Terms
              </Link>
            </div>

            <Link
              href="#features"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong font-mono text-[0.6rem] font-semibold tracking-[0.06em] text-fg uppercase transition-colors hover:border-accent hover:text-accent"
            >
              MYC
            </Link>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
