import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CalculatorWorkspace } from "@/components/CalculatorWorkspace";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import { FunctivoLogo } from "@/components/FunctivoLogo";
import { AdSlot } from "@/components/AdSlot";
import { getCalculatorBySlug, GLOBAL_CALCULATORS } from "@/lib/calculators";
import {
  getLocalizedCalcDescription,
  getLocalizedCalcName,
  getLocalizedFieldLabel,
} from "@/i18n/calculator-copy";
import { buildCalcGuideContent } from "@/i18n/calc-guide-ui";
import { getPwaUiStrings } from "@/i18n/pwa-ui";
import { getPhase3UiStrings } from "@/i18n/phase3-ui";
import { getCalcMethodology, getSchemaApplicationCategory } from "@/lib/methodology";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import type { ReactNode } from "react";
import { buildPageMetadata, getPublicOrigin, safeJsonLd } from "@/lib/seo";

const LATIN_SEGMENT_RE =
  /([A-Za-z][A-Za-z0-9]*(?:[\s.+\-*/×÷^=:%&|/]+[A-Za-z0-9]+)*)/g;

function renderLatinTokens(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let lastIndex = 0;
  LATIN_SEGMENT_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = LATIN_SEGMENT_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      out.push(text.slice(lastIndex, match.index));
    }
    out.push(
      <bdi key={`${keyPrefix}-l-${idx++}`} dir="ltr" className="fx-bidi-isolate">
        {match[0]}
      </bdi>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    out.push(text.slice(lastIndex));
  }
  return out;
}

function renderBidiText(text: string, isRtl: boolean, formula?: string): ReactNode {
  if (!isRtl || !text) return text;
  if (formula && text.includes(formula)) {
    const parts = text.split(formula);
    const nodes: ReactNode[] = [];
    parts.forEach((part, i) => {
      if (part) {
        nodes.push(...renderLatinTokens(part, `p-${i}`));
      }
      if (i < parts.length - 1) {
        nodes.push(
          <bdi
            key={`f-${i}`}
            dir="ltr"
            className="fx-bidi-isolate font-mono text-[0.95em]"
          >
            {formula}
          </bdi>
        );
      }
    });
    return nodes;
  }
  return renderLatinTokens(text, "t");
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const calc = getCalculatorBySlug(params.slug);
  if (!calc) return { title: "Calculator Not Found" };

  const title = getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr);
  const description = getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr);
  return buildPageMetadata({
    title,
    description,
    locale,
    pathWithoutLocale: `/calculators/${calc.slug}`,
  });
}

export default function CalculatorPage({
  params,
  searchParams,
}: {
  params: { locale: string; slug: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const locale = resolveLocale(params.locale);
  const calc = getCalculatorBySlug(params.slug);
  if (!calc) notFound();

  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const isEmbed = searchParams.embed === "1";

  const hydratedInputs: Record<string, string | number> = {};
  for (const field of calc.fields) {
    const raw = searchParams[field.key];
    if (typeof raw === "string" && raw.trim() !== "") {
      hydratedInputs[field.key] = field.type === "number" || !field.type ? Number(raw) : raw;
    }
  }

  const localizedTitle = getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr);
  const localizedDescription = getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr);
  const localizedFields = calc.fields.map((f) =>
    getLocalizedFieldLabel(f.key, locale, f.label, f.labelAr)
  );
  const sampleResult = calc.compute(
    Object.fromEntries(calc.fields.map((f) => [f.key, f.defaultValue])),
    locale
  );
  const guide = buildCalcGuideContent(locale, {
    title: localizedTitle,
    description: localizedDescription,
    categoryLabel: dict.categories[calc.category],
    formula: calc.formula,
    fieldLabels: localizedFields,
    hasSchedule: Boolean(sampleResult.schedule && sampleResult.schedule.rows.length > 0),
  });
  const origin = getPublicOrigin();
  const pageUrl = origin
    ? `${origin}/${locale}/calculators/${calc.slug}`
    : `/${locale}/calculators/${calc.slug}`;

  const p3 = getPhase3UiStrings(locale);
  const methodology = getCalcMethodology(calc.slug, calc.category, locale);
  const schemaCategory = getSchemaApplicationCategory(calc.category);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: localizedTitle,
        url: pageUrl,
        applicationCategory: schemaCategory,
        applicationSubCategory: dict.categories[calc.category],
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript",
        softwareVersion: "3.0",
        isAccessibleForFree: true,
        inLanguage: locale,
        description: localizedDescription,
        featureList: [
          calc.formula,
          guide.stepsTitle,
          p3.methodologyHeading,
        ],
        publisher: {
          "@type": "Organization",
          name: "Functivo",
          url: origin || undefined,
        },
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Functivo", item: origin ? `${origin}/${locale}` : `/${locale}` },
          { "@type": "ListItem", position: 2, name: dict.nav.calculators, item: origin ? `${origin}/${locale}/calculators` : `/${locale}/calculators` },
          { "@type": "ListItem", position: 3, name: localizedTitle },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: guide.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  if (isEmbed) {
    const pwaUi = getPwaUiStrings(locale);
    const rawTheme = typeof searchParams.theme === "string" ? searchParams.theme : "auto";
    const embedTheme = rawTheme === "light" || rawTheme === "dark" ? rawTheme : "auto";
    const rawAccent = typeof searchParams.accent === "string" ? searchParams.accent.trim() : "";
    const embedAccent = /^#[0-9a-fA-F]{6}$/.test(rawAccent) ? rawAccent : undefined;
    const hideDesc = searchParams.showDesc === "0";
    const themeScript =
      embedTheme === "auto"
        ? null
        : `(function(){try{document.documentElement.classList.toggle('dark',${embedTheme === "dark" ? "true" : "false"});}catch(e){}})();`;

    return (
      <div
        dir={meta.dir}
        className={`min-h-screen p-4 ${
          embedTheme === "dark"
            ? "dark bg-[#08111a]"
            : embedTheme === "light"
              ? "bg-slate-50"
              : "bg-slate-50 dark:bg-[#08111a]"
        }`}
      >
        {themeScript && (
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        )}
        <CalculatorWorkspace
          calcSlug={calc.slug}
          locale={locale}
          dict={dict}
          initialInputs={hydratedInputs}
          standalone
          embedAccent={embedAccent}
          hideDescription={hideDesc}
        />
        <div className="mt-3 flex items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0d1924]/90 dark:text-slate-300">
          <a
            href={`/${locale}/calculators/${calc.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            title={pwaUi.openOnFunctivo}
            style={embedAccent ? { color: embedAccent } : undefined}
            className="inline-flex items-center gap-2 font-medium transition-colors hover:opacity-80"
          >
            <FunctivoLogo className="h-4 w-auto text-slate-900 dark:text-amber-400" />
            <span className="text-slate-600 dark:text-slate-300">
              Powered by <strong className="font-bold text-slate-900 dark:text-white">Functivo</strong>
            </span>
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 opacity-70"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 5h5v5M10 14L19 5M19 13v5a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5" />
            </svg>
          </a>
        </div>
      </div>
    );
  }

  const related = GLOBAL_CALCULATORS.filter((c) => c.category === calc.category && c.slug !== calc.slug).slice(0, 4);

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <SiteHeader locale={locale} dict={dict} />

      <main className="mx-auto max-w-6xl space-y-10 px-5 py-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link href={`/${locale}`} className="hover:underline">
            Functivo
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/calculators`} className="hover:underline">
            {dict.nav.calculators}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{localizedTitle}</span>
        </nav>

        <CalculatorWorkspace calcSlug={calc.slug} locale={locale} dict={dict} initialInputs={hydratedInputs} standalone />

        {related.length > 0 && (
          <section className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{dict.categories[calc.category]}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${locale}/calculators/${item.slug}`}
                  className="group flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-amber-500/70 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/50 dark:hover:bg-[#112130]"
                >
                  <CalculatorIcon slug={item.slug} category={item.category} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {dict.categories[item.category]}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold leading-snug text-slate-900 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                      {getLocalizedCalcName(item.slug, locale, item.name, item.nameAr)}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {getLocalizedCalcDescription(item.slug, locale, item.description, item.descriptionAr)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Dynamic How-to-Use Guide */}
        <section className="fx-no-print space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
            <h2 className="fx-bidi-text text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {renderBidiText(guide.guideHeading, meta.dir === "rtl", calc.formula)}
            </h2>
            <span className="fx-bidi-text rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              {guide.guideBadge}
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#08111a]/70">
              <h3 className="fx-bidi-text text-sm font-bold text-slate-900 dark:text-white">
                {guide.aboutTitle}
              </h3>
              <p className="fx-bidi-text text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {renderBidiText(guide.aboutBody, meta.dir === "rtl", calc.formula)}
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#08111a]/70">
              <h3 className="fx-bidi-text text-sm font-bold text-slate-900 dark:text-white">
                {guide.stepsTitle}
              </h3>
              <p className="fx-bidi-text text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {renderBidiText(guide.stepsIntro, meta.dir === "rtl", calc.formula)}
              </p>
              <ol className="list-decimal space-y-1 ps-4 text-xs text-slate-700 dark:text-slate-200">
                {guide.stepsItems.map((label) => (
                  <li key={label} className="fx-bidi-text">
                    {renderBidiText(label, meta.dir === "rtl")}
                  </li>
                ))}
              </ol>
              <p className="fx-bidi-text pt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {renderBidiText(guide.stepsClosing, meta.dir === "rtl")}
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#08111a]/70">
              <h3 className="fx-bidi-text text-sm font-bold text-slate-900 dark:text-white">
                {guide.resultsTitle}
              </h3>
              <p className="fx-bidi-text text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {renderBidiText(guide.resultsBody, meta.dir === "rtl", calc.formula)}
              </p>
              <div className="fx-bidi-text mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] dark:border-slate-700/80 dark:bg-[#0d1924]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {guide.formulaLabel}:{" "}
                </span>
                <bdi
                  dir="ltr"
                  className="fx-bidi-isolate font-mono text-slate-900 dark:text-amber-300"
                >
                  {calc.formula}
                </bdi>
              </div>
            </div>
          </div>
        </section>

        <AdSlot slotName="belowCalculator" format="horizontal" locale={locale} />

        {/* E-E-A-T Methodology & Verified References */}
        <section className="fx-no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
            <h2 className="fx-bidi-text flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              <span>{p3.methodologyHeading}</span>
            </h2>
            <span className="fx-bidi-text rounded-md bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
              {p3.methodologyBadge}
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#08111a]/70">
              <h3 className="fx-bidi-text text-sm font-bold text-slate-900 dark:text-white">
                {p3.methodologyBasisTitle}
              </h3>
              <p className="fx-bidi-text text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {renderBidiText(methodology.basis, meta.dir === "rtl", calc.formula)}
              </p>
              <p className="fx-bidi-text pt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                <strong className="font-semibold text-slate-700 dark:text-slate-300">
                  {p3.methodologyNoteLabel}:{" "}
                </strong>
                {renderBidiText(methodology.verificationNote, meta.dir === "rtl")}
              </p>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#08111a]/70">
              <h3 className="fx-bidi-text text-sm font-bold text-slate-900 dark:text-white">
                {p3.methodologyRefsTitle}
              </h3>
              <ul className="space-y-2 text-xs">
                {methodology.references.map((ref) => (
                  <li
                    key={`${ref.source}-${ref.standard}`}
                    className="flex items-start justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-700/80 dark:bg-[#0d1924]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-amber-300">
                        <bdi dir="ltr">{ref.source}</bdi>
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                        <bdi dir="ltr">{ref.standard}</bdi>
                      </div>
                    </div>
                    {ref.url && (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 text-[11px] font-medium text-sky-700 hover:underline dark:text-sky-400"
                      >
                        ↗
                      </a>
                    )}
                  </li>
                ))}
              </ul>
              <p className="fx-bidi-text text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-400">
                {p3.methodologyClientSideNote}
              </p>
            </div>
          </div>
        </section>

        <AdSlot slotName="inArticleGuide" format="in-article" locale={locale} />

        {/* Dynamic Calculator FAQ */}
        <section className="fx-no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]">
          <h2 className="fx-bidi-text text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {guide.faqHeading}
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {guide.faqs.map((item, idx) => (
              <details
                key={item.q}
                open={idx === 0}
                className="group py-3.5 first:pt-0 last:pb-0"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-900 transition-colors hover:text-amber-700 dark:text-white dark:hover:text-amber-300">
                  <span className="fx-bidi-text">
                    {renderBidiText(item.q, meta.dir === "rtl", calc.formula)}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <p className="fx-bidi-text mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {renderBidiText(item.a, meta.dir === "rtl", calc.formula)}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
