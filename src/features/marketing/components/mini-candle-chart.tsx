"use client";

import { motion } from "motion/react";

const CANDLES = [
  { x: 10, wickTop: 22, wickBottom: 46, bodyTop: 28, bodyH: 12, bull: true },
  { x: 24, wickTop: 18, wickBottom: 42, bodyTop: 24, bodyH: 11, bull: false },
  { x: 38, wickTop: 26, wickBottom: 50, bodyTop: 31, bodyH: 13, bull: false },
  { x: 52, wickTop: 20, wickBottom: 44, bodyTop: 26, bodyH: 12, bull: true },
  { x: 66, wickTop: 14, wickBottom: 38, bodyTop: 19, bodyH: 13, bull: true },
  { x: 80, wickTop: 16, wickBottom: 36, bodyTop: 22, bodyH: 8, bull: false },
  { x: 94, wickTop: 12, wickBottom: 34, bodyTop: 16, bodyH: 11, bull: true },
  { x: 108, wickTop: 9, wickBottom: 29, bodyTop: 13, bodyH: 10, bull: true },
  { x: 122, wickTop: 12, wickBottom: 31, bodyTop: 17, bodyH: 8, bull: false },
  { x: 136, wickTop: 6, wickBottom: 24, bodyTop: 10, bodyH: 9, bull: true },
];

export function MiniCandleChart() {
  return (
    <svg
      viewBox="0 0 148 54"
      className="h-14 w-full"
      role="img"
      aria-label="Illustrative candlestick structure preview"
    >
      {CANDLES.map((c, index) => (
        <motion.g
          key={c.x}
          initial={{ opacity: 0, scaleY: 0.25 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{
            duration: 0.45,
            delay: 0.35 + index * 0.055,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformOrigin: `${c.x}px ${c.wickBottom}px` }}
        >
          <line
            x1={c.x}
            y1={c.wickTop}
            x2={c.x}
            y2={c.wickBottom}
            stroke="currentColor"
            className="text-fg-subtle/55"
            strokeWidth="1"
          />
          <rect
            x={c.x - 3}
            y={c.bodyTop}
            width="6"
            height={c.bodyH}
            rx="1"
            className={c.bull ? "fill-accent" : "fill-fg/80"}
          />
        </motion.g>
      ))}
    </svg>
  );
}
