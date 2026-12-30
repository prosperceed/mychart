import { PATTERN_LABELS, PATTERN_RULES } from "../patterns/thresholds";
import type { ReportRequest } from "../schemas/evidence.schema";
import type { ModelReport, StoredReport } from "../schemas/report.schema";

const MAX_CITED = 12;

export function groundReport(output: ModelReport, request: ReportRequest, model: string | null, now: number): StoredReport {
  const sources = new Map(request.findings.filter((finding) => finding.status === "found").map((finding) => [finding.pattern, finding]));
  const seen = new Set<string>();
  const findings = output.findings.flatMap((item) => {
    const source = sources.get(item.pattern);
    if (!source || seen.has(item.pattern)) return [];
    seen.add(item.pattern);
    const allowed = new Set(source.evidence);
    const cited = item.evidenceTradeIds.filter((id) => allowed.has(id));
    return [
      {
        pattern: item.pattern,
        title: item.title || PATTERN_LABELS[item.pattern],
        explanation: item.explanation,
        evidenceTradeIds: (cited.length ? cited : source.evidence).slice(0, MAX_CITED),
        sampleSize: source.sampleSize,
        rule: PATTERN_RULES[item.pattern],
        reflection: item.reflection,
      },
    ];
  });
  const missing = [...sources.values()].filter((source) => !seen.has(source.pattern));
  const fallback = missing.map((source) => ({
    pattern: source.pattern,
    title: PATTERN_LABELS[source.pattern],
    explanation: source.summary,
    evidenceTradeIds: source.evidence.slice(0, MAX_CITED),
    sampleSize: source.sampleSize,
    rule: PATTERN_RULES[source.pattern],
    reflection: "",
  }));
  return { kind: request.kind, headline: output.headline, overview: output.overview, findings: [...findings, ...fallback], dataNotes: output.dataNotes, model, createdAt: now };
}

export function codeOnlyReport(request: ReportRequest, now: number, reason: string): StoredReport {
  return groundReport({ headline: reason, overview: "", findings: [], dataNotes: request.findings.filter((item) => item.status === "insufficient").map((item) => item.summary) }, request, null, now);
}
