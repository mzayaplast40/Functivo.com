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
    title: `${dict.nav.calculators} — Functivo`,
    description: dict.hero.subtitle,
    locale,
    pathWithoutLocale: "/calculators",
  });
}

import { ALL_CATEGORIES, type CategoryId } from "@/lib/calc-suites/types";

export default function LocaleCalculatorsPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams?: { cat?: string };
}) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const rawCat = searchParams?.cat;
  const initialCategory: "all" | CategoryId =
    rawCat && (ALL_CATEGORIES as readonly string[]).includes(rawCat)
      ? (rawCat as CategoryId)
      : "all";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: dict.nav.calculators,
    description: dict.hero.subtitle,
    inLanguage: locale,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <FunctivoWorkspace
        locale={locale}
        initialSection="calculators"
        initialCategory={initialCategory}
      />
    </>
  );
}
