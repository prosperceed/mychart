import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-accent uppercase">
        404
      </p>
      <h1 className="mt-3 text-[1.875rem] font-bold tracking-[-0.03em] text-fg">
        Page not found
      </h1>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">
        The page you requested does not exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-fg px-6 text-[0.875rem] font-medium text-bg transition-opacity hover:opacity-88"
      >
        Back to home
      </Link>
    </main>
  );
}
