"use client";

import { Button } from "@/components/ui/button";

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 text-center text-fg">
      <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
        Workspace error
      </p>
      <h1 className="mt-3 text-[1.5rem] font-bold tracking-[-0.03em]">
        Could not load workspace
      </h1>
      <p className="mt-2 max-w-md text-[0.9375rem] text-fg-muted">
        {error.message || "Please retry loading your charting workspace."}
      </p>
      <Button onClick={reset} className="mt-6">
        Retry
      </Button>
    </main>
  );
}
