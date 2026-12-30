import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/features/marketing/components/brand-mark";

interface AuthCardProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthCard({ eyebrow, title, description, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 md:px-10">
        <Link href="/" aria-label="Back to Mychart home">
          <BrandMark />
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 shadow-[0_24px_56px_-36px_rgba(17,19,18,0.28)] sm:p-10">
          <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">{eyebrow}</p>
          <h1 className="mt-2.5 text-[1.75rem] font-bold tracking-[-0.03em] text-fg">{title}</h1>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">{description}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-[0.75rem] leading-relaxed text-fg-subtle">
            By continuing you agree to the{" "}
            <Link href="/terms" className="underline underline-offset-2 hover:text-fg">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-6 border-t border-border pt-5 text-center text-[0.8125rem] text-fg-muted">{footer}</div>
        </div>
      </main>
    </div>
  );
}
