export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Does Mychart give trade signals or execute orders?",
    answer:
      "Never. You do the analysis and place every trade yourself. Mychart is a quiet workspace for charting, recording your decisions, and reviewing your own behavior over time.",
  },
  {
    question: "What does the AI assistant actually do?",
    answer:
      "It reviews the trades and notes you log against your own written rules. It points out recurring habits such as early exits, oversized positions, or off-plan entries. All performance figures are calculated with tested math, never estimated by AI.",
  },
  {
    question: "Can I connect my broker right now?",
    answer:
      "Not yet. Manual trade entry and CSV import are planned first, followed by read-only broker sync in a future release. Mychart will never ask for trading or withdrawal permissions.",
  },
  {
    question: "How are profit, loss, and mixed currencies handled?",
    answer:
      "Every trade record tracks exact numeric amounts, fees, and currency. Different currencies are never summed together without an explicit conversion rate.",
  },
  {
    question: "Which features are live today?",
    answer:
      "Account sign-in, the protected workspace shell, theme switching, and the database foundation are ready. The interactive chart engine, trade import tools, performance analytics, and AI habit reports are actively being built.",
  },
];

export const SITE_NAME = "Mychart";
export const SITE_DESCRIPTION =
  "A calm charting workspace and honest activity review tool for independent traders. Record your trades, see the real numbers, and fix recurring habits.";
