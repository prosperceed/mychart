"use client";

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";

export function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.1]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.35]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <motion.div
        style={prefersReduced ? undefined : { y, scale, opacity }}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src="/mychart/jason-briscoe-Gw_sFen8VhU-unsplash.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] opacity-[0.16] grayscale-[35%] contrast-[1.05] sm:opacity-[0.2] lg:object-center dark:opacity-[0.14] dark:grayscale-[45%]"
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/85 to-bg/35" />
      <div className="absolute inset-0 bg-gradient-to-b from-bg/75 via-transparent to-bg" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,transparent_0%,var(--bg)_78%)] opacity-80" />
    </div>
  );
}
