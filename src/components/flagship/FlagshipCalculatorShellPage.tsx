import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AdSlot } from "@/components/AdSlot";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";
import { buildCalcGuideContent } from "@/i18n/calc-guide-ui";
import { getPhase3UiStrings } from "@/i18n/phase3-ui";
import { getCalcMethodology, getSchemaApplicationCategory } from "@/lib/methodology";
import type { CalculatorDefinition } from "@/lib/calc-suites/types";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import { getPublicOrigin, safeJsonLd } from "@/lib/seo";

export interface FlagshipShellBundle {
  title?: string;
  seoTitle: string;
  seoDescription: string;
  longSeoDesc: string;
  howToTitle: string;
  howToSteps: readonly string[];
  faqTitle: string;
  faqs: readonly { q: string; a: string }[];
}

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

export function FlagshipCalculatorShellPage({
  rawLocale,
  calc,
  bundle,
  simulatorNode,
}: {
  rawLocale: string;
  calc: CalculatorDefinition;
  bundle: FlagshipShellBundle;
  simulatorNode: ReactNode;
}) {
  const locale = resolveLocale(rawLocale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const localizedTitle: string =
    typeof bundle.title === "string" && bundle.title.length > 0 ? bundle.title : bundle.seoTitle;
  const localizedDescription = bundle.seoDescription;
  const localizedFields = calc.fields.map((f) =>
    meta.dir === "rtl" && f.labelAr ? f.labelAr : f.label
  );

  const guide = buildCalcGuideContent(locale, {
    title: localizedTitle,
    description: localizedDescription,
    categoryLabel: dict.categories[calc.category],
    formula: calc.formula,
    fieldLabels: localizedFields,
    hasSchedule: true,
  });

  const p3 = getPhase3UiStrings(locale);
  const methodology = getCalcMethodology(calc.slug, calc.category, locale);
  const schemaCategory = getSchemaApplicationCategory(calc.category);
  const origin = getPublicOrigin();
  const pageUrl = origin
    ? `${origin}/${locale}/calculators/${calc.slug}`
    : `/${locale}/calculators/${calc.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: localizedTitle,
        description: localizedDescription,
        url: pageUrl,
        inLanguage: locale,
        applicationCategory: schemaCategory,
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          ...bundle.howToSteps.slice(0, 3),
          ...methodology.references.map((r) => `${r.source}: ${r.standard}`),
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Functivo",
            item: origin ? `${origin}/${locale}` : `/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: dict.nav.calculators,
            item: origin ? `${origin}/${locale}/calculators` : `/${locale}/calculators`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: localizedTitle,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: bundle.faqs.map((item) => ({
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
          <Link href={`/${locale}/calculators?cat=${calc.category}`} className="hover:underline">
            {dict.categories[calc.category]}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{renderRtlBidi(localizedTitle)}</span>
        </nav>

        {simulatorNode}

        <HowToUse
          heading={bundle.howToTitle}
          steps={[...bundle.howToSteps]}
          exampleLabel={guide.aboutTitle}
          exampleText={bundle.longSeoDesc}
          formulaLabel={guide.formulaLabel}
          formulaText={calc.formula}
        />

        <FaqAccordion heading={bundle.faqTitle} items={[...bundle.faqs]} />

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
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
