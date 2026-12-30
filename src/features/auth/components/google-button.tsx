"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { authClient } from "@/lib/auth/client";

export function GoogleButton({ label }: { label: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    setPending(true);
    setError(null);
    const origin = window.location.origin;
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${origin}/workspace`,
        newUserCallbackURL: `${origin}/workspace`,
        errorCallbackURL: `${origin}/sign-in?error=google`,
      });
    } catch {
      setError("Google sign-in could not start. Check your connection and try again.");
      setPending(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={start}
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-border-strong bg-surface text-[0.9375rem] font-medium text-fg shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-70"
      >
        <FcGoogle className="h-5 w-5" aria-hidden="true" />
        {pending ? "Opening Google…" : label}
      </button>
      {error ? (
        <p role="alert" className="text-center text-[0.8125rem] text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
