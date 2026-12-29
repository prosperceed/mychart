"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
        Unexpected error
      </p>
      <h1 className="mt-3 text-[1.75rem] font-bold tracking-[-0.03em] text-fg">
        Something went wrong
      </h1>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full border border-border-strong bg-surface/65 px-6 text-[0.875rem] font-medium text-fg transition-colors hover:bg-surface"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
