import { Suspense } from "react";
import { requireAdmin } from "@/features/auth/server/session";

async function AdminContent() {
  const admin = await requireAdmin();
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-border bg-surface p-8">
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
          Admin
        </p>
        <h1 className="mt-2.5 text-[1.75rem] font-bold tracking-[-0.03em] text-fg">
          Administration
        </h1>
        <p className="mt-3 text-[0.9375rem] text-fg-muted">
          Signed in as {admin.email}. Admin management views are scoped for a
          later phase.
        </p>
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-bg font-mono text-[0.75rem] tracking-[0.08em] text-fg-muted uppercase">
          Verifying access...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
