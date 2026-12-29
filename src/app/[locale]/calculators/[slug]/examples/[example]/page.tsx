import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CalculatorWorkspace } from "@/components/CalculatorWorkspace";
import { getCalculatorBySlug } from "@/lib/calculators";
import { getLocalizedCalcName } from "@/i18n/calculator-copy";
import { translateCalcLabelToBengali } from "@/i18n/bn-calc-labels";
import { translateCalcLabelToIndonesian } from "@/i18n/id-calc-labels";
import { translateCalcLabelToUrdu } from "@/i18n/ur-calc-labels";
import { translateCalcLabelToRussian } from "@/i18n/ru-calc-labels";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { buildPageMetadata, safeJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string; example: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const calc = getCalculatorBySlug(params.slug);
  const ex = calc?.examples.find((e) => e.slug === params.example);
  if (!calc || !ex) return { title: "Example Not Found" };

  const exTitle =
    locale === "ar" && ex.titleAr
      ? ex.titleAr
      : locale === "bn"
        ? translateCalcLabelToBengali(ex.title)
        : locale === "id"
          ? translateCalcLabelToIndonesian(ex.title)
          : locale === "ur"
            ? translateCalcLabelToUrdu(ex.title)
            : locale === "ru"
              ? translateCalcLabelToRussian(ex.title)
              : ex.title;
  const exSummary =
    locale === "ar" && ex.summaryAr
      ? ex.summaryAr
      : locale === "bn"
        ? translateCalcLabelToBengali(ex.summary)
        : locale === "id"
          ? translateCalcLabelToIndonesian(ex.summary)
          : locale === "ur"
            ? translateCalcLabelToUrdu(ex.summary)
            : locale === "ru"
              ? translateCalcLabelToRussian(ex.summary)
              : ex.summary;

  return buildPageMetadata({
    title: `${exTitle} — ${getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr)}`,
    description: exSummary,
    locale,
    pathWithoutLocale: `/calculators/${calc.slug}/examples/${ex.slug}`,
  });
}

export default function WorkedExamplePage({
  params,
}: {
  params: { locale: string; slug: string; example: string };
}) {
  const locale = resolveLocale(params.locale);
  const calc = getCalculatorBySlug(params.slug);
  const ex = calc?.examples.find((e) => e.slug === params.example);
  if (!calc || !ex) notFound();

  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const localizedCalcTitle = getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr);
  const exTitle =
    locale === "ar" && ex.titleAr
      ? ex.titleAr
      : locale === "bn"
        ? translateCalcLabelToBengali(ex.title)
        : locale === "id"
          ? translateCalcLabelToIndonesian(ex.title)
          : locale === "ur"
            ? translateCalcLabelToUrdu(ex.title)
            : locale === "ru"
              ? translateCalcLabelToRussian(ex.title)
              : ex.title;
  const exSummary =
    locale === "ar" && ex.summaryAr
      ? ex.summaryAr
      : locale === "bn"
        ? translateCalcLabelToBengali(ex.summary)
        : locale === "id"
          ? translateCalcLabelToIndonesian(ex.summary)
          : locale === "ur"
            ? translateCalcLabelToUrdu(ex.summary)
            : locale === "ru"
              ? translateCalcLabelToRussian(ex.summary)
              : ex.summary;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Functivo", item: `/${locale}` },
      { "@type": "ListItem", position: 2, name: localizedCalcTitle, item: `/${locale}/calculators/${calc.slug}` },
      { "@type": "ListItem", position: 3, name: exTitle },
    ],
  };

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <SiteHeader locale={locale} dict={dict} />

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link href={`/${locale}`} className="hover:underline">
            Functivo
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/calculators/${calc.slug}`} className="hover:underline">
            {localizedCalcTitle}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{exTitle}</span>
        </nav>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">{exTitle}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{exSummary}</p>
        </div>

        <CalculatorWorkspace calcSlug={calc.slug} locale={locale} dict={dict} initialInputs={ex.inputs} standalone />
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
