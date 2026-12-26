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
    title: `${dict.workspace.compareTitle} — Functivo`,
    description: dict.workspace.compareEmpty,
    locale,
    pathWithoutLocale: "/saved",
  });
}

export default function LocaleSavedPage({ params }: { params: { locale: string } }) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: dict.workspace.compareTitle,
    description: dict.workspace.compareEmpty,
    inLanguage: locale,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <FunctivoWorkspace locale={locale} initialSection="saved" />
    </>
  );
}
