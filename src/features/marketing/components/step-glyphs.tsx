"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function useDraw(delay: number) {
  const reduced = useReducedMotion();
  if (reduced) return {};
  return {
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount: 0.8 },
    transition: { duration: 1.1, delay, ease: EASE },
  } as const;
}

function useAppear(delay: number) {
  const reduced = useReducedMotion();
  if (reduced) return {};
  return {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true, amount: 0.8 },
    transition: { duration: 0.5, delay, ease: EASE },
  } as const;
}

const CANDLES = [
  { x: 8, top: 22, bottom: 34, wick: [18, 38] },
  { x: 20, top: 18, bottom: 28, wick: [14, 32] },
  { x: 32, top: 20, bottom: 30, wick: [16, 34] },
  { x: 44, top: 12, bottom: 24, wick: [8, 28] },
];

export function RecordGlyph() {
  const entry = useDraw(0.5);
  const fade = useAppear(0.1);
  return (
    <svg viewBox="0 0 64 44" className="h-14 w-20" aria-hidden="true">
      {CANDLES.map((candle) => (
        <motion.g key={candle.x} {...fade}>
          <line x1={candle.x} x2={candle.x} y1={candle.wick[0]} y2={candle.wick[1]} className="stroke-fg-subtle" strokeWidth="1" />
          <rect x={candle.x - 3} y={candle.top} width="6" height={candle.bottom - candle.top} rx="1" className="fill-fg/70" />
        </motion.g>
      ))}
      <motion.path d="M2 24 H60" className="stroke-accent" strokeWidth="1.25" strokeDasharray="3 2.5" fill="none" {...entry} />
      <motion.circle cx="56" cy="24" r="3" className="fill-accent" {...useAppear(1.2)} />
    </svg>
  );
}

export function NumbersGlyph() {
  const line = useDraw(0.2);
  return (
    <svg viewBox="0 0 64 44" className="h-14 w-20" aria-hidden="true">
      <path d="M2 40 H62" className="stroke-border-strong" strokeWidth="1" />
      <motion.path d="M2 34 L12 30 L20 33 L30 22 L38 25 L48 14 L56 16 L62 8" className="stroke-accent" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" fill="none" {...line} />
      <motion.circle cx="62" cy="8" r="2.5" className="fill-accent" {...useAppear(1.2)} />
    </svg>
  );
}

const BARS = [30, 12, 34, 8, 24, 20, 21, 20, 21];

export function HabitsGlyph() {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 64 44" className="h-14 w-20" aria-hidden="true">
      {BARS.map((height, index) => {
        const steady = index >= 5;
        return (
          <motion.rect
            key={index}
            x={2 + index * 7}
            width="4"
            rx="1"
            y={40 - height}
            height={height}
            className={steady ? "fill-accent" : "fill-fg-subtle/60"}
            style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
            initial={reduced ? undefined : { opacity: 0, scaleY: 0 }}
            whileInView={reduced ? undefined : { opacity: 1, scaleY: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.6, delay: 0.1 + index * 0.08, ease: EASE }}
          />
        );
      })}
    </svg>
  );
}
