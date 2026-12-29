"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#f5f5f1] px-6 text-center text-[#111312]">
        <h1 className="text-2xl font-bold tracking-tight">
          Application error
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#4c524e]">
          A critical error prevented the application from rendering.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-full bg-[#111312] px-6 py-2.5 text-sm font-medium text-[#f5f5f1]"
        >
          Reload
        </button>
      </body>
    </html>
  );
}
