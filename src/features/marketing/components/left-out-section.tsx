import { Reveal } from "./motion/reveal";

const OMITTED = [
  {
    title: "Social feed",
    body: "Other people's screenshots and opinions rarely help you execute your own plan. Open Mychart to look at your own work.",
  },
  {
    title: "Sponsored ads",
    body: "Your screen stays free of broker banners, signal promotions, and countdown offers competing for your attention.",
  },
  {
    title: "Visual clutter",
    body: "Every panel earns its space. When you want to read price structure, everything else folds cleanly out of the way.",
  },
];

export function LeftOutSection() {
  return (
    <section
      id="left-out"
      className="mx-auto w-full max-w-7xl border-t border-border px-6 py-20 md:px-10 lg:px-14 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
            What we left out
          </p>
          <h2 className="mt-3 text-[clamp(1.875rem,3vw,2.625rem)] font-bold leading-[1.08] tracking-[-0.03em] text-fg">
            Less competing for your attention.
          </h2>
          <p className="mt-4 max-w-[38ch] text-[1rem] leading-[1.65] text-fg-muted">
            Trading is hard enough without a platform trying to keep you
            scrolling. We deliberately kept the distractions out.
          </p>
        </Reveal>

        <div className="divide-y divide-border border-y border-border lg:col-span-7">
          {OMITTED.map((item, index) => (
            <Reveal
              key={item.title}
              delay={index * 0.08}
              y={14}
              className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
            >
              <h3 className="text-[1rem] font-semibold tracking-[-0.015em] text-fg sm:col-span-4">
                {item.title}
              </h3>
              <p className="text-[0.9375rem] leading-[1.65] text-fg-muted sm:col-span-8">
                {item.body}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
