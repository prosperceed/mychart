"use client";

import { BellAlertIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect } from "react";
import { useAlertStore } from "../../store/alert-store";

const AUTO_DISMISS_MS = 12_000;

export function AlertToasts() {
  const notices = useAlertStore((state) => state.notices);
  const dismiss = useAlertStore((state) => state.dismissNotice);

  useEffect(() => {
    if (notices.length === 0) return;
    const timers = notices.map((notice) => setTimeout(() => dismiss(notice.id), AUTO_DISMISS_MS));
    return () => timers.forEach(clearTimeout);
  }, [notices, dismiss]);

  return (
    <div aria-live="assertive" className="pointer-events-none absolute right-3 bottom-3 z-30 flex w-80 max-w-[calc(100%-1.5rem)] flex-col gap-2">
      {notices.map((notice) => (
        <div
          key={notice.id}
          role="alert"
          className="pointer-events-auto flex animate-[mc-pop-in_var(--motion-base)_var(--ease-calm)] gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)]"
        >
          <BellAlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#e0a84f]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-[0.8125rem] font-semibold">{notice.title}</p>
            <p className="mt-0.5 text-[0.75rem] text-fg-muted">{notice.body}</p>
          </div>
          <button type="button" aria-label="Dismiss alert" onClick={() => dismiss(notice.id)} className="h-6 w-6 shrink-0 text-fg-subtle hover:text-fg">
            <XMarkIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
