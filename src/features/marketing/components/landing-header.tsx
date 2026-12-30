import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "./brand-mark";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-transparent bg-bg/75 backdrop-blur-md supports-[backdrop-filter]:bg-bg/60">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-4 md:px-10 lg:px-14">
      <Link
        href="/"
        aria-label="Mychart home"
        className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <BrandMark />
      </Link>

      <nav
        aria-label="Primary"
        className="hidden items-center gap-8 text-[0.875rem] font-medium text-fg-muted md:flex"
      >
        <Link href="#features" className="transition-colors hover:text-fg">
          Features
        </Link>
        <Link href="#faq" className="transition-colors hover:text-fg">
          FAQ
        </Link>
      </nav>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link
          href="/sign-in"
          className="inline-flex h-9 items-center justify-center rounded-full px-3 text-[0.8125rem] font-medium text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          className="inline-flex h-9 items-center justify-center rounded-full bg-fg px-4 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-88 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Get started
        </Link>
        <ThemeToggle />
      </div>
      </div>
    </header>
  );
}
