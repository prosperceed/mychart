"use client";

import { motion, useReducedMotion, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HeroCardProps {
  title: string;
  tag: string;
  delay: number;
  drift: MotionValue<number>;
  className?: string;
  children: ReactNode;
}

export function HeroCard({ title, tag, delay, drift, className, children }: HeroCardProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      style={reduced ? undefined : { y: drift }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.72, delay, ease: CALM_EASE }}
      whileHover={reduced ? undefined : { y: -4 }}
      className={cn("glass-panel relative w-full overflow-hidden rounded-2xl p-4", className)}
    >
      <span aria-hidden="true" className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-[0.75rem] font-semibold tracking-tight text-fg">{title}</span>
        <span className="font-mono text-[0.5625rem] tracking-[0.08em] text-fg-subtle uppercase">{tag}</span>
      </div>
      {children}
    </motion.div>
  );
}
