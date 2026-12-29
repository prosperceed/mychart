"use client";

import {
  ArrowRightStartOnRectangleIcon,
  CommandLineIcon,
  HomeIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { signOutAction } from "@/features/auth/server/actions";
import { useTheme } from "@/lib/theme-provider";
import { useWorkspaceStore } from "../../store/workspace-store";

export function AccountMenu({ displayName }: { displayName: string }) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "TR";

  return (
    <Menu>
      <MenuTrigger
        aria-label="Account menu"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-subtle font-mono text-[0.6875rem] font-semibold text-fg transition-colors hover:border-border-strong"
      >
        {initials}
      </MenuTrigger>
      <MenuContent align="end" className="w-56">
        <MenuLabel>{displayName}</MenuLabel>
        <MenuItem onSelect={toggleTheme}>
          {theme === "dark" ? <SunIcon className="h-4 w-4" aria-hidden="true" /> : <MoonIcon className="h-4 w-4" aria-hidden="true" />}
          {theme === "dark" ? "Light theme" : "Dark theme"}
        </MenuItem>
        <MenuItem onSelect={() => openDialog("shortcuts")}>
          <CommandLineIcon className="h-4 w-4" aria-hidden="true" />
          Keyboard shortcuts
          <span className="ml-auto font-mono text-[0.6875rem] text-fg-subtle">?</span>
        </MenuItem>
        <MenuItem onSelect={() => router.push("/")}>
          <HomeIcon className="h-4 w-4" aria-hidden="true" />
          Homepage
        </MenuItem>
        <MenuSeparator />
        <MenuItem onSelect={() => void signOutAction()}>
          <ArrowRightStartOnRectangleIcon className="h-4 w-4" aria-hidden="true" />
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
