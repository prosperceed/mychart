"use client";

import {
  ArrowRightStartOnRectangleIcon,
  BookOpenIcon,
  ChartBarSquareIcon,
  ClipboardDocumentCheckIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { signOutAction } from "@/features/auth/server/actions";
import { BrandMark } from "@/features/marketing/components/brand-mark";
import { cn } from "@/lib/utils";
import {
  useWorkspaceStore,
  type WorkspaceView,
} from "../store/workspace-store";

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  icon: typeof ChartBarSquareIcon;
}> = [
  { id: "chart", label: "Chart", icon: ChartBarSquareIcon },
  { id: "journal", label: "Journal", icon: BookOpenIcon },
  { id: "review", label: "Review", icon: ClipboardDocumentCheckIcon },
];

export function WorkspaceSidebar() {
  const activeView = useWorkspaceStore((state) => state.activeView);
  const setActiveView = useWorkspaceStore((state) => state.setActiveView);

  return (
    <aside className="flex w-16 shrink-0 flex-col items-center justify-between border-r border-border bg-surface py-5 md:w-52 md:items-stretch md:px-4">
      <div className="space-y-8">
        <Link
          href="/"
          className="flex items-center justify-center md:justify-start md:px-2"
          aria-label="Back to landing page"
        >
          <span className="hidden md:inline-flex">
            <BrandMark />
          </span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-accent font-mono text-[0.65rem] font-bold text-accent-fg md:hidden">
            M
          </span>
        </Link>

        <nav aria-label="Workspace views" className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveView(id)}
                className={cn(
                  "flex w-full items-center justify-center gap-3 rounded-xl px-2.5 py-2.5 text-[0.875rem] font-medium transition-colors md:justify-start md:px-3",
                  isActive
                    ? "bg-accent-tint text-accent"
                    : "text-fg-muted hover:bg-surface-subtle hover:text-fg",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <form action={signOutAction} className="w-full">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-3 rounded-xl px-2.5 py-2.5 text-[0.875rem] font-medium text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg md:justify-start md:px-3"
        >
          <ArrowRightStartOnRectangleIcon
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <span className="hidden md:inline">Sign out</span>
        </button>
      </form>
    </aside>
  );
}
