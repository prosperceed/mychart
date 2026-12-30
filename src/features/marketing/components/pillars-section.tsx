import { Reveal } from "./motion/reveal";
import { HabitsGlyph, NumbersGlyph, RecordGlyph } from "./step-glyphs";

const steps = [
  {
    title: "Record trades",
    Glyph: RecordGlyph,
    body: "Log entries, exits, fees and the reasoning behind each setup while it is fresh, import a CSV, or add a trade from a position on the chart.",
  },
  {
    title: "See the numbers",
    Glyph: NumbersGlyph,
    body: "Review net results, drawdown, expectancy, and R-multiple calculated directly from your fills in exact currency units.",
  },
  {
    title: "Fix the habits",
    Glyph: HabitsGlyph,
    body: "See where oversizing, quick trades after a loss or widened stops keep showing up, then change one habit at a time.",
  },
];

export function PillarsSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-7xl border-t border-border px-6 py-20 md:px-10 lg:px-14 lg:py-24"
    >
      <Reveal className="max-w-xl">
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
          How it works
        </p>
        <h2 className="mt-3 text-[clamp(1.875rem,3vw,2.625rem)] font-bold leading-[1.08] tracking-[-0.03em] text-fg">
          Three quiet steps after every session.
        </h2>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
        {steps.map((step, index) => (
          <Reveal
            key={step.title}
            delay={index * 0.1}
            y={20}
            className="relative flex flex-col border-t border-border-strong pt-6"
          >
            <span aria-hidden="true" className="absolute -top-px left-0 h-px w-12 bg-accent" />
            <step.Glyph />
            <h3 className="mt-4 text-[1.25rem] font-semibold tracking-[-0.02em] text-fg">
              {step.title}
            </h3>
            <p className="mt-3 text-[0.9375rem] leading-[1.65] text-fg-muted">
              {step.body}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
