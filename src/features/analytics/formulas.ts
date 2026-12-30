export const METRIC_FORMULAS = {
  netPnl: {
    label: "Net P&L",
    formula: "Sum of (exit − average entry) × quantity, minus all fees, for closed trades",
    note: "Shorts gain when price falls. Converted to the account currency on each close date.",
  },
  roi: {
    label: "Return on capital",
    formula: "Net P&L ÷ (starting balance + deposits − withdrawals)",
    note: "Deposits and withdrawals change the capital, not the profit.",
  },
  winRate: {
    label: "Win rate",
    formula: "Winning trades ÷ closed trades",
    note: "A trade wins when its net P&L after fees is above zero.",
  },
  averageWin: {
    label: "Average win",
    formula: "Sum of winning net P&L ÷ number of winners",
    note: "",
  },
  averageLoss: {
    label: "Average loss",
    formula: "Sum of losing net P&L ÷ number of losers",
    note: "",
  },
  profitFactor: {
    label: "Profit factor",
    formula: "Gross profit ÷ |gross loss|",
    note: "Above 1 means winners outweigh losers. Not shown until there is a losing trade.",
  },
  expectancy: {
    label: "Expectancy",
    formula: "Net P&L ÷ closed trades",
    note: "The average result per trade, after fees.",
  },
  averageR: {
    label: "Average R",
    formula: "Average of net P&L ÷ initial risk",
    note: "Risk is the amount you entered, or |average entry − stop| × quantity. Trades without either are left out.",
  },
  maxDrawdown: {
    label: "Max drawdown",
    formula: "Largest fall from a peak in (starting balance + cumulative net P&L)",
    note: "Deposits and withdrawals are left out so they cannot hide a drawdown.",
  },
  streaks: {
    label: "Streaks",
    formula: "Longest run of consecutive winning or losing closed trades, by close time",
    note: "A break-even trade ends a streak.",
  },
  tradeRoi: {
    label: "Trade ROI",
    formula: "Net P&L ÷ (average entry × quantity ÷ leverage)",
    note: "Return on the margin the trade used.",
  },
} as const;

export type MetricKey = keyof typeof METRIC_FORMULAS;
