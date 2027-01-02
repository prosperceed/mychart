import type { MarketBriefing } from "../schemas/market.schema";

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export function MarketSources({ sources }: { sources: MarketBriefing["sources"] }) {
  if (!sources.length) return null;
  return (
    <div className="space-y-1.5 border-t border-border pt-3">
      <p className="font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">Sources</p>
      <ol className="space-y-1">
        {sources.map((source) => (
          <li key={source.url} className="min-w-0 text-[0.6875rem] leading-snug">
            <a href={source.url} target="_blank" rel="noopener noreferrer nofollow" className="group flex min-w-0 gap-1.5 text-fg-muted hover:text-fg">
              <span className="shrink-0 text-fg-subtle">{host(source.url)}</span>
              <span className="truncate group-hover:underline group-hover:underline-offset-2">{source.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
