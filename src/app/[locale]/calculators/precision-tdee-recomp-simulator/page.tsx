import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/translations";
import { buildPageMetadata } from "@/lib/seo";
import { TDEE_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/tdee-flagship";
import { getTdeeBundle } from "@/tdee/i18n";
import { FlagshipCalculatorShellPage } from "@/components/flagship/FlagshipCalculatorShellPage";
import { TdeeSimulatorLoader } from "@/components/flagship/TdeeSimulatorLoader";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const b = getTdeeBundle(locale);
  return buildPageMetadata({
    title: b.seoTitle,
    description: b.seoDescription,
    locale,
    pathWithoutLocale: "/calculators/precision-tdee-recomp-simulator",
  });
}

export default function PrecisionTdeeSimulatorPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = resolveLocale(params.locale);
  const bundle = getTdeeBundle(locale);
  return (
    <FlagshipCalculatorShellPage
      rawLocale={params.locale}
      calc={TDEE_FLAGSHIP_CALCULATORS[0]}
      bundle={bundle}
      simulatorNode={<TdeeSimulatorLoader locale={locale} />}
    />
  );
}
