"use client";

import { PlusIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { FAQ_ITEMS } from "../data/landing-content";
import { Reveal } from "./motion/reveal";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="mx-auto w-full max-w-7xl border-t border-border px-6 py-20 md:px-10 lg:px-14 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
            FAQ
          </p>
          <h2 className="mt-3 text-[clamp(1.875rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-fg">
            Straight answers.
          </h2>
          <p className="mt-4 text-[0.9375rem] leading-[1.65] text-fg-muted">
            What Mychart does, what it leaves to you, and what is live right
            now.
          </p>
        </Reveal>

        <div className="divide-y divide-border border-y border-border lg:col-span-8">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 py-6 text-left text-[1.0625rem] font-semibold tracking-[-0.015em] text-fg transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span>{item.question}</span>
                    <PlusIcon
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-fg-muted transition-transform duration-200 ${
                        isOpen ? "rotate-45 text-accent" : ""
                      }`}
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[64ch] pb-6 text-[0.9375rem] leading-[1.7] text-fg-muted">
                        {item.answer}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
