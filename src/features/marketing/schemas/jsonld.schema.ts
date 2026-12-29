import { z } from "zod";
import {
  FAQ_ITEMS,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "../data/landing-content";

export const organizationSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("Organization"),
  name: z.string().min(1),
  url: z.url(),
  description: z.string().min(1),
});

export const webSiteSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("WebSite"),
  name: z.string().min(1),
  url: z.url(),
  description: z.string().min(1),
});

export const softwareApplicationSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("SoftwareApplication"),
  name: z.string().min(1),
  url: z.url(),
  applicationCategory: z.literal("FinanceApplication"),
  operatingSystem: z.literal("Web"),
  description: z.string().min(1),
});

export const faqPageSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("FAQPage"),
  mainEntity: z
    .array(
      z.object({
        "@type": z.literal("Question"),
        name: z.string().min(1),
        acceptedAnswer: z.object({
          "@type": z.literal("Answer"),
          text: z.string().min(1),
        }),
      }),
    )
    .min(1),
});

export function buildLandingJsonLd(siteUrl: string) {
  const organization = organizationSchema.parse({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: siteUrl,
    description: SITE_DESCRIPTION,
  });

  const webSite = webSiteSchema.parse({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl,
    description: SITE_DESCRIPTION,
  });

  const softwareApplication = softwareApplicationSchema.parse({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: siteUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    description: SITE_DESCRIPTION,
  });

  const faqPage = faqPageSchema.parse({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question" as const,
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer" as const,
        text: item.answer,
      },
    })),
  });

  return [organization, webSite, softwareApplication, faqPage];
}
