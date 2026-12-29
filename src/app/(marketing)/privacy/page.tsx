import type { Metadata } from "next";
import Link from "next/link";
import { LandingFooter } from "@/features/marketing/components/landing-footer";
import { LandingHeader } from "@/features/marketing/components/landing-header";

export const metadata: Metadata = {
  title: "Privacy Policy — Mychart",
  description: "How Mychart handles your account, trade records, and notes.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <LandingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 md:px-10">
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
          Legal
        </p>
        <h1 className="mt-3 text-[2.25rem] font-bold tracking-[-0.03em] text-fg">
          Privacy Policy
        </h1>
        <div className="mt-8 space-y-5 text-[0.9375rem] leading-[1.7] text-fg-muted">
          <p>
            Mychart stores only the account details, chart layouts, drawings,
            trade entries, and journal notes you choose to create inside your
            private workspace.
          </p>
          <p>
            Your trade history is never published to a social feed, sold to
            third parties, or used to serve advertising. Every query and mutation
            is scoped strictly to your authenticated user account.
          </p>
          <p>
            In local development, mock authentication runs purely in HTTP-only
            signed cookies on your machine. When live broker sync is introduced
            in a future release, only read-only API permissions will be
            accepted.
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
