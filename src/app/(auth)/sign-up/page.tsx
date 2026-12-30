import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthGate } from "@/features/auth/components/auth-gate";

export const metadata: Metadata = { title: "Create your account" };

export default function SignUpPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <AuthCard
      eyebrow="Get started"
      title="Create your account"
      description="Set up your private charting workspace and trading journal with your Google account."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-fg underline decoration-border-strong underline-offset-4 hover:text-accent">
            Sign in
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-12 rounded-full bg-surface-subtle motion-safe:animate-pulse" />}>
        <AuthGate label="Sign up with Google" searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
