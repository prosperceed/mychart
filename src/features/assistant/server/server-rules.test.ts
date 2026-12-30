import { describe, expect, it } from "vitest";
import { asksForSignal } from "./signal-guard";
import { groundReport } from "./ground";
import type { ReportRequest } from "../schemas/evidence.schema";

describe("asksForSignal", () => {
  it("catches requests for signals and predictions", () => {
    for (const text of ["Should I buy BTC now?", "Give me an entry for EUR/USD", "Will gold go up tomorrow?", "where is the price going to go", "which coin should I buy"]) {
      expect(asksForSignal(text)).toBe(true);
    }
  });

  it("lets questions about the trader's own history through", () => {
    for (const text of ["Which symbols cost me the most?", "Do I trade worse after a loss?", "What was my best hour last month?", "Why did my EUR/USD trades lose?"]) {
      expect(asksForSignal(text)).toBe(false);
    }
  });
});

describe("groundReport", () => {
  const request = {
    kind: "weekly",
    findings: [
      { pattern: "revenge_trading", status: "found", sampleSize: 9, evidence: ["a", "b"], facts: {}, summary: "Two quick trades." },
      { pattern: "holding_losers", status: "found", sampleSize: 12, evidence: ["c"], facts: {}, summary: "Losers held longer." },
      { pattern: "overtrading", status: "insufficient", sampleSize: 2, evidence: [], facts: {}, summary: "Too few days." },
    ],
  } as unknown as ReportRequest;

  it("keeps only measured findings, real citations and the code's sample size", () => {
    const report = groundReport(
      {
        headline: "h",
        overview: "o",
        dataNotes: [],
        findings: [
          { pattern: "revenge_trading", title: "Quick trades", explanation: "e", evidenceTradeIds: ["a", "zzz"], reflection: "r" },
          { pattern: "overtrading", title: "Invented", explanation: "e", evidenceTradeIds: ["a"], reflection: "r" },
          { pattern: "revenge_trading", title: "Duplicate", explanation: "e", evidenceTradeIds: [], reflection: "r" },
        ],
      },
      request,
      "openai/gpt-oss-120b",
      1,
    );
    expect(report.findings.map((item) => item.pattern)).toEqual(["revenge_trading", "holding_losers"]);
    expect(report.findings[0]).toMatchObject({ evidenceTradeIds: ["a"], sampleSize: 9 });
    expect(report.findings[1]).toMatchObject({ explanation: "Losers held longer.", evidenceTradeIds: ["c"], sampleSize: 12 });
  });
});
