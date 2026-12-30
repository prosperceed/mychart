"use client";

import { AssistantAvatar } from "./assistant-avatar";

const STARTERS = [
  "Which symbols cost me the most?",
  "Do I trade differently after a loss?",
  "Which hours of the day work best for me?",
  "How did my last ten trades go?",
];

export function ChatEmpty({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="flex flex-col items-center px-2 pt-6 text-center">
      <AssistantAvatar active size={32} state="breathing" />
      <h3 className="mt-3 text-[0.9375rem] font-semibold tracking-[-0.01em]">Ask about your trading</h3>
      <p className="mt-1 max-w-[17rem] text-[0.75rem] leading-relaxed text-fg-muted">Answers use only the numbers Mychart has measured from your own trades.</p>
      <ul className="mt-5 w-full divide-y divide-border overflow-hidden rounded-xl border border-border text-left">
        {STARTERS.map((starter) => (
          <li key={starter}>
            <button type="button" onClick={() => onPick(starter)} className="w-full px-3.5 py-2.5 text-left text-[0.75rem] text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg">
              {starter}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
