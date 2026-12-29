import { getSiteUrl } from "@/lib/site-url";
import { buildLandingJsonLd } from "../schemas/jsonld.schema";

export function LandingJsonLd() {
  const blocks = buildLandingJsonLd(getSiteUrl());

  return (
    <>
      {blocks.map((block) => (
        <script
          key={block["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
    </>
  );
}
