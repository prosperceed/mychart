import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthGate } from "@/features/auth/components/auth-gate";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Sign in to Mychart"
      description="Pick up where you left off: your charts, trades and reviews."
      footer={
        <>
          New to Mychart?{" "}
          <Link href="/sign-up" className="font-medium text-fg underline decoration-border-strong underline-offset-4 hover:text-accent">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-12 rounded-full bg-surface-subtle motion-safe:animate-pulse" />}>
        <AuthGate label="Continue with Google" searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
