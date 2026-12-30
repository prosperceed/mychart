import Image from "next/image";
import { ParallaxFrame } from "./motion/parallax-frame";
import { Reveal } from "./motion/reveal";

export function ReviewSection() {
  return (
    <section
      id="review"
      className="mx-auto w-full max-w-7xl border-t border-border px-6 py-20 md:px-10 lg:px-14 lg:py-28"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <Reveal delay={0.08}>
            <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
              Activity review
            </p>
            <h2 className="mt-3 text-[clamp(1.875rem,3vw,2.625rem)] font-bold leading-[1.08] tracking-[-0.03em] text-fg">
              An assistant that studies your habits, not the market.
            </h2>
            <p className="mt-5 text-[1rem] leading-[1.65] text-fg-muted">
              The assistant never tells you what to buy or sell. Mychart&apos;s
              code measures your own trades for recurring habits, and the
              assistant explains what it found in plain English.
            </p>
          </Reveal>

          <ul className="mt-8 space-y-3 border-t border-border pt-6 text-[0.9375rem] text-fg-muted">
            <Reveal delay={0.14} y={12}>
              <li className="border-b border-border pb-3">
                Checks sizing and pace after losses, busy days, holding losers and widened stops
              </li>
            </Reveal>
            <Reveal delay={0.2} y={12}>
              <li className="border-b border-border pb-3">
                Every finding cites the trades behind it and says when there is too little data
              </li>
            </Reveal>
            <Reveal delay={0.26} y={12}>
              <li className="pb-1">
                Educational feedback, never signals. Every decision stays yours
              </li>
            </Reveal>
          </ul>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <Reveal y={24}>
            <ParallaxFrame className="aspect-[16/11] w-full">
              <Image
                src="/mychart/jakub-zerdzicki-rcHKZfrLSGg-unsplash.jpg"
                alt="Overhead desk view with a candlestick chart on a tablet, calculator, and printed review charts"
                fill
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover object-center"
              />
            </ParallaxFrame>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
