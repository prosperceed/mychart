"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { HeroCard } from "./hero-card";
import { ChartCardBody, HabitCardBody, RecordCardBody } from "./hero-cards";

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start start", "end start"] });
  const ringOuter = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const ringInner = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const discY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const topY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const midY = useTransform(scrollYProgress, [0, 1], [0, -12]);
  const bottomY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <div ref={stageRef} className="relative flex min-h-[460px] w-full items-center justify-center md:min-h-[520px] lg:min-h-[560px]">
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: ringOuter }}
        className="pointer-events-none absolute top-1/2 right-[-8%] h-[500px] w-[500px] -translate-y-1/2 rounded-full border border-ring-line md:h-[600px] md:w-[600px]"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: ringInner }}
        className="pointer-events-none absolute top-1/2 right-0 h-[390px] w-[390px] -translate-y-1/2 rounded-full border border-ring-line md:h-[470px] md:w-[470px]"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: discY }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: CALM_EASE }}
        className="pointer-events-none absolute top-1/2 right-[6%] h-[280px] w-[280px] -translate-y-1/2 rounded-full bg-accent-soft/80 md:h-[340px] md:w-[340px]"
      />
      <svg aria-hidden="true" viewBox="0 0 40 400" className="pointer-events-none absolute top-1/2 left-[6%] hidden h-[380px] -translate-y-1/2 sm:block">
        <path d="M20 10 C 4 110, 36 190, 20 290 S 8 360, 20 390" fill="none" className="stroke-fg-subtle/40" strokeWidth="1" strokeDasharray="2 5" />
      </svg>

      <figure className="relative z-10 flex w-full max-w-[470px] flex-col gap-4" aria-label="Illustration of the Mychart workspace">
        <HeroCard title="Chart" tag="Analysis" delay={0.14} drift={topY} className="max-w-[300px] sm:ml-[16%]">
          <ChartCardBody />
        </HeroCard>
        <HeroCard title="Activity record" tag="Trades" delay={0.28} drift={midY} className="max-w-[310px]">
          <RecordCardBody />
        </HeroCard>
        <HeroCard title="Habit review" tag="Assistant" delay={0.42} drift={bottomY} className="max-w-[290px] sm:ml-[12%]">
          <HabitCardBody />
        </HeroCard>
        <figcaption className="sr-only">
          Three cards: a EUR/USD chart with a long position shading toward its target, the trade logged from it closing at the target, and the assistant&apos;s habit findings.
        </figcaption>
      </figure>
    </div>
  );
}
