import Image from "next/image";
import { ParallaxFrame } from "./motion/parallax-frame";
import { Reveal } from "./motion/reveal";

export function WorkspaceSection() {
  return (
    <section
      id="workspace"
      className="mx-auto w-full max-w-7xl border-t border-border px-6 py-20 md:px-10 lg:px-14 lg:py-28"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Reveal y={24}>
            <ParallaxFrame className="aspect-[16/11] w-full">
              <Image
                src="/mychart/mehedi-hasan-8Bm5eH5w7FE-unsplash.jpg"
                alt="Dual laptops displaying annotated market structure and supply-demand charts"
                fill
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover object-center"
              />
            </ParallaxFrame>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal delay={0.08}>
            <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
              Charting workspace
            </p>
            <h2 className="mt-3 text-[clamp(1.875rem,3vw,2.625rem)] font-bold leading-[1.08] tracking-[-0.03em] text-fg">
              Room to read structure without noise.
            </h2>
            <p className="mt-5 text-[1rem] leading-[1.65] text-fg-muted">
              Most platforms bury price action under social feeds, alert spam,
              and order tickets. Mychart keeps the canvas clear so your
              markings, notes, and thesis stay in front of you.
            </p>
          </Reveal>

          <ul className="mt-8 space-y-3 border-t border-border pt-6 text-[0.9375rem] text-fg-muted">
            <Reveal delay={0.14} y={12}>
              <li className="border-b border-border pb-3">
                Trend lines, channels, Fibonacci tools, shapes and long or short positions that shade as price moves
              </li>
            </Reveal>
            <Reveal delay={0.2} y={12}>
              <li className="border-b border-border pb-3">
                Twenty-two timeframes with favourites, price alerts and layouts saved per symbol
              </li>
            </Reveal>
            <Reveal delay={0.26} y={12}>
              <li className="pb-1">
                Light and dark themes tuned for long chart sessions
              </li>
            </Reveal>
          </ul>
        </div>
      </div>
    </section>
  );
}
