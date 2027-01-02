export function resumePoint(content: string): string {
  if (/\s$/.test(content)) return content.trimEnd();
  const trimmed = content.replace(/\S+$/, "").trimEnd();
  return trimmed || content;
}

export function joinResumed(previous: string, next: string): string {
  if (!previous || /^[\s.,;:!?)\]]/.test(next)) return previous + next;
  return `${previous} ${next}`;
}
