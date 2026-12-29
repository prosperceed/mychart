export function getSiteUrl(): string {
  const raw =
    process.env.DOMAIN ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";
  const normalized =
    raw.startsWith("http://") || raw.startsWith("https://")
      ? raw
      : `https://${raw}`;
  return normalized.replace(/\/+$/, "");
}
