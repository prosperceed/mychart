"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 text-center text-fg">
      <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
        Admin error
      </p>
      <h1 className="mt-3 text-[1.5rem] font-bold tracking-[-0.03em]">
        Could not load admin view
      </h1>
      <p className="mt-2 max-w-md text-[0.9375rem] text-fg-muted">
        {error.message || "Access verification or data loading failed."}
      </p>
      <Button onClick={reset} className="mt-6">
        Retry
      </Button>
    </main>
  );
}
