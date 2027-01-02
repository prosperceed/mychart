import { safeUrl } from "@/lib/ai/safe-url";

export type Inline = { kind: "text"; text: string } | { kind: "bold"; text: string } | { kind: "link"; text: string; url: string };

export type Block = { kind: "heading"; text: string } | { kind: "paragraph"; parts: Inline[] } | { kind: "list"; items: Inline[][] };

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ kind: "text", text: text.slice(last, start) });
    if (match[1]) parts.push({ kind: "bold", text: match[1] });
    else {
      const url = safeUrl(match[3]);
      parts.push(url ? { kind: "link", text: match[2], url } : { kind: "text", text: match[2] });
    }
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts;
}

export function parseMarkdown(content: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of content.split("\n")) {
    const line = raw.trim();
    const previous = blocks.at(-1);
    if (!line) continue;
    if (line.startsWith("#")) blocks.push({ kind: "heading", text: line.replace(/^#+\s*/, "").replace(/\*+/g, "") });
    else if (/^[-*•]\s+/.test(line)) {
      const item = parseInline(line.replace(/^[-*•]\s+/, ""));
      if (previous?.kind === "list") previous.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
    } else if (previous?.kind === "paragraph") previous.parts.push({ kind: "text", text: " " }, ...parseInline(line));
    else blocks.push({ kind: "paragraph", parts: parseInline(line) });
  }
  return blocks;
}
