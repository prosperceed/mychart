"use client";

import { useEffect, useState } from "react";
import styles from "./StreamingText.module.css";

const STEP = 2;
const TICK_MS = 9;

export function StreamingText({ text, live = false }: { text: string; live?: boolean }) {
  const [count, setCount] = useState(0);
  const behind = count < text.length;
  useEffect(() => {
    if (!behind) return;
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setCount((current) => (instant ? text.length : Math.min(current + STEP, text.length))), TICK_MS);
    return () => clearInterval(id);
  }, [behind, text.length]);
  return (
    <p className={styles.prose}>
      {text.slice(0, count)}
      <span className={behind || live ? `${styles.caret} ${styles.caretSteady}` : styles.caret} aria-hidden="true" />
    </p>
  );
}
