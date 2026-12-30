import { redirect } from "next/navigation";
import { getSession } from "../server/session";
import { GoogleButton } from "./google-button";

const GOOGLE_ERROR = "Google sign-in didn't finish. Try again, or pick a different Google account.";

interface AuthGateProps {
  label: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function AuthGate({ label, searchParams }: AuthGateProps) {
  const session = await getSession();
  if (session) redirect("/workspace");
  const { error } = await searchParams;
  return (
    <div className="space-y-4">
      {error ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger-tint px-3.5 py-2.5 text-[0.8125rem] leading-relaxed text-danger">
          {GOOGLE_ERROR}
        </p>
      ) : null}
      <GoogleButton label={label} />
    </div>
  );
}
