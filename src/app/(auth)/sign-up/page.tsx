import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { getSession, isMockAuthMode } from "@/features/auth/server/session";
import { BrandMark } from "@/features/marketing/components/brand-mark";

async function SignUpContent() {
  const session = await getSession();
  if (session) {
    redirect("/workspace");
  }

  return <SignInForm isMockMode={isMockAuthMode()} />;
}

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 md:px-10">
        <Link href="/" aria-label="Back to Mychart home">
          <BrandMark />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-[0_24px_56px_-36px_rgba(17,19,18,0.28)]">
          <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
            Get started
          </p>
          <h1 className="mt-2.5 text-[1.75rem] font-bold tracking-[-0.03em] text-fg">
            Create your account
          </h1>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">
            Set up your private charting workspace and activity journal.
          </p>

          <div className="mt-7">
            <Suspense
              fallback={
                <div className="h-56 animate-pulse rounded-xl bg-surface-subtle" />
              }
            >
              <SignUpContent />
            </Suspense>
          </div>

          <p className="mt-6 text-center text-[0.8125rem] text-fg-muted">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-medium text-fg underline decoration-border-strong underline-offset-4 hover:text-accent"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
