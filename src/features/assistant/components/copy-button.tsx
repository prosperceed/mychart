"use client";

import { CheckIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

const RESET_MS = 1600;

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), RESET_MS);
  };
  const Icon = copied ? CheckIcon : ClipboardDocumentIcon;
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy answer"}
      title={copied ? "Copied" : "Copy"}
      className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[0.6875rem] text-fg-subtle transition-colors hover:bg-surface-subtle hover:text-fg"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {copied ? "Copied" : null}
    </button>
  );
}
