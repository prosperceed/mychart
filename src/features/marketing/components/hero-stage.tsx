"use client";

import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { PreviewAssistant } from "./preview-assistant";
import { PreviewChart } from "./preview-chart";

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start start", "end start"] });
  const discY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const windowY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const noteY = useTransform(scrollYProgress, [0, 1], [0, -36]);

  return (
    <div ref={stageRef} className="relative flex min-h-[360px] w-full items-center justify-center md:min-h-[460px]">
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: discY }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: CALM_EASE }}
        className="pointer-events-none absolute top-1/2 right-[4%] h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-accent-soft/70 blur-[2px] md:h-[380px] md:w-[380px]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute top-1/2 right-[-6%] h-[520px] w-[520px] -translate-y-1/2 rounded-full border border-ring-line" />

      <motion.figure
        style={prefersReduced ? undefined : { y: windowY }}
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.12, ease: CALM_EASE }}
        className="glass-panel relative z-10 w-full max-w-[540px] overflow-hidden rounded-2xl shadow-[0_40px_80px_-40px_rgba(0,0,0,0.45)]"
      >
        <div className="flex h-9 items-center gap-2 border-b border-border px-3">
          <span className="flex gap-1" aria-hidden="true">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="h-2 w-2 rounded-full bg-border-strong" />
            ))}
          </span>
          <span className="ml-2 font-mono text-[0.625rem] font-semibold text-fg">BTC/USDT</span>
          <span className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.5625rem] text-fg-muted">4h</span>
          <span className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.5625rem] text-fg-muted">Long position</span>
          <span className="ml-auto flex items-center gap-1 font-mono text-[0.5625rem] text-fg-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Live
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_10.5rem]">
          <div className="p-3">
            <PreviewChart />
          </div>
          <div className="hidden border-l border-border sm:block">
            <PreviewAssistant />
          </div>
        </div>
        <figcaption className="sr-only">An illustration of the Mychart workspace: a chart with a long position and the assistant&apos;s habit findings.</figcaption>
      </motion.figure>

      <motion.div
        style={prefersReduced ? undefined : { y: noteY }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.72, delay: 0.4, ease: CALM_EASE }}
        className="glass-panel absolute bottom-2 left-0 z-20 hidden items-center gap-2.5 rounded-xl px-3.5 py-2.5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.45)] md:flex"
      >
        <CheckCircleIcon className="h-4 w-4 text-accent" aria-hidden="true" />
        <span className="text-[0.6875rem] leading-tight">
          <span className="block font-semibold text-fg">Trade logged from the position</span>
          <span className="text-fg-muted">Closed itself when the target was hit</span>
        </span>
      </motion.div>
    </div>
  );
}
