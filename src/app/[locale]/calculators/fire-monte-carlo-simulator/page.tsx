import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/translations";
import { buildPageMetadata } from "@/lib/seo";
import { FIRE_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/fire-flagship";
import { getFireBundle } from "@/fire/i18n";
import { FlagshipCalculatorShellPage } from "@/components/flagship/FlagshipCalculatorShellPage";
import { FireSimulatorLoader } from "@/components/flagship/FireSimulatorLoader";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const b = getFireBundle(locale);
  return buildPageMetadata({
    title: b.seoTitle,
    description: b.seoDescription,
    locale,
    pathWithoutLocale: "/calculators/fire-monte-carlo-simulator",
  });
}

export default function FireSimulatorPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = resolveLocale(params.locale);
  const bundle = getFireBundle(locale);
  return (
    <FlagshipCalculatorShellPage
      rawLocale={params.locale}
      calc={FIRE_FLAGSHIP_CALCULATORS[0]}
      bundle={bundle}
      simulatorNode={<FireSimulatorLoader locale={locale} />}
    />
  );
}
