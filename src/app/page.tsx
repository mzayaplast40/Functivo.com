import type { Metadata } from "next";
import { FunctivoWorkspace } from "@/components/FunctivoWorkspace";
import { TRANSLATIONS } from "@/i18n/translations";
import { buildPageMetadata, safeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Functivo — Global Calculators, Math Puzzles & Brain Arena",
  description:
    "Financial, scientific, currency, travel, and practical calculators across 12 languages with interactive math puzzles and Brain Arena games.",
  locale: "en",
  pathWithoutLocale: "/",
});

export default function HomePage() {
  const dict = TRANSLATIONS.en;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Functivo",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "All",
        inLanguage: "en",
        description: dict.hero.subtitle,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: dict.faq.items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <FunctivoWorkspace locale="en" initialSection="home" />
    </>
  );
}
