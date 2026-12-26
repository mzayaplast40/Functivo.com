import type { Metadata } from "next";
import { FunctivoWorkspace } from "@/components/FunctivoWorkspace";
import { resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { buildPageMetadata, safeJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  return buildPageMetadata({
    title: `Functivo — ${dict.hero.title}`,
    description: dict.hero.subtitle,
    locale,
    pathWithoutLocale: "/",
  });
}

export default function LocaleHomePage({ params }: { params: { locale: string } }) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Functivo",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "All",
        inLanguage: locale,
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
      <FunctivoWorkspace locale={locale} initialSection="home" />
    </>
  );
}
