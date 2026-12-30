export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Does Mychart give trade signals or execute orders?",
    answer:
      "Never. You do the analysis and place every trade yourself, with your own broker. Mychart is a workspace for charting, recording your decisions and reviewing your own behaviour over time.",
  },
  {
    question: "What does the AI assistant actually do?",
    answer:
      "Mychart's code measures your closed trades for recurring habits, such as bigger size or quick trades after a loss, busy days, holding losers longer than winners and widened stops. The assistant explains those findings, cites the trades behind each one and says when there is too little data. It never calculates numbers itself and never gives buy or sell signals.",
  },
  {
    question: "Which markets can I chart?",
    answer:
      "Crypto, forex, stocks, ETFs, indices and commodities, on 22 timeframes. Crypto prices stream live, and other markets refresh every one to five minutes while they are open.",
  },
  {
    question: "Can I connect my broker?",
    answer:
      "Not yet. You can log trades by hand, import a CSV from your broker or exchange, or add a trade straight from a position you drew on the chart. Read-only broker sync is coming soon, and Mychart will never ask for trading or withdrawal permissions.",
  },
  {
    question: "How are profit, loss and mixed currencies handled?",
    answer:
      "Every figure is worked out from your fills with exact decimal maths, after fees. Different currencies are never added together without a conversion rate, and trades that cannot be converted are left out and counted for you.",
  },
];

export const SITE_NAME = "Mychart";
export const SITE_DESCRIPTION =
  "A calm charting workspace and honest activity review tool for independent traders. Record your trades, see the real numbers, and fix recurring habits.";
