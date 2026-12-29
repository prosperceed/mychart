"use client";

import { useActionState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAction, type AuthActionState } from "../server/actions";

const initialState: AuthActionState = { error: null };

export function SignInForm({ isMockMode }: { isMockMode: boolean }) {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      {isMockMode ? (
        <div className="rounded-xl border border-border bg-accent-tint px-4 py-3 text-[0.8125rem] leading-relaxed text-fg-muted">
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="accent">Local Mock Auth</Badge>
          </div>
          Signed HTTP-only sessions run locally with your mock Neon Auth secret.
          Enter any valid email and name to open the workspace.
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="displayName">Display name</Label>
        <Input
          id="displayName"
          name="displayName"
          autoComplete="name"
          placeholder="Your name"
          required
          minLength={2}
          maxLength={60}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-[0.8125rem] text-fg"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Opening workspace..." : "Continue to workspace"}
      </Button>
    </form>
  );
}
