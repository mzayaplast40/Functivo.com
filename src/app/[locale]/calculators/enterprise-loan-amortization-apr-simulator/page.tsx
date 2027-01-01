import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/translations";
import { buildPageMetadata } from "@/lib/seo";
import { LOAN_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/loan-flagship";
import { getLoanBundle } from "@/loan/i18n";
import { FlagshipCalculatorShellPage } from "@/components/flagship/FlagshipCalculatorShellPage";
import { LoanSimulatorLoader } from "@/components/flagship/LoanSimulatorLoader";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const b = getLoanBundle(locale);
  return buildPageMetadata({
    title: b.seoTitle,
    description: b.seoDescription,
    locale,
    pathWithoutLocale: "/calculators/enterprise-loan-amortization-apr-simulator",
  });
}

export default function LoanSimulatorPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = resolveLocale(params.locale);
  const bundle = getLoanBundle(locale);
  return (
    <FlagshipCalculatorShellPage
      rawLocale={params.locale}
      calc={LOAN_FLAGSHIP_CALCULATORS[0]}
      bundle={bundle}
      simulatorNode={<LoanSimulatorLoader locale={locale} />}
    />
  );
}
