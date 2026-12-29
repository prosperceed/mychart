import dynamic from "next/dynamic";
import { Suspense } from "react";
import { requireUser } from "@/features/auth/server/session";

const WorkspaceShell = dynamic(
  () =>
    import("@/features/chart/components/workspace-shell").then(
      (mod) => mod.WorkspaceShell,
    ),
  {
    loading: () => (
      <div className="flex h-screen w-full items-center justify-center bg-bg font-mono text-[0.75rem] tracking-[0.08em] text-fg-muted uppercase">
        Loading workspace...
      </div>
    ),
  },
);

async function AuthenticatedWorkspace() {
  const user = await requireUser();
  return (
    <WorkspaceShell displayName={user.displayName} sessionMode={user.mode} />
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-full items-center justify-center bg-bg font-mono text-[0.75rem] tracking-[0.08em] text-fg-muted uppercase">
          Opening workspace...
        </div>
      }
    >
      <AuthenticatedWorkspace />
    </Suspense>
  );
}
