"use client";

import { CheckCircleIcon } from "@heroicons/react/24/outline";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { MiniCandleChart } from "./mini-candle-chart";

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });

  const ringOuterScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const ringInnerScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const discY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const cardTopY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const cardMidY = useTransform(scrollYProgress, [0, 1], [0, -14]);
  const cardBotY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <div
      ref={stageRef}
      className="relative flex min-h-[420px] w-full items-center justify-center md:min-h-[480px] lg:min-h-[540px]"
    >
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: ringOuterScale }}
        className="pointer-events-none absolute right-[-8%] top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full border border-ring-line md:h-[600px] md:w-[600px]"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: ringInnerScale }}
        className="pointer-events-none absolute right-[0%] top-1/2 h-[390px] w-[390px] -translate-y-1/2 rounded-full border border-ring-line md:h-[470px] md:w-[470px]"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: discY }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: CALM_EASE }}
        className="pointer-events-none absolute right-[6%] top-1/2 h-[280px] w-[280px] -translate-y-1/2 rounded-full bg-accent-soft/85 transition-colors duration-300 md:h-[340px] md:w-[340px]"
      />

      <div className="relative z-10 flex w-full max-w-[460px] flex-col gap-4">
        <span
          aria-hidden="true"
          className="ml-auto hidden pr-8 font-mono text-[0.65rem] tracking-[0.14em] text-fg-muted uppercase sm:block"
        >
          Chart
        </span>

        <motion.div
          style={prefersReduced ? undefined : { y: cardTopY }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.14, ease: CALM_EASE }}
          whileHover={prefersReduced ? undefined : { y: -3 }}
          className="glass-panel w-full max-w-[260px] rounded-xl p-4 sm:ml-[18%]"
        >
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[0.6875rem] font-semibold tracking-tight text-fg">
              Chart Canvas
            </span>
            <span className="font-mono text-[0.625rem] text-fg-subtle">
              Structure
            </span>
          </div>
          <MiniCandleChart />
          <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
            <span className="font-mono text-[0.625rem] text-fg-muted">
              Multi-timeframe
            </span>
            <span className="rounded bg-accent-tint px-1.5 py-0.5 font-mono text-[0.6rem] font-medium text-accent">
              Focused
            </span>
          </div>
        </motion.div>

        <motion.div
          style={prefersReduced ? undefined : { y: cardMidY }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.28, ease: CALM_EASE }}
          whileHover={prefersReduced ? undefined : { y: -3 }}
          className="glass-panel w-full max-w-[296px] rounded-xl p-4 sm:ml-0"
        >
          <div className="mb-2.5 flex items-center gap-1.5">
            <span className="text-[0.6875rem] font-semibold tracking-tight text-fg">
              Activity Record
            </span>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[0.6rem]">
            <div className="rounded-md border border-border bg-surface/65 px-2 py-2 text-fg">
              Setup
            </div>
            <div className="rounded-md border border-border bg-surface/65 px-2 py-2 text-fg">
              Execution
            </div>
            <div className="rounded-md border border-border bg-accent-tint px-2 py-2 text-fg">
              Context
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between rounded-md border border-border bg-surface/70 px-2.5 py-1.5">
            <span className="font-mono text-[0.625rem] text-fg-muted">
              Logged for review
            </span>
            <CheckCircleIcon
              className="h-3.5 w-3.5 text-accent"
              aria-hidden="true"
            />
          </div>
        </motion.div>

        <motion.div
          style={prefersReduced ? undefined : { y: cardBotY }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.42, ease: CALM_EASE }}
          whileHover={prefersReduced ? undefined : { y: -3 }}
          className="glass-panel w-full max-w-[268px] rounded-xl p-4 sm:ml-[14%]"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[0.6875rem] font-semibold tracking-tight text-fg">
              Habit Review
            </span>
            <span className="font-mono text-[0.6rem] text-fg-subtle">
              Assistant
            </span>
          </div>
          <p className="text-[0.75rem] leading-snug text-fg-muted">
            Flags recurring deviations across your own logged sessions.
          </p>
          <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[0.6rem] text-fg-subtle">
            <span className="rounded-full border border-border px-2 py-0.5">
              Timing
            </span>
            <span className="rounded-full border border-border px-2 py-0.5">
              Sizing
            </span>
            <span className="rounded-full border border-border px-2 py-0.5">
              Rules
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
