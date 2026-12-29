import { describe, expect, it } from "vitest";
import { FAQ_ITEMS } from "../data/landing-content";
import { buildLandingJsonLd } from "./jsonld.schema";

describe("buildLandingJsonLd", () => {
  it("builds valid schema blocks matching visible FAQ content", () => {
    const blocks = buildLandingJsonLd("https://mychart.example");
    expect(blocks.map((block) => block["@type"])).toEqual([
      "Organization",
      "WebSite",
      "SoftwareApplication",
      "FAQPage",
    ]);

    const faq = blocks[3];
    if (faq["@type"] !== "FAQPage") {
      throw new Error("Expected FAQPage block");
    }

    expect(faq.mainEntity).toHaveLength(FAQ_ITEMS.length);
    expect(faq.mainEntity[0]?.name).toBe(FAQ_ITEMS[0]?.question);
    expect(faq.mainEntity[0]?.acceptedAnswer.text).toBe(FAQ_ITEMS[0]?.answer);
  });
});
