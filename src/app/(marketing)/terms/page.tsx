import type { Metadata } from "next";
import Link from "next/link";
import { LandingFooter } from "@/features/marketing/components/landing-footer";
import { LandingHeader } from "@/features/marketing/components/landing-header";

export const metadata: Metadata = {
  title: "Terms of Service — Mychart",
  description: "Terms governing your use of the Mychart analysis workspace.",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <LandingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 md:px-10">
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
          Legal
        </p>
        <h1 className="mt-3 text-[2.25rem] font-bold tracking-[-0.03em] text-fg">
          Terms of Service
        </h1>
        <div className="mt-8 space-y-5 text-[0.9375rem] leading-[1.7] text-fg-muted">
          <p>
            Mychart is a software tool for chart analysis, trade journaling, and
            self-review. Nothing displayed in the application constitutes
            financial, investment, tax, or trading advice.
          </p>
          <p>
            Trading carries significant risk of capital loss. You are solely
            responsible for every decision, position size, order placement, and
            risk control across your trading accounts.
          </p>
          <p>
            Features marked as coming soon or in progress are under active
            development and may change before general availability.
          </p>
        </div>
        <div className="mt-10">
          <Link
            href="/"
            className="text-[0.875rem] font-medium text-fg underline decoration-border-strong underline-offset-4 hover:text-accent"
          >
            Back to home
          </Link>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
