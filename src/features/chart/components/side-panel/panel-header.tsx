import type { ReactNode } from "react";

export function PanelHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between border-b border-border pr-2 pl-4">
      <h2 className="text-[0.8125rem] font-semibold tracking-[-0.01em]">{title}</h2>
      <div className="flex items-center gap-0.5">{children}</div>
    </div>
  );
}
