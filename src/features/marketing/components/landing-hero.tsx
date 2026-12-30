import Link from "next/link";
import { HeroBackdrop } from "./hero-backdrop";
import { HeroStage } from "./hero-stage";
import { Reveal } from "./motion/reveal";

const PROOF_POINTS = ["Crypto, forex, stocks and indices", "Every number from tested code", "No signals, ever"];

export function LandingHero() {
  return (
    <section className="relative w-full overflow-hidden">
      <HeroBackdrop />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 pt-8 pb-20 sm:gap-14 md:px-10 lg:grid-cols-12 lg:gap-8 lg:px-14 lg:pt-12 lg:pb-28">
        <div className="relative z-10 lg:col-span-6">
          <Reveal immediate delay={0} y={18}>
            <h1 className="max-w-[14ch] text-[clamp(2.5rem,5.4vw,4.75rem)] font-bold leading-[0.98] tracking-[-0.04em] text-fg">
              A Calm Workspace for Active{" "}
              <span className="text-accent">Traders</span>
            </h1>
          </Reveal>

          <Reveal immediate delay={0.1} y={14}>
            <div className="mt-7 h-0.5 w-7 bg-fg" aria-hidden="true" />
            <p className="mt-5 max-w-[40ch] text-[1rem] leading-[1.6] text-fg-muted sm:text-[1.0625rem]">
              Read the chart, record what you actually did, and review the
              habits behind your results in one quiet workspace.
            </p>
          </Reveal>

          <Reveal immediate delay={0.2} y={14}>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/sign-up"
                className="inline-flex h-11 items-center justify-center rounded-full bg-fg px-7 text-[0.875rem] font-medium text-bg transition-opacity hover:opacity-88 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Get started
              </Link>
              <Link
                href="#how-it-works"
                className="text-[0.875rem] font-medium text-fg-muted underline decoration-border-strong underline-offset-[6px] transition-colors hover:text-fg hover:decoration-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                See how it works
              </Link>
            </div>
          </Reveal>

          <Reveal immediate delay={0.3} y={10}>
            <ul className="mt-10 flex flex-col gap-2 text-[0.8125rem] text-fg-muted sm:flex-row sm:flex-wrap sm:gap-x-5">
              {PROOF_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="lg:col-span-6">
          <HeroStage />
        </div>
      </div>
    </section>
  );
}
