import type { Source } from "@/lib/ai/groq-search";
import { safeUrl } from "@/lib/ai/safe-url";

const INSTRUCTION_PATTERNS = [
  /\b(you should|you could|i (would )?recommend|i suggest|consider|it is a good time to) (buy|sell|short|enter|go long|go short|buying|selling|shorting|entering|going long|going short|opening a (long|short))\b/i,
  /\b(buy|sell|go long|go short)\s+(now|here|at|around|on (a|the) (dip|break))\b/i,
  /\b(entry|take[- ]?profit|stop[- ]?loss|target)\s*(at|around|near|of|:)\s*[$€£¥]?\d/i,
  /\bprice target\b/i,
  /\b(could|may|might|would|will|likely to|expected to)\s+(fall|rise|drop|rally|gain|lose|move|climb|slide)\s+(by\s+)?(about\s+|around\s+)?\d/i,
  /\bwill (definitely|certainly|surely) (rise|fall|rally|drop|go up|go down)\b/i,
];

export const WITHHELD_ANSWER =
  "## In brief\nThis answer drifted into trade instructions, so Mychart is not showing it. Try asking how markets have reacted to a kind of event, or what is scheduled this week.";

export function containsTradeInstruction(text: string): boolean {
  return INSTRUCTION_PATTERNS.some((pattern) => pattern.test(text));
}

const LINK = /\[([^\]]{1,200})\]\((https?:\/\/[^\s)]+)\)(?:[ \t]*\(([^)\n]{1,40})\))?/g;

export function splitSources(content: string, found: Source[]): { body: string; sources: Source[] } {
  const index = content.search(/^## Sources\s*$/m);
  const body = (index >= 0 ? content.slice(0, index) : content).trim();
  const listed = index >= 0 ? [...content.slice(index).matchAll(LINK)].flatMap((match) => {
    const url = safeUrl(match[2]);
    const title = match[3] ? `${match[1].trim()} (${match[3].trim()})` : match[1].trim();
    return url ? [{ title, url }] : [];
  }) : [];
  const seen = new Set<string>();
  const sources = [...listed, ...found].filter((source) => {
    if (seen.has(source.url)) return false;
    seen.add(source.url);
    return true;
  });
  return { body, sources: sources.slice(0, 10) };
}
