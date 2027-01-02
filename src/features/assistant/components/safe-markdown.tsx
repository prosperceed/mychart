import { parseMarkdown, type Inline } from "../market/markdown";

function InlineParts({ parts }: { parts: Inline[] }) {
  return parts.map((part, index) => {
    if (part.kind === "bold") return <strong key={index} className="font-semibold text-fg">{part.text}</strong>;
    if (part.kind === "link") {
      return (
        <a key={index} href={part.url} target="_blank" rel="noopener noreferrer nofollow" className="text-fg underline decoration-border-strong underline-offset-2 hover:decoration-fg">
          {part.text}
        </a>
      );
    }
    return <span key={index}>{part.text}</span>;
  });
}

export function SafeMarkdown({ content }: { content: string }) {
  return (
    <div className="space-y-2.5 text-[0.8125rem] leading-relaxed text-fg-muted">
      {parseMarkdown(content).map((block, index) => {
        if (block.kind === "heading") return <h4 key={index} className="pt-1.5 text-[0.75rem] font-semibold tracking-[0.01em] text-fg first:pt-0">{block.text}</h4>;
        if (block.kind === "list") {
          return (
            <ul key={index} className="space-y-1 pl-4 marker:text-fg-subtle [list-style:disc]">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}><InlineParts parts={item} /></li>
              ))}
            </ul>
          );
        }
        return <p key={index}><InlineParts parts={block.parts} /></p>;
      })}
    </div>
  );
}
