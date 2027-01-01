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
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase2Bundle } from "@/i18n/viral/phase2";
import { getViralPhase3Bundle } from "@/i18n/viral/phase3";
import { getViralPhase4Bundle } from "@/i18n/viral/phase4";
import { getViralPhase5Bundle } from "@/i18n/viral/phase5";
import { getViralPhase6Bundle } from "@/i18n/viral/phase6";
import { getViralPhase7Bundle } from "@/i18n/viral/phase7";
import { getViralPhase8Bundle } from "@/i18n/viral/phase8";
import { getViralPhase9Bundle } from "@/i18n/viral/phase9";
import { getViralPhase10Bundle } from "@/i18n/viral/phase10";
import { INDEXABLE_COUNTDOWN_PRESETS } from "@/lib/viral/countdownMath";
import { INDEXABLE_TIMEZONE_PAIR_PRESETS } from "@/lib/viral/timezoneCities";
import { INDEXABLE_ELECTRICITY_PRESETS } from "@/lib/viral/electricityConfig";
import { INDEXABLE_AREA_PRESETS } from "@/lib/viral/areaPaintTileConfig";
import { INDEXABLE_PASSWORD_PRESETS } from "@/lib/viral/passwordMath";
import { INDEXABLE_PROFIT_PRESETS } from "@/lib/viral/profitMarginConfig";
import { INDEXABLE_ASPECT_PRESETS } from "@/lib/viral/aspectRatioConfig";
import { VIRAL_ENHANCED_TARGET_SLUGS } from "@/lib/viralDailyCalculators";
import { AgeBirthdayEnhanced } from "@/components/viral/AgeBirthdayEnhanced";
import { PercentageDiscountEnhanced } from "@/components/viral/PercentageDiscountEnhanced";
import { TipBillSplitterEnhanced } from "@/components/viral/TipBillSplitterEnhanced";
import { SalaryHourlyEnhanced } from "@/components/viral/SalaryHourlyEnhanced";
import { SleepCycleEnhanced } from "@/components/viral/SleepCycleEnhanced";
import { WaterIntakeEnhanced } from "@/components/viral/WaterIntakeEnhanced";
import { PregnancyDueDateEnhanced } from "@/components/viral/PregnancyDueDateEnhanced";
import { OvulationFertilityEnhanced } from "@/components/viral/OvulationFertilityEnhanced";
import { DateDiffBusinessEnhanced } from "@/components/viral/DateDiffBusinessEnhanced";
import { EventCountdownEnhanced } from "@/components/viral/EventCountdownEnhanced";
import { GpaWeightedGradeEnhanced } from "@/components/viral/GpaWeightedGradeEnhanced";
import { ReadingTimeWpmEnhanced } from "@/components/viral/ReadingTimeWpmEnhanced";
import { TimeZoneMeetingEnhanced } from "@/components/viral/TimeZoneMeetingEnhanced";
import { FuelCostTripEnhanced } from "@/components/viral/FuelCostTripEnhanced";
import { ElectricityCostEnhanced } from "@/components/viral/ElectricityCostEnhanced";
import { AreaPaintTileEnhanced } from "@/components/viral/AreaPaintTileEnhanced";
import { PasswordStrengthGeneratorEnhanced } from "@/components/viral/PasswordStrengthGeneratorEnhanced";
import { ProfitMarginEnhanced } from "@/components/viral/ProfitMarginEnhanced";
import { AspectRatioEnhanced } from "@/components/viral/AspectRatioEnhanced";
import { RelatedDailyCalculators } from "@/components/viral/RelatedDailyCalculators";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";
import { getExpansionPhase1Bundle } from "@/i18n/expansion/phase1";
import { getExpansionPhase2Bundle } from "@/i18n/expansion/phase2";
import { getExpansionPhase3Bundle } from "@/i18n/expansion/phase3";
import { getExpansionPhase4Bundle } from "@/i18n/expansion/phase4";
import { CreatorEarningsEnhanced } from "@/components/expansion/CreatorEarningsEnhanced";
import { AiTokenLlmCostEnhanced } from "@/components/expansion/AiTokenLlmCostEnhanced";
import { FreelanceRateEnhanced } from "@/components/expansion/FreelanceRateEnhanced";
import { PaymentFeesEnhanced } from "@/components/expansion/PaymentFeesEnhanced";
import { RentVsBuyEnhanced } from "@/components/expansion/RentVsBuyEnhanced";
import { DtiCalculatorEnhanced } from "@/components/expansion/DtiCalculatorEnhanced";
import { CardPayoffEnhanced } from "@/components/expansion/CardPayoffEnhanced";
import { CarTcoEnhanced } from "@/components/expansion/CarTcoEnhanced";
import { getExpansionPhase6Bundle } from "@/i18n/expansion/phase6";
import { CaffeineIntakeHalfLifeEnhanced } from "@/components/expansion/CaffeineIntakeHalfLifeEnhanced";
import { StepsToCaloriesEnhanced } from "@/components/expansion/StepsToCaloriesEnhanced";
import { getExpansionPhase7Bundle } from "@/i18n/expansion/phase7";
import { FileTransferTimeEnhanced } from "@/components/expansion/FileTransferTimeEnhanced";
import { Print3dCostEnhanced } from "@/components/expansion/Print3dCostEnhanced";
import { getExpansionPhase8Bundle } from "@/i18n/expansion/phase8";
import { BtuAcSizingEnhanced } from "@/components/expansion/BtuAcSizingEnhanced";
import { BatteryBankEnhanced } from "@/components/expansion/BatteryBankEnhanced";
import { getExpansionPhase9Bundle } from "@/i18n/expansion/phase9";
import { RoommateSplitEnhanced } from "@/components/expansion/RoommateSplitEnhanced";
import { PetCostEnhanced } from "@/components/expansion/PetCostEnhanced";
import { getExpansionPhase10Bundle } from "@/i18n/expansion/phase10";
import { TripSettlerEnhanced } from "@/components/expansion/TripSettlerEnhanced";
import { CarbonFootprintEnhanced } from "@/components/expansion/CarbonFootprintEnhanced";
import { getModernPhase1Bundle } from "@/i18n/expansion/modern1";
import { BmiScreeningEnhanced } from "@/components/expansion/BmiScreeningEnhanced";
import { VatWorkbenchEnhanced } from "@/components/expansion/VatWorkbenchEnhanced";
import { getModernPhase2Bundle } from "@/i18n/expansion/modern2";
import { LoanEmiEnhanced } from "@/components/expansion/LoanEmiEnhanced";
import { SavingsGoalEnhanced } from "@/components/expansion/SavingsGoalEnhanced";
import { getModernPhase3Bundle } from "@/i18n/expansion/modern3";
import { Retirement401kEnhanced } from "@/components/expansion/Retirement401kEnhanced";
import { InflationEnhanced } from "@/components/expansion/InflationEnhanced";
import { getModernPhase4Bundle } from "@/i18n/expansion/modern4";
import { ProfitLossEnhanced } from "@/components/expansion/ProfitLossEnhanced";
import { UnitConverterEnhanced } from "@/components/expansion/UnitConverterEnhanced";
import { getModernPhase5Bundle } from "@/i18n/expansion/modern5";
import { ScientificCalculatorEnhanced } from "@/components/expansion/ScientificCalculatorEnhanced";
import { StatisticsAnalyzerEnhanced } from "@/components/expansion/StatisticsAnalyzerEnhanced";
import { getModernPhase6Bundle } from "@/i18n/expansion/modern6";
import { ConcreteSlabEnhanced } from "@/components/expansion/ConcreteSlabEnhanced";
import { EvChargingCostEnhanced } from "@/components/expansion/EvChargingCostEnhanced";
import { getModernPhase7Bundle } from "@/i18n/expansion/modern7";
import { EmergencyFundPlannerEnhanced } from "@/components/expansion/EmergencyFundPlannerEnhanced";
import { getModernPhase8Bundle } from "@/i18n/expansion/modern8";
import { NetWorthEnhanced } from "@/components/expansion/NetWorthEnhanced";
import { HighYieldSavingsEnhanced } from "@/components/expansion/HighYieldSavingsEnhanced";
import { getModernPhase9Bundle } from "@/i18n/expansion/modern9";
import RoiCagrEnhanced from "@/components/expansion/RoiCagrEnhanced";
import CurrencyConverterEnhanced from "@/components/expansion/CurrencyConverterEnhanced";
import { getModernPhase10Bundle } from "@/i18n/expansion/modern10";
import { SolarPvEnhanced } from "@/components/expansion/SolarPvEnhanced";
import { TravelBudgetEnhanced } from "@/components/expansion/TravelBudgetEnhanced";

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

  const viral = getViralBundle(locale);
  const viralP2 = getViralPhase2Bundle(locale);
  const viralP3 = getViralPhase3Bundle(locale);
  const viralP4 = getViralPhase4Bundle(locale);
  const viralP5 = getViralPhase5Bundle(locale);
  const viralP6 = getViralPhase6Bundle(locale);
  const viralP7 = getViralPhase7Bundle(locale);
  const viralP8 = getViralPhase8Bundle(locale);
  const viralP9 = getViralPhase9Bundle(locale);
  const viralP10 = getViralPhase10Bundle(locale);
  const title =
    calc.slug === "age-date-diff"
      ? viral.age.seoTitle
      : calc.slug === "discount-price-calculator" || calc.slug === "percentage-ratio"
        ? viral.percent.seoTitle
        : calc.slug === "bill-splitter"
          ? viralP2.tip.seoTitle
          : calc.slug === "salary-hourly-converter"
            ? viralP2.salary.seoTitle
            : calc.slug === "sleep-cycle-calculator"
              ? viralP3.sleep.seoTitle
              : calc.slug === "daily-water-intake"
                ? viralP3.water.seoTitle
                : calc.slug === "pregnancy-due-date"
                  ? viralP4.pregnancy.seoTitle
                  : calc.slug === "ovulation-fertile-window"
                    ? viralP4.ovulation.seoTitle
                    : calc.slug === "business-days"
                      ? viralP5.datediff.seoTitle
                      : calc.slug === "countdown-to-event"
                        ? viralP5.countdown.seoTitle
                        : calc.slug === "gpa-calculator"
                          ? viralP6.gpa.seoTitle
                          : calc.slug === "reading-speed-time"
                            ? viralP6.reading.seoTitle
                            : calc.slug === "timezone-converter"
                              ? viralP7.timezone.seoTitle
                              : calc.slug === "fuel-efficiency"
                                ? viralP7.fuel.seoTitle
                                : calc.slug === "electricity-cost"
                                  ? viralP8.electricity.seoTitle
                                  : calc.slug === "paint-coverage" || calc.slug === "tile-flooring"
                                    ? viralP8.area.seoTitle
                                    : calc.slug === "password-entropy"
                                      ? viralP9.password.seoTitle
                                      : calc.slug === "margin-breakeven"
                                        ? viralP10.profit.seoTitle
                                        : calc.slug === "aspect-ratio"
                                          ? viralP10.aspect.seoTitle
                                          : calc.slug === "creator-earnings-calculator"
                                            ? getExpansionPhase1Bundle(locale).creatorEarnings.seoTitle
                                            : calc.slug === "ai-token-cost"
                                              ? getExpansionPhase1Bundle(locale).aiTokenCost.seoTitle
                                              : calc.slug === "freelance-rate"
                                                ? getExpansionPhase2Bundle(locale).freelanceRate.seoTitle
                                                : calc.slug === "payment-processing-fee"
                                                  ? getExpansionPhase2Bundle(locale).paymentFees.seoTitle
                                                  : calc.slug === "rent-vs-buy"
                                                    ? getExpansionPhase3Bundle(locale).rentVsBuy.seoTitle
                                                  : calc.slug === "debt-to-income"
                                                    ? getExpansionPhase3Bundle(locale).dti.seoTitle
                                                    : calc.slug === "credit-card-payoff"
                                                      ? getExpansionPhase4Bundle(locale).cardPayoff.seoTitle
                                                      : calc.slug === "car-ownership-cost"
                                                        ? getExpansionPhase4Bundle(locale).carOwnership.seoTitle
                                                        : calc.slug === "caffeine-intake-half-life-calculator"
                                                          ? getExpansionPhase6Bundle(locale).caffeineIntake.seoTitle
                                                          : calc.slug === "steps-to-calories-distance-calculator"
                                                            ? getExpansionPhase6Bundle(locale).stepsCalories.seoTitle
                                                            : calc.slug === "file-download-upload-time-calculator"
                                                              ? getExpansionPhase7Bundle(locale).fileTransfer.seoTitle
                                                              : calc.slug === "3d-printing-filament-electricity-cost-calculator"
                                                                ? getExpansionPhase7Bundle(locale).print3d.seoTitle
                                                                : calc.slug === "btu-room-air-conditioner-sizing-calculator"
                                                                  ? getExpansionPhase8Bundle(locale).btuAc.seoTitle
                                                                  : calc.slug === "battery-bank-capacity-backup-runtime-calculator"
                                                                    ? getExpansionPhase8Bundle(locale).batteryBank.seoTitle
                                                                    : calc.slug === "roommate-rent-utility-split-calculator"
                                                                      ? getExpansionPhase9Bundle(locale).roommateSplit.seoTitle
                                                                      : calc.slug === "pet-ownership-monthly-lifetime-cost-calculator"
                                                                        ? getExpansionPhase9Bundle(locale).petCost.seoTitle
                                                                        : calc.slug === "group-trip-expense-debt-settler-calculator"
                                                                          ? getExpansionPhase10Bundle(locale).tripSettler.seoTitle
                                                                          : calc.slug === "personal-carbon-footprint-offset-calculator"
                                                                            ? getExpansionPhase10Bundle(locale).carbonFootprint.seoTitle
                                                                            : calc.slug === "bmi-body-fat"
                                                                              ? getModernPhase1Bundle(locale).bmi.seoTitle
                                                                              : calc.slug === "global-vat-gst"
                                                                                ? getModernPhase1Bundle(locale).vat.seoTitle
                                                                                : calc.slug === "personal-loan-apr"
                                                                                  ? getModernPhase2Bundle(locale).loan.seoTitle
                                                                                  : calc.slug === "savings-goal-calculator"
                                                                                    ? getModernPhase2Bundle(locale).savings.seoTitle
                                                                                    : calc.slug === "retirement-fire"
                                                                                      ? getModernPhase3Bundle(locale).retirement.seoTitle
                                                                                      : calc.slug === "purchasing-power-inflation"
                                                                                        ? getModernPhase3Bundle(locale).inflation.seoTitle
                                                                                        : calc.slug === "marketplace-seller-profit"
                                                                                          ? getModernPhase4Bundle(locale).profitLoss.seoTitle
                                                                                          : calc.slug === "unit-converter"
                                                                                            ? getModernPhase4Bundle(locale).unitConverter.seoTitle
                                                                                            : calc.slug === "scientific-functions"
                                                                                              ? getModernPhase5Bundle(locale).scientific.seoTitle
                                                                                              : calc.slug === "statistics-normal"
                                                                                                ? getModernPhase5Bundle(locale).statistics.seoTitle
                                                                                                : calc.slug === "concrete-slab"
                                                                                                  ? getModernPhase6Bundle(locale).concreteSlab.seoTitle
                                                                                                  : calc.slug === "ev-charging-cost-time"
                                                                                                    ? getModernPhase6Bundle(locale).evCharging.seoTitle
                                                                                                    : calc.slug === "emergency-fund"
                                                                                                      ? getModernPhase7Bundle(locale).emergencyFund.seoTitle
                                                                                                      : calc.slug === "net-worth-calculator"
                                                                                                        ? getModernPhase8Bundle(locale).netWorth.seoTitle
                                                                                                        : calc.slug === "high-yield-savings-calculator"
                                                                                                          ? getModernPhase8Bundle(locale).highYieldSavings.seoTitle
                                                                                                          : calc.slug === "roi-cagr"
                                                                                                            ? getModernPhase9Bundle(locale).roiCagr.seoTitle
                                                                                                            : calc.slug === "currency-converter"
                                                                                                              ? getModernPhase9Bundle(locale).currencyConverter.seoTitle
                                                                                                              : calc.slug === "solar-pv-sizing"
                                                                                                                ? getModernPhase10Bundle(locale).solarPv.seoTitle
                                                                                                                : calc.slug === "travel-budget"
                                                                                                                  ? getModernPhase10Bundle(locale).travelBudget.seoTitle
                                                                                                                  : getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr);
  const description =
    calc.slug === "age-date-diff"
      ? viral.age.seoDescription
      : calc.slug === "discount-price-calculator" || calc.slug === "percentage-ratio"
        ? viral.percent.seoDescription
        : calc.slug === "bill-splitter"
          ? viralP2.tip.seoDescription
          : calc.slug === "salary-hourly-converter"
            ? viralP2.salary.seoDescription
            : calc.slug === "sleep-cycle-calculator"
              ? viralP3.sleep.seoDescription
              : calc.slug === "daily-water-intake"
                ? viralP3.water.seoDescription
                : calc.slug === "pregnancy-due-date"
                  ? viralP4.pregnancy.seoDescription
                  : calc.slug === "ovulation-fertile-window"
                    ? viralP4.ovulation.seoDescription
                    : calc.slug === "business-days"
                      ? viralP5.datediff.seoDescription
                      : calc.slug === "countdown-to-event"
                        ? viralP5.countdown.seoDescription
                        : calc.slug === "gpa-calculator"
                          ? viralP6.gpa.seoDescription
                          : calc.slug === "reading-speed-time"
                            ? viralP6.reading.seoDescription
                            : calc.slug === "timezone-converter"
                              ? viralP7.timezone.seoDescription
                              : calc.slug === "fuel-efficiency"
                                ? viralP7.fuel.seoDescription
                                : calc.slug === "electricity-cost"
                                  ? viralP8.electricity.seoDescription
                                  : calc.slug === "paint-coverage" || calc.slug === "tile-flooring"
                                    ? viralP8.area.seoDescription
                                    : calc.slug === "password-entropy"
                                      ? viralP9.password.seoDescription
                                      : calc.slug === "margin-breakeven"
                                        ? viralP10.profit.seoDescription
                                        : calc.slug === "aspect-ratio"
                                          ? viralP10.aspect.seoDescription
                                          : calc.slug === "creator-earnings-calculator"
                                            ? getExpansionPhase1Bundle(locale).creatorEarnings.seoDescription
                                            : calc.slug === "ai-token-cost"
                                              ? getExpansionPhase1Bundle(locale).aiTokenCost.seoDescription
                                              : calc.slug === "freelance-rate"
                                                ? getExpansionPhase2Bundle(locale).freelanceRate.seoDescription
                                                : calc.slug === "payment-processing-fee"
                                                  ? getExpansionPhase2Bundle(locale).paymentFees.seoDescription
                                                  : calc.slug === "rent-vs-buy"
                                                    ? getExpansionPhase3Bundle(locale).rentVsBuy.seoDescription
                                                    : calc.slug === "debt-to-income"
                                                      ? getExpansionPhase3Bundle(locale).dti.seoDescription
                                                      : calc.slug === "credit-card-payoff"
                                                        ? getExpansionPhase4Bundle(locale).cardPayoff.seoDescription
                                                        : calc.slug === "car-ownership-cost"
                                                          ? getExpansionPhase4Bundle(locale).carOwnership.seoDescription
                                                          : calc.slug === "caffeine-intake-half-life-calculator"
                                                            ? getExpansionPhase6Bundle(locale).caffeineIntake.seoDescription
                                                            : calc.slug === "steps-to-calories-distance-calculator"
                                                              ? getExpansionPhase6Bundle(locale).stepsCalories.seoDescription
                                                              : calc.slug === "file-download-upload-time-calculator"
                                                                ? getExpansionPhase7Bundle(locale).fileTransfer.seoDescription
                                                                : calc.slug === "3d-printing-filament-electricity-cost-calculator"
                                                                  ? getExpansionPhase7Bundle(locale).print3d.seoDescription
                                                                  : calc.slug === "btu-room-air-conditioner-sizing-calculator"
                                                                    ? getExpansionPhase8Bundle(locale).btuAc.seoDescription
                                                                    : calc.slug === "battery-bank-capacity-backup-runtime-calculator"
                                                                      ? getExpansionPhase8Bundle(locale).batteryBank.seoDescription
                                                                      : calc.slug === "roommate-rent-utility-split-calculator"
                                                                        ? getExpansionPhase9Bundle(locale).roommateSplit.seoDescription
                                                                        : calc.slug === "pet-ownership-monthly-lifetime-cost-calculator"
                                                                          ? getExpansionPhase9Bundle(locale).petCost.seoDescription
                                                                          : calc.slug === "group-trip-expense-debt-settler-calculator"
                                                                            ? getExpansionPhase10Bundle(locale).tripSettler.seoDescription
                                                                            : calc.slug === "personal-carbon-footprint-offset-calculator"
                                                                              ? getExpansionPhase10Bundle(locale).carbonFootprint.seoDescription
                                                                              : calc.slug === "bmi-body-fat"
                                                                                ? getModernPhase1Bundle(locale).bmi.seoDescription
                                                                                : calc.slug === "global-vat-gst"
                                                                                  ? getModernPhase1Bundle(locale).vat.seoDescription
                                                                                  : calc.slug === "personal-loan-apr"
                                                                                    ? getModernPhase2Bundle(locale).loan.seoDescription
                                                                                    : calc.slug === "savings-goal-calculator"
                                                                                      ? getModernPhase2Bundle(locale).savings.seoDescription
                                                                                      : calc.slug === "retirement-fire"
                                                                                        ? getModernPhase3Bundle(locale).retirement.seoDescription
                                                                                        : calc.slug === "purchasing-power-inflation"
                                                                                          ? getModernPhase3Bundle(locale).inflation.seoDescription
                                                                                          : calc.slug === "marketplace-seller-profit"
                                                                                            ? getModernPhase4Bundle(locale).profitLoss.seoDescription
                                                                                            : calc.slug === "unit-converter"
                                                                                              ? getModernPhase4Bundle(locale).unitConverter.seoDescription
                                                                                              : calc.slug === "scientific-functions"
                                                                                                ? getModernPhase5Bundle(locale).scientific.seoDescription
                                                                                                : calc.slug === "statistics-normal"
                                                                                                  ? getModernPhase5Bundle(locale).statistics.seoDescription
                                                                                                  : calc.slug === "concrete-slab"
                                                                                                    ? getModernPhase6Bundle(locale).concreteSlab.seoDescription
                                                                                                    : calc.slug === "ev-charging-cost-time"
                                                                                                      ? getModernPhase6Bundle(locale).evCharging.seoDescription
                                                                                                      : calc.slug === "emergency-fund"
                                                                                                        ? getModernPhase7Bundle(locale).emergencyFund.seoDescription
                                                                                                        : calc.slug === "net-worth-calculator"
                                                                                                          ? getModernPhase8Bundle(locale).netWorth.seoDescription
                                                                                                          : calc.slug === "high-yield-savings-calculator"
                                                                                                            ? getModernPhase8Bundle(locale).highYieldSavings.seoDescription
                                                                                                            : calc.slug === "roi-cagr"
                                                                                                              ? getModernPhase9Bundle(locale).roiCagr.seoDescription
                                                                                                              : calc.slug === "currency-converter"
                                                                                                                ? getModernPhase9Bundle(locale).currencyConverter.seoDescription
                                                                                                                : calc.slug === "solar-pv-sizing"
                                                                                                                  ? getModernPhase10Bundle(locale).solarPv.seoDescription
                                                                                                                  : calc.slug === "travel-budget"
                                                                                                                    ? getModernPhase10Bundle(locale).travelBudget.seoDescription
                                                                                                                    : getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr);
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

  const viralBundle = getViralBundle(locale);
  const viralPhase2 = getViralPhase2Bundle(locale);
  const viralPhase3 = getViralPhase3Bundle(locale);
  const viralPhase4 = getViralPhase4Bundle(locale);
  const viralPhase5 = getViralPhase5Bundle(locale);
  const viralPhase6 = getViralPhase6Bundle(locale);
  const viralPhase7 = getViralPhase7Bundle(locale);
  const viralPhase8 = getViralPhase8Bundle(locale);
  const viralPhase9 = getViralPhase9Bundle(locale);
  const viralPhase10 = getViralPhase10Bundle(locale);
  const isViralAge = calc.slug === "age-date-diff";
  const isViralPercent =
    calc.slug === "discount-price-calculator" || calc.slug === "percentage-ratio";
  const isViralTip = calc.slug === "bill-splitter";
  const isViralSalary = calc.slug === "salary-hourly-converter";
  const isViralSleep = calc.slug === "sleep-cycle-calculator";
  const isViralWater = calc.slug === "daily-water-intake";
  const isViralPregnancy = calc.slug === "pregnancy-due-date";
  const isViralOvulation = calc.slug === "ovulation-fertile-window";
  const isViralDateDiff = calc.slug === "business-days";
  const isViralCountdown = calc.slug === "countdown-to-event";
  const isViralGpa = calc.slug === "gpa-calculator";
  const isViralReading = calc.slug === "reading-speed-time";
  const isViralTimezone = calc.slug === "timezone-converter";
  const isViralFuel = calc.slug === "fuel-efficiency";
  const isViralElectricity = calc.slug === "electricity-cost";
  const isViralArea = calc.slug === "paint-coverage";
  const isViralTile = calc.slug === "tile-flooring";
  const isViralPassword = calc.slug === "password-entropy";
  const isViralProfit = calc.slug === "margin-breakeven";
  const isViralAspect = calc.slug === "aspect-ratio";
  const exp1 = getExpansionPhase1Bundle(locale);
  const exp2 = getExpansionPhase2Bundle(locale);
  const exp3 = getExpansionPhase3Bundle(locale);
  const exp4 = getExpansionPhase4Bundle(locale);
  const exp6 = getExpansionPhase6Bundle(locale);
  const exp7 = getExpansionPhase7Bundle(locale);
  const exp8 = getExpansionPhase8Bundle(locale);
  const exp9 = getExpansionPhase9Bundle(locale);
  const exp10 = getExpansionPhase10Bundle(locale);
  const expM1 = getModernPhase1Bundle(locale);
  const expM2 = getModernPhase2Bundle(locale);
  const expM3 = getModernPhase3Bundle(locale);
  const expM4 = getModernPhase4Bundle(locale);
  const expM5 = getModernPhase5Bundle(locale);
  const expM6 = getModernPhase6Bundle(locale);
  const expM7 = getModernPhase7Bundle(locale);
  const expM8 = getModernPhase8Bundle(locale);
  const expM9 = getModernPhase9Bundle(locale);
  const expM10 = getModernPhase10Bundle(locale);
  const isCreatorEarnings = calc.slug === "creator-earnings-calculator";
  const isAiTokenCost = calc.slug === "ai-token-cost";
  const isFreelanceRate = calc.slug === "freelance-rate";
  const isPaymentFees = calc.slug === "payment-processing-fee";
  const isRentVsBuy = calc.slug === "rent-vs-buy";
  const isDti = calc.slug === "debt-to-income";
  const isCardPayoff = calc.slug === "credit-card-payoff";
  const isCarOwnership = calc.slug === "car-ownership-cost";
  const isCaffeineIntake = calc.slug === "caffeine-intake-half-life-calculator";
  const isStepsCalories = calc.slug === "steps-to-calories-distance-calculator";
  const isFileTransfer = calc.slug === "file-download-upload-time-calculator";
  const isPrint3d = calc.slug === "3d-printing-filament-electricity-cost-calculator";
  const isBtuAc = calc.slug === "btu-room-air-conditioner-sizing-calculator";
  const isBatteryBank = calc.slug === "battery-bank-capacity-backup-runtime-calculator";
  const isRoommateSplit = calc.slug === "roommate-rent-utility-split-calculator";
  const isPetCost = calc.slug === "pet-ownership-monthly-lifetime-cost-calculator";
  const isTripSettler = calc.slug === "group-trip-expense-debt-settler-calculator";
  const isCarbonFootprint = calc.slug === "personal-carbon-footprint-offset-calculator";
  const isBmiUpgraded = calc.slug === "bmi-body-fat";
  const isVatUpgraded = calc.slug === "global-vat-gst";
  const isLoanUpgraded = calc.slug === "personal-loan-apr";
  const isSavingsUpgraded = calc.slug === "savings-goal-calculator";
  const isRetirementUpgraded = calc.slug === "retirement-fire";
  const isInflationUpgraded = calc.slug === "purchasing-power-inflation";
  const isProfitLossUpgraded = calc.slug === "marketplace-seller-profit";
  const isUnitConverterUpgraded = calc.slug === "unit-converter";
  const isScientificUpgraded = calc.slug === "scientific-functions";
  const isStatisticsUpgraded = calc.slug === "statistics-normal";
  const isConcreteSlabUpgraded = calc.slug === "concrete-slab";
  const isEvChargingUpgraded = calc.slug === "ev-charging-cost-time";
  const isEmergencyFundUpgraded = calc.slug === "emergency-fund";
  const isNetWorthUpgraded = calc.slug === "net-worth-calculator";
  const isHighYieldSavingsUpgraded = calc.slug === "high-yield-savings-calculator";
  const isRoiCagrUpgraded = calc.slug === "roi-cagr";
  const isCurrencyConverterUpgraded = calc.slug === "currency-converter";
  const isSolarPvUpgraded = calc.slug === "solar-pv-sizing";
  const isTravelBudgetUpgraded = calc.slug === "travel-budget";
  const isExpansionEnhanced =
    isCreatorEarnings ||
    isAiTokenCost ||
    isFreelanceRate ||
    isPaymentFees ||
    isRentVsBuy ||
    isDti ||
    isCardPayoff ||
    isCarOwnership ||
    isCaffeineIntake ||
    isStepsCalories ||
    isFileTransfer ||
    isPrint3d ||
    isBtuAc ||
    isBatteryBank ||
    isRoommateSplit ||
    isPetCost ||
    isTripSettler ||
    isCarbonFootprint ||
    isBmiUpgraded ||
    isVatUpgraded ||
    isLoanUpgraded ||
    isSavingsUpgraded ||
    isRetirementUpgraded ||
    isInflationUpgraded ||
    isProfitLossUpgraded ||
    isUnitConverterUpgraded ||
    isScientificUpgraded ||
    isStatisticsUpgraded ||
    isConcreteSlabUpgraded ||
    isEvChargingUpgraded ||
    isEmergencyFundUpgraded ||
    isNetWorthUpgraded ||
    isHighYieldSavingsUpgraded ||
    isRoiCagrUpgraded ||
    isCurrencyConverterUpgraded ||
    isSolarPvUpgraded ||
    isTravelBudgetUpgraded;
  const isViralP23 =
    isViralTip ||
    isViralSalary ||
    isViralSleep ||
    isViralWater ||
    isViralPregnancy ||
    isViralOvulation ||
    isViralDateDiff ||
    isViralCountdown ||
    isViralGpa ||
    isViralReading ||
    isViralTimezone ||
    isViralFuel ||
    isViralElectricity ||
    isViralArea ||
    isViralTile ||
    isViralPassword ||
    isViralProfit ||
    isViralAspect;
  const effectiveFaqs = isViralAge
    ? viralBundle.age.faqs
    : isViralPercent
      ? viralBundle.percent.faqs
      : isViralTip
        ? viralPhase2.tip.faqs
        : isViralSalary
          ? viralPhase2.salary.faqs
          : isViralSleep
            ? viralPhase3.sleep.faqs
            : isViralWater
              ? viralPhase3.water.faqs
              : isViralPregnancy
                ? viralPhase4.pregnancy.faqs
                : isViralOvulation
                  ? viralPhase4.ovulation.faqs
                  : isViralDateDiff
                    ? viralPhase5.datediff.faqs
                    : isViralCountdown
                      ? viralPhase5.countdown.faqs
                      : isViralGpa
                        ? viralPhase6.gpa.faqs
                        : isViralReading
                          ? viralPhase6.reading.faqs
                          : isViralTimezone
                            ? viralPhase7.timezone.faqs
                            : isViralFuel
                              ? viralPhase7.fuel.faqs
                              : isViralElectricity
                                ? viralPhase8.electricity.faqs
                                : isViralArea || isViralTile
                                  ? viralPhase8.area.faqs
                                  : isViralPassword
                                    ? viralPhase9.password.faqs
                                    : isViralProfit
                                      ? viralPhase10.profit.faqs
                                      : isViralAspect
                                        ? viralPhase10.aspect.faqs
                                        : isCreatorEarnings
                                          ? exp1.creatorEarnings.faqs
                                          : isAiTokenCost
                                            ? exp1.aiTokenCost.faqs
                                            : isFreelanceRate
                                              ? exp2.freelanceRate.faqs
                                              : isPaymentFees
                                                ? exp2.paymentFees.faqs
                                                : isRentVsBuy
                                                  ? exp3.rentVsBuy.faqs
                                                  : isDti
                                                    ? exp3.dti.faqs
                                                    : isCardPayoff
                                                      ? exp4.cardPayoff.faqs
                                                      : isCarOwnership
                                                        ? exp4.carOwnership.faqs
                                                        : isCaffeineIntake
                                                          ? exp6.caffeineIntake.faqs
                                                          : isStepsCalories
                                                            ? exp6.stepsCalories.faqs
                                                            : isFileTransfer
                                                              ? exp7.fileTransfer.faqs
                                                              : isPrint3d
                                                                ? exp7.print3d.faqs
                                                                : isBtuAc
                                                                  ? exp8.btuAc.faqs
                                                                  : isBatteryBank
                                                                    ? exp8.batteryBank.faqs
                                                                    : isRoommateSplit
                                                                      ? exp9.roommateSplit.faqs
                                                                      : isPetCost
                                                                        ? exp9.petCost.faqs
                                                                        : isTripSettler
                                                                          ? exp10.tripSettler.faqs
                                                                          : isCarbonFootprint
                                                                            ? exp10.carbonFootprint.faqs
                                                                            : isBmiUpgraded
                                                                              ? expM1.bmi.faqs
                                                                              : isVatUpgraded
                                                                                ? expM1.vat.faqs
                                                                                : isLoanUpgraded
                                                                                  ? expM2.loan.faqs
                                                                                  : isSavingsUpgraded
                                                                                    ? expM2.savings.faqs
                                                                                    : isRetirementUpgraded
                                                                                      ? expM3.retirement.faqs
                                                                                      : isInflationUpgraded
                                                                                        ? expM3.inflation.faqs
                                                                                        : isProfitLossUpgraded
                                                                                          ? expM4.profitLoss.faqs
                                                                                          : isUnitConverterUpgraded
                                                                                            ? expM4.unitConverter.faqs
                                                                                            : isScientificUpgraded
                                                                                              ? expM5.scientific.faqs
                                                                                              : isStatisticsUpgraded
                                                                                                ? expM5.statistics.faqs
                                                                                                : isConcreteSlabUpgraded
                                                                                                  ? expM6.concreteSlab.faqs
                                                                                                  : isEvChargingUpgraded
                                                                                                    ? expM6.evCharging.faqs
                                                                                                    : isEmergencyFundUpgraded
                                                                                                      ? expM7.emergencyFund.faqs
                                                                                                      : isNetWorthUpgraded
                                                                                                        ? expM8.netWorth.faqs
                                                                                                        : isHighYieldSavingsUpgraded
                                                                                                          ? expM8.highYieldSavings.faqs
                                                                                                          : isRoiCagrUpgraded
                                                                                                            ? expM9.roiCagr.faqs
                                                                                                            : isCurrencyConverterUpgraded
                                                                                                              ? expM9.currencyConverter.faqs
                                                                                                              : isSolarPvUpgraded
                                                                                                                ? expM10.solarPv.faqs
                                                                                                                : isTravelBudgetUpgraded
                                                                                                                  ? expM10.travelBudget.faqs
                                                                                                                  : guide.faqs;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": isRoommateSplit || isPetCost || isTripSettler || isCarbonFootprint || isBmiUpgraded || isVatUpgraded || isLoanUpgraded || isSavingsUpgraded || isRetirementUpgraded || isInflationUpgraded || isProfitLossUpgraded || isUnitConverterUpgraded || isScientificUpgraded || isStatisticsUpgraded || isConcreteSlabUpgraded || isEvChargingUpgraded || isEmergencyFundUpgraded || isNetWorthUpgraded || isHighYieldSavingsUpgraded || isRoiCagrUpgraded || isCurrencyConverterUpgraded || isSolarPvUpgraded || isTravelBudgetUpgraded ? "WebApplication" : "SoftwareApplication",
        name: isViralAge
          ? viralBundle.age.title
          : isViralPercent
            ? viralBundle.percent.title
            : isViralTip
              ? viralPhase2.tip.title
              : isViralSalary
                ? viralPhase2.salary.title
                : isViralSleep
                  ? viralPhase3.sleep.title
                  : isViralWater
                    ? viralPhase3.water.title
                    : isViralPregnancy
                      ? viralPhase4.pregnancy.title
                      : isViralOvulation
                        ? viralPhase4.ovulation.title
                        : isViralDateDiff
                          ? viralPhase5.datediff.title
                          : isViralCountdown
                            ? viralPhase5.countdown.title
                            : isViralGpa
                              ? viralPhase6.gpa.title
                              : isViralReading
                                ? viralPhase6.reading.title
                                : isViralTimezone
                                  ? viralPhase7.timezone.title
                                  : isViralFuel
                                    ? viralPhase7.fuel.title
                                    : isViralElectricity
                                      ? viralPhase8.electricity.title
                                      : isViralArea || isViralTile
                                        ? viralPhase8.area.title
                                        : isViralPassword
                                          ? viralPhase9.password.title
                                          : isViralProfit
                                            ? viralPhase10.profit.title
                                            : isViralAspect
                                              ? viralPhase10.aspect.title
                                              : isCreatorEarnings
                                                ? exp1.creatorEarnings.heading
                                                : isAiTokenCost
                                                  ? exp1.aiTokenCost.heading
                                                  : isFreelanceRate
                                                    ? exp2.freelanceRate.heading
                                                    : isPaymentFees
                                                      ? exp2.paymentFees.heading
                                                      : isRentVsBuy
                                                        ? exp3.rentVsBuy.heading
                                                        : isDti
                                                          ? exp3.dti.heading
                                                          : isCardPayoff
                                                            ? exp4.cardPayoff.heading
                                                            : isCarOwnership
                                                              ? exp4.carOwnership.heading
                                                              : isCaffeineIntake
                                                                ? exp6.caffeineIntake.heading
                                                                : isStepsCalories
                                                                  ? exp6.stepsCalories.heading
                                                                  : isFileTransfer
                                                                    ? exp7.fileTransfer.heading
                                                                    : isPrint3d
                                                                      ? exp7.print3d.heading
                                                                      : isBtuAc
                                                                        ? exp8.btuAc.heading
                                                                        : isBatteryBank
                                                                          ? exp8.batteryBank.heading
                                                                          : isRoommateSplit
                                                                            ? exp9.roommateSplit.heading
                                                                            : isPetCost
                                                                              ? exp9.petCost.heading
                                                                              : isTripSettler
                                                                                ? exp10.tripSettler.heading
                                                                                : isCarbonFootprint
                                                                                  ? exp10.carbonFootprint.heading
                                                                                  : isBmiUpgraded
                                                                                    ? expM1.bmi.heading
                                                                                    : isVatUpgraded
                                                                                      ? expM1.vat.heading
                                                                                      : isLoanUpgraded
                                                                                        ? expM2.loan.heading
                                                                                        : isSavingsUpgraded
                                                                                          ? expM2.savings.heading
                                                                                          : isRetirementUpgraded
                                                                                            ? expM3.retirement.heading
                                                                                            : isInflationUpgraded
                                                                                              ? expM3.inflation.heading
                                                                                              : isProfitLossUpgraded
                                                                                                ? expM4.profitLoss.heading
                                                                                                : isUnitConverterUpgraded
                                                                                                  ? expM4.unitConverter.heading
                                                                                                  : isScientificUpgraded
                                                                                                    ? expM5.scientific.heading
                                                                                                    : isStatisticsUpgraded
                                                                                                      ? expM5.statistics.heading
                                                                                                      : isConcreteSlabUpgraded
                                                                                                        ? expM6.concreteSlab.heading
                                                                                                        : isEvChargingUpgraded
                                                                                                          ? expM6.evCharging.heading
                                                                                                          : isEmergencyFundUpgraded
                                                                                                            ? expM7.emergencyFund.heading
                                                                                                            : isNetWorthUpgraded
                                                                                                              ? expM8.netWorth.heading
                                                                                                              : isHighYieldSavingsUpgraded
                                                                                                                ? expM8.highYieldSavings.heading
                                                                                                                : isRoiCagrUpgraded
                                                                                                                  ? expM9.roiCagr.heading
                                                                                                                  : isCurrencyConverterUpgraded
                                                                                                                    ? expM9.currencyConverter.heading
                                                                                                                    : isSolarPvUpgraded
                                                                                                                      ? expM10.solarPv.heading
                                                                                                                      : isTravelBudgetUpgraded
                                                                                                                        ? expM10.travelBudget.heading
                                                                                                                        : localizedTitle,
        url: pageUrl,
        ...(isProfitLossUpgraded || isUnitConverterUpgraded || isScientificUpgraded || isStatisticsUpgraded || isConcreteSlabUpgraded || isEvChargingUpgraded || isEmergencyFundUpgraded || isNetWorthUpgraded || isHighYieldSavingsUpgraded || isRoiCagrUpgraded || isCurrencyConverterUpgraded || isSolarPvUpgraded || isTravelBudgetUpgraded ? { dateModified: "2027-01-01" } : isBmiUpgraded || isVatUpgraded || isLoanUpgraded || isSavingsUpgraded || isRetirementUpgraded || isInflationUpgraded ? { dateModified: "2026-12-31" } : {}),
        applicationCategory:
          isCreatorEarnings || isPaymentFees || isProfitLossUpgraded
            ? "BusinessApplication"
            : isFreelanceRate || isRentVsBuy || isDti || isCardPayoff || isVatUpgraded || isLoanUpgraded || isSavingsUpgraded || isRetirementUpgraded || isInflationUpgraded || isEmergencyFundUpgraded || isNetWorthUpgraded || isHighYieldSavingsUpgraded || isRoiCagrUpgraded || isCurrencyConverterUpgraded
              ? "FinanceApplication"
              : isBmiUpgraded
                ? "HealthApplication"
                : isTravelBudgetUpgraded
                  ? "TravelApplication"
                  : isCarOwnership || isFileTransfer || isPrint3d || isBtuAc || isBatteryBank || isRoommateSplit || isPetCost || isTripSettler || isCarbonFootprint || isUnitConverterUpgraded || isConcreteSlabUpgraded || isEvChargingUpgraded || isSolarPvUpgraded
                    ? "UtilitiesApplication"
                  : isAiTokenCost
                    ? "DeveloperApplication"
              : isViralPassword
                ? "SecurityApplication"
                : isViralProfit
                  ? "BusinessApplication"
                  : isViralAspect
                    ? "MultimediaApplication"
                    : isViralSalary || isViralTip
                      ? "FinanceApplication"
                      : isViralSleep || isViralWater || isViralPregnancy || isViralOvulation
                        ? "HealthApplication"
                        : isViralGpa
                      ? "EducationalApplication"
                      : isViralDateDiff ||
                          isViralCountdown ||
                          isViralReading ||
                          isViralTimezone ||
                          isViralFuel ||
                          isViralElectricity ||
                          isViralArea ||
                          isViralTile
                        ? "UtilitiesApplication"
                        : schemaCategory,
        applicationSubCategory: dict.categories[calc.category],
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript",
        softwareVersion: "3.0",
        isAccessibleForFree: true,
        inLanguage: locale,
        description: isViralAge
          ? viralBundle.age.seoDescription
          : isViralPercent
            ? viralBundle.percent.seoDescription
            : isViralTip
              ? viralPhase2.tip.seoDescription
              : isViralSalary
                ? viralPhase2.salary.seoDescription
                : isViralSleep
                  ? viralPhase3.sleep.seoDescription
                  : isViralWater
                    ? viralPhase3.water.seoDescription
                    : isViralPregnancy
                      ? viralPhase4.pregnancy.seoDescription
                      : isViralOvulation
                        ? viralPhase4.ovulation.seoDescription
                        : isViralDateDiff
                          ? viralPhase5.datediff.seoDescription
                          : isViralCountdown
                            ? viralPhase5.countdown.seoDescription
                            : isViralGpa
                              ? viralPhase6.gpa.seoDescription
                              : isViralReading
                                ? viralPhase6.reading.seoDescription
                                : isViralTimezone
                                  ? viralPhase7.timezone.seoDescription
                                  : isViralFuel
                                    ? viralPhase7.fuel.seoDescription
                                    : isViralElectricity
                                      ? viralPhase8.electricity.seoDescription
                                      : isViralArea || isViralTile
                                        ? viralPhase8.area.seoDescription
                                        : isViralPassword
                                          ? viralPhase9.password.seoDescription
                                          : isViralProfit
                                            ? viralPhase10.profit.seoDescription
                                            : isViralAspect
                                              ? viralPhase10.aspect.seoDescription
                                              : isCreatorEarnings
                                                ? exp1.creatorEarnings.seoDescription
                                                : isAiTokenCost
                                                  ? exp1.aiTokenCost.seoDescription
                                                  : isFreelanceRate
                                                    ? exp2.freelanceRate.seoDescription
                                                    : isPaymentFees
                                                      ? exp2.paymentFees.seoDescription
                                                      : isRentVsBuy
                                                        ? exp3.rentVsBuy.seoDescription
                                                        : isDti
                                                          ? exp3.dti.seoDescription
                                                          : isCardPayoff
                                                            ? exp4.cardPayoff.seoDescription
                                                            : isCarOwnership
                                                              ? exp4.carOwnership.seoDescription
                                                              : isCaffeineIntake
                                                                ? exp6.caffeineIntake.seoDescription
                                                                : isStepsCalories
                                                                  ? exp6.stepsCalories.seoDescription
                                                                  : isFileTransfer
                                                                    ? exp7.fileTransfer.seoDescription
                                                                    : isPrint3d
                                                                      ? exp7.print3d.seoDescription
                                                                      : isBtuAc
                                                                        ? exp8.btuAc.seoDescription
                                                                        : isBatteryBank
                                                                          ? exp8.batteryBank.seoDescription
                                                                          : isRoommateSplit
                                                                            ? exp9.roommateSplit.seoDescription
                                                                            : isPetCost
                                                                              ? exp9.petCost.seoDescription
                                                                              : isTripSettler
                                                                                ? exp10.tripSettler.seoDescription
                                                                                : isCarbonFootprint
                                                                                  ? exp10.carbonFootprint.seoDescription
                                                                                  : isBmiUpgraded
                                                                                    ? expM1.bmi.seoDescription
                                                                                    : isVatUpgraded
                                                                                      ? expM1.vat.seoDescription
                                                                                      : isLoanUpgraded
                                                                                        ? expM2.loan.seoDescription
                                                                                        : isSavingsUpgraded
                                                                                          ? expM2.savings.seoDescription
                                                                                          : isRetirementUpgraded
                                                                                            ? expM3.retirement.seoDescription
                                                                                            : isInflationUpgraded
                                                                                              ? expM3.inflation.seoDescription
                                                                                              : isProfitLossUpgraded
                                                                                                ? expM4.profitLoss.seoDescription
                                                                                                : isUnitConverterUpgraded
                                                                                                  ? expM4.unitConverter.seoDescription
                                                                                                  : isScientificUpgraded
                                                                                                    ? expM5.scientific.seoDescription
                                                                                                    : isStatisticsUpgraded
                                                                                                      ? expM5.statistics.seoDescription
                                                                                                      : isConcreteSlabUpgraded
                                                                                                        ? expM6.concreteSlab.seoDescription
                                                                                                        : isEvChargingUpgraded
                                                                                                          ? expM6.evCharging.seoDescription
                                                                                                          : isEmergencyFundUpgraded
                                                                                                            ? expM7.emergencyFund.seoDescription
                                                                                                            : isNetWorthUpgraded
                                                                                                              ? expM8.netWorth.seoDescription
                                                                                                              : isHighYieldSavingsUpgraded
                                                                                                                ? expM8.highYieldSavings.seoDescription
                                                                                                                : isRoiCagrUpgraded
                                                                                                                  ? expM9.roiCagr.seoDescription
                                                                                                                  : isCurrencyConverterUpgraded
                                                                                                                    ? expM9.currencyConverter.seoDescription
                                                                                                                    : isSolarPvUpgraded
                                                                                                                      ? expM10.solarPv.seoDescription
                                                                                                                      : isTravelBudgetUpgraded
                                                                                                                        ? expM10.travelBudget.seoDescription
                                                                                                                        : localizedDescription,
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
        mainEntity: effectiveFaqs.map((item) => ({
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
          <Link href={`/${locale}/calculators?cat=${calc.category}`} className="hover:underline">
            {dict.categories[calc.category]}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{localizedTitle}</span>
        </nav>

        {(isViralAge || isViralPercent || isViralP23) && (
          <header className="space-y-2">
            <Link
              href={`/${locale}/top-viral-daily-calculators`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
              <span aria-hidden="true">·</span>
              <span>{viralBundle.section.navLabel}</span>
            </Link>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {isViralAge
                ? viralBundle.age.title
                : isViralPercent
                  ? viralBundle.percent.title
                  : isViralTip
                    ? viralPhase2.tip.title
                    : isViralSalary
                      ? viralPhase2.salary.title
                      : isViralSleep
                        ? viralPhase3.sleep.title
                        : isViralWater
                          ? viralPhase3.water.title
                          : isViralPregnancy
                            ? viralPhase4.pregnancy.title
                            : isViralOvulation
                              ? viralPhase4.ovulation.title
                              : isViralDateDiff
                                ? viralPhase5.datediff.title
                                : isViralCountdown
                                  ? viralPhase5.countdown.title
                                  : isViralGpa
                                    ? viralPhase6.gpa.title
                                    : isViralReading
                                      ? viralPhase6.reading.title
                                      : isViralTimezone
                                        ? viralPhase7.timezone.title
                                        : isViralFuel
                                          ? viralPhase7.fuel.title
                                          : isViralElectricity
                                            ? viralPhase8.electricity.title
                                            : isViralPassword
                                              ? viralPhase9.password.title
                                              : isViralProfit
                                                ? viralPhase10.profit.title
                                                : isViralAspect
                                                  ? viralPhase10.aspect.title
                                                  : viralPhase8.area.title}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {isViralAge
                ? viralBundle.age.subtitle
                : isViralPercent
                  ? viralBundle.percent.subtitle
                  : isViralTip
                    ? viralPhase2.tip.subtitle
                    : isViralSalary
                      ? viralPhase2.salary.subtitle
                      : isViralSleep
                        ? viralPhase3.sleep.subtitle
                        : isViralWater
                          ? viralPhase3.water.subtitle
                          : isViralPregnancy
                            ? viralPhase4.pregnancy.subtitle
                            : isViralOvulation
                              ? viralPhase4.ovulation.subtitle
                              : isViralDateDiff
                                ? viralPhase5.datediff.subtitle
                                : isViralCountdown
                                  ? viralPhase5.countdown.subtitle
                                  : isViralGpa
                                    ? viralPhase6.gpa.subtitle
                                    : isViralReading
                                      ? viralPhase6.reading.subtitle
                                      : isViralTimezone
                                        ? viralPhase7.timezone.subtitle
                                        : isViralFuel
                                          ? viralPhase7.fuel.subtitle
                                          : isViralElectricity
                                            ? viralPhase8.electricity.subtitle
                                            : isViralPassword
                                              ? viralPhase9.password.subtitle
                                              : isViralProfit
                                                ? viralPhase10.profit.subtitle
                                                : isViralAspect
                                                  ? viralPhase10.aspect.subtitle
                                                  : viralPhase8.area.subtitle}
            </p>
          </header>
        )}

        {isExpansionEnhanced && (
          <header className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              <span>
                {isCreatorEarnings
                  ? exp1.creatorEarnings.badge
                  : isAiTokenCost
                    ? exp1.aiTokenCost.badge
                    : isFreelanceRate
                      ? exp2.freelanceRate.badge
                      : isPaymentFees
                        ? exp2.paymentFees.badge
                        : isRentVsBuy
                          ? exp3.rentVsBuy.badge
                          : isDti
                            ? exp3.dti.badge
                            : isCardPayoff
                              ? exp4.cardPayoff.badge
                              : isCarOwnership
                                ? exp4.carOwnership.badge
                                : isCaffeineIntake
                                  ? exp6.caffeineIntake.badge
                                  : isStepsCalories
                                    ? exp6.stepsCalories.badge
                                    : isFileTransfer
                                      ? exp7.fileTransfer.badge
                                      : isPrint3d
                                        ? exp7.print3d.badge
                                          : isBtuAc
                                            ? exp8.btuAc.badge
                                            : isBatteryBank
                                              ? exp8.batteryBank.badge
                                              : isRoommateSplit
                                                ? exp9.roommateSplit.badge
                                                : isPetCost
                                                  ? exp9.petCost.badge
                                                  : isTripSettler
                                                    ? exp10.tripSettler.badge
                                                    : isBmiUpgraded
                                                      ? expM1.bmi.badge
                                                      : isVatUpgraded
                                                        ? expM1.vat.badge
                                                        : isLoanUpgraded
                                                          ? expM2.loan.badge
                                                          : isSavingsUpgraded
                                                            ? expM2.savings.badge
                                                                : isRetirementUpgraded
                                                                  ? expM3.retirement.badge
                                                                  : isInflationUpgraded
                                                                    ? expM3.inflation.badge
                                                                    : isProfitLossUpgraded
                                                                      ? expM4.profitLoss.badge
                                                                      : isUnitConverterUpgraded
                                                                        ? expM4.unitConverter.badge
                                                                        : isScientificUpgraded
                                                                          ? expM5.scientific.badge
                                                                          : isStatisticsUpgraded
                                                                            ? expM5.statistics.badge
                                                                            : isConcreteSlabUpgraded
                                                                              ? expM6.concreteSlab.badge
                                                                              : isEvChargingUpgraded
                                                                                ? expM6.evCharging.badge
                                                                                : isEmergencyFundUpgraded
                                                                                  ? expM7.emergencyFund.badge
                                                                                  : isNetWorthUpgraded
                                                                                    ? expM8.netWorth.badge
                                                                                    : isHighYieldSavingsUpgraded
                                                                                      ? expM8.highYieldSavings.badge
                                                                                      : isRoiCagrUpgraded
                                                                                        ? expM9.roiCagr.badge
                                                                                        : isCurrencyConverterUpgraded
                                                                                          ? expM9.currencyConverter.badge
                                                                                          : isSolarPvUpgraded
                                                                                            ? expM10.solarPv.badge
                                                                                            : isTravelBudgetUpgraded
                                                                                              ? expM10.travelBudget.badge
                                                                                              : exp10.carbonFootprint.badge}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {isCreatorEarnings
                ? exp1.creatorEarnings.heading
                : isAiTokenCost
                  ? exp1.aiTokenCost.heading
                  : isFreelanceRate
                    ? exp2.freelanceRate.heading
                    : isPaymentFees
                      ? exp2.paymentFees.heading
                      : isRentVsBuy
                        ? exp3.rentVsBuy.heading
                        : isDti
                          ? exp3.dti.heading
                          : isCardPayoff
                            ? exp4.cardPayoff.heading
                            : isCarOwnership
                              ? exp4.carOwnership.heading
                              : isCaffeineIntake
                                ? exp6.caffeineIntake.heading
                                : isStepsCalories
                                  ? exp6.stepsCalories.heading
                                  : isFileTransfer
                                    ? exp7.fileTransfer.heading
                                    : isPrint3d
                                      ? exp7.print3d.heading
                                      : isBtuAc
                                        ? exp8.btuAc.heading
                                        : isBatteryBank
                                          ? exp8.batteryBank.heading
                                          : isRoommateSplit
                                            ? exp9.roommateSplit.heading
                                            : isPetCost
                                              ? exp9.petCost.heading
                                              : isTripSettler
                                                ? exp10.tripSettler.heading
                                                : isBmiUpgraded
                                                  ? expM1.bmi.heading
                                                  : isVatUpgraded
                                                    ? expM1.vat.heading
                                                    : isLoanUpgraded
                                                      ? expM2.loan.heading
                                                      : isSavingsUpgraded
                                                        ? expM2.savings.heading
                                                        : isRetirementUpgraded
                                                          ? expM3.retirement.heading
                                                          : isInflationUpgraded
                                                            ? expM3.inflation.heading
                                                            : isProfitLossUpgraded
                                                              ? expM4.profitLoss.heading
                                                              : isUnitConverterUpgraded
                                                                ? expM4.unitConverter.heading
                                                                : isScientificUpgraded
                                                                  ? expM5.scientific.heading
                                                                  : isStatisticsUpgraded
                                                                    ? expM5.statistics.heading
                                                                    : isConcreteSlabUpgraded
                                                                      ? expM6.concreteSlab.heading
                                                                      : isEvChargingUpgraded
                                                                        ? expM6.evCharging.heading
                                                                        : isEmergencyFundUpgraded
                                                                          ? expM7.emergencyFund.heading
                                                                          : isNetWorthUpgraded
                                                                            ? expM8.netWorth.heading
                                                                            : isHighYieldSavingsUpgraded
                                                                              ? expM8.highYieldSavings.heading
                                                                              : isRoiCagrUpgraded
                                                                                ? expM9.roiCagr.heading
                                                                                : isCurrencyConverterUpgraded
                                                                                  ? expM9.currencyConverter.heading
                                                                                  : isSolarPvUpgraded
                                                                                    ? expM10.solarPv.heading
                                                                                    : isTravelBudgetUpgraded
                                                                                      ? expM10.travelBudget.heading
                                                                                      : exp10.carbonFootprint.heading}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {isCreatorEarnings
                ? exp1.creatorEarnings.subtitle
                : isAiTokenCost
                  ? exp1.aiTokenCost.subtitle
                  : isFreelanceRate
                    ? exp2.freelanceRate.subtitle
                    : isPaymentFees
                      ? exp2.paymentFees.subtitle
                      : isRentVsBuy
                        ? exp3.rentVsBuy.subtitle
                        : isDti
                          ? exp3.dti.subtitle
                          : isCardPayoff
                            ? exp4.cardPayoff.subtitle
                            : isCarOwnership
                              ? exp4.carOwnership.subtitle
                              : isCaffeineIntake
                                ? exp6.caffeineIntake.subtitle
                                : isStepsCalories
                                  ? exp6.stepsCalories.subtitle
                                  : isFileTransfer
                                    ? exp7.fileTransfer.subtitle
                                    : isPrint3d
                                      ? exp7.print3d.subtitle
                                      : isBtuAc
                                        ? exp8.btuAc.subtitle
                                        : isBatteryBank
                                          ? exp8.batteryBank.subtitle
                                          : isRoommateSplit
                                            ? exp9.roommateSplit.subtitle
                                            : isPetCost
                                              ? exp9.petCost.subtitle
                                              : isTripSettler
                                                ? exp10.tripSettler.subtitle
                                                : isBmiUpgraded
                                                  ? expM1.bmi.subtitle
                                                  : isVatUpgraded
                                                    ? expM1.vat.subtitle
                                                    : isLoanUpgraded
                                                      ? expM2.loan.subtitle
                                                      : isSavingsUpgraded
                                                        ? expM2.savings.subtitle
                                                        : isRetirementUpgraded
                                                          ? expM3.retirement.subtitle
                                                          : isInflationUpgraded
                                                            ? expM3.inflation.subtitle
                                                            : isProfitLossUpgraded
                                                              ? expM4.profitLoss.subtitle
                                                              : isUnitConverterUpgraded
                                                                ? expM4.unitConverter.subtitle
                                                                : isScientificUpgraded
                                                                  ? expM5.scientific.subtitle
                                                                  : isStatisticsUpgraded
                                                                    ? expM5.statistics.subtitle
                                                                    : isConcreteSlabUpgraded
                                                                      ? expM6.concreteSlab.subtitle
                                                                      : isEvChargingUpgraded
                                                                        ? expM6.evCharging.subtitle
                                                                        : isEmergencyFundUpgraded
                                                                          ? expM7.emergencyFund.subtitle
                                                                          : isNetWorthUpgraded
                                                                            ? expM8.netWorth.subtitle
                                                                            : isHighYieldSavingsUpgraded
                                                                              ? expM8.highYieldSavings.subtitle
                                                                              : isRoiCagrUpgraded
                                                                                ? expM9.roiCagr.subtitle
                                                                                : isCurrencyConverterUpgraded
                                                                                  ? expM9.currencyConverter.subtitle
                                                                                  : isSolarPvUpgraded
                                                                                    ? expM10.solarPv.subtitle
                                                                                    : isTravelBudgetUpgraded
                                                                                      ? expM10.travelBudget.subtitle
                                                                                      : exp10.carbonFootprint.subtitle}
            </p>
          </header>
        )}

        {!isExpansionEnhanced && (
          <CalculatorWorkspace calcSlug={calc.slug} locale={locale} dict={dict} initialInputs={hydratedInputs} standalone />
        )}

        {isCreatorEarnings && (
          <>
            <CreatorEarningsEnhanced locale={locale} />
            <HowToUse
              heading={exp1.creatorEarnings.howToTitle}
              steps={exp1.creatorEarnings.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={calc.examples[0]?.summary ?? ""}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp1.creatorEarnings.faqTitle}
              items={exp1.creatorEarnings.faqs}
            />
          </>
        )}

        {isAiTokenCost && (
          <>
            <AiTokenLlmCostEnhanced locale={locale} />
            <HowToUse
              heading={exp1.aiTokenCost.howToTitle}
              steps={exp1.aiTokenCost.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={calc.examples[0]?.summary ?? ""}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp1.aiTokenCost.faqTitle}
              items={exp1.aiTokenCost.faqs}
            />
          </>
        )}

        {isFreelanceRate && (
          <>
            <FreelanceRateEnhanced locale={locale} />
            <HowToUse
              heading={exp2.freelanceRate.howToTitle}
              steps={exp2.freelanceRate.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={calc.examples[0]?.summary ?? ""}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp2.freelanceRate.faqTitle}
              items={exp2.freelanceRate.faqs}
            />
          </>
        )}

        {isPaymentFees && (
          <>
            <PaymentFeesEnhanced locale={locale} />
            <HowToUse
              heading={exp2.paymentFees.howToTitle}
              steps={exp2.paymentFees.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={calc.examples[0]?.summary ?? ""}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp2.paymentFees.faqTitle}
              items={exp2.paymentFees.faqs}
            />
          </>
        )}

        {isRentVsBuy && (
          <>
            <RentVsBuyEnhanced locale={locale} />
            <HowToUse
              heading={exp3.rentVsBuy.howToTitle}
              steps={exp3.rentVsBuy.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp3.rentVsBuy.subtitle}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp3.rentVsBuy.faqTitle}
              items={exp3.rentVsBuy.faqs}
            />
          </>
        )}

        {isDti && (
          <>
            <DtiCalculatorEnhanced locale={locale} />
            <HowToUse
              heading={exp3.dti.howToTitle}
              steps={exp3.dti.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp3.dti.subtitle}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp3.dti.faqTitle}
              items={exp3.dti.faqs}
            />
          </>
        )}

        {isCardPayoff && (
          <>
            <CardPayoffEnhanced locale={locale} />
            <HowToUse
              heading={exp4.cardPayoff.howToTitle}
              steps={exp4.cardPayoff.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp4.cardPayoff.subtitle}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp4.cardPayoff.faqTitle}
              items={exp4.cardPayoff.faqs}
            />
          </>
        )}

        {isCarOwnership && (
          <>
            <CarTcoEnhanced locale={locale} />
            <HowToUse
              heading={exp4.carOwnership.howToTitle}
              steps={exp4.carOwnership.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp4.carOwnership.subtitle}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp4.carOwnership.faqTitle}
              items={exp4.carOwnership.faqs}
            />
          </>
        )}

        {isCaffeineIntake && (
          <>
            <CaffeineIntakeHalfLifeEnhanced locale={locale} />
            <HowToUse
              heading={exp6.caffeineIntake.howToTitle}
              steps={exp6.caffeineIntake.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp6.caffeineIntake.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp6.caffeineIntake.faqTitle}
              items={exp6.caffeineIntake.faqs}
            />
          </>
        )}

        {isStepsCalories && (
          <>
            <StepsToCaloriesEnhanced locale={locale} />
            <HowToUse
              heading={exp6.stepsCalories.howToTitle}
              steps={exp6.stepsCalories.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp6.stepsCalories.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp6.stepsCalories.faqTitle}
              items={exp6.stepsCalories.faqs}
            />
          </>
        )}

        {isFileTransfer && (
          <>
            <FileTransferTimeEnhanced locale={locale} />
            <HowToUse
              heading={exp7.fileTransfer.howToTitle}
              steps={exp7.fileTransfer.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp7.fileTransfer.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp7.fileTransfer.faqTitle}
              items={exp7.fileTransfer.faqs}
            />
          </>
        )}

        {isPrint3d && (
          <>
            <Print3dCostEnhanced locale={locale} />
            <HowToUse
              heading={exp7.print3d.howToTitle}
              steps={exp7.print3d.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp7.print3d.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp7.print3d.faqTitle}
              items={exp7.print3d.faqs}
            />
          </>
        )}

        {isBtuAc && (
          <>
            <BtuAcSizingEnhanced locale={locale} />
            <HowToUse
              heading={exp8.btuAc.howToTitle}
              steps={exp8.btuAc.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp8.btuAc.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp8.btuAc.faqTitle}
              items={exp8.btuAc.faqs}
            />
          </>
        )}

        {isBatteryBank && (
          <>
            <BatteryBankEnhanced locale={locale} />
            <HowToUse
              heading={exp8.batteryBank.howToTitle}
              steps={exp8.batteryBank.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp8.batteryBank.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp8.batteryBank.faqTitle}
              items={exp8.batteryBank.faqs}
            />
          </>
        )}

        {isRoommateSplit && (
          <>
            <RoommateSplitEnhanced locale={locale} />
            <HowToUse
              heading={exp9.roommateSplit.howToTitle}
              steps={exp9.roommateSplit.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp9.roommateSplit.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp9.roommateSplit.faqTitle}
              items={exp9.roommateSplit.faqs}
            />
          </>
        )}

        {isPetCost && (
          <>
            <PetCostEnhanced locale={locale} />
            <HowToUse
              heading={exp9.petCost.howToTitle}
              steps={exp9.petCost.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp9.petCost.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp9.petCost.faqTitle}
              items={exp9.petCost.faqs}
            />
          </>
        )}

        {isTripSettler && (
          <>
            <TripSettlerEnhanced locale={locale} />
            <HowToUse
              heading={exp10.tripSettler.howToTitle}
              steps={exp10.tripSettler.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp10.tripSettler.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp10.tripSettler.faqTitle}
              items={exp10.tripSettler.faqs}
            />
          </>
        )}

        {isCarbonFootprint && (
          <>
            <CarbonFootprintEnhanced locale={locale} />
            <HowToUse
              heading={exp10.carbonFootprint.howToTitle}
              steps={exp10.carbonFootprint.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={exp10.carbonFootprint.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={exp10.carbonFootprint.faqTitle}
              items={exp10.carbonFootprint.faqs}
            />
          </>
        )}

        {isBmiUpgraded && (
          <>
            <BmiScreeningEnhanced locale={locale} />
            <HowToUse
              heading={expM1.bmi.howToTitle}
              steps={expM1.bmi.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM1.bmi.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM1.bmi.faqTitle}
              items={expM1.bmi.faqs}
            />
          </>
        )}

        {isVatUpgraded && (
          <>
            <VatWorkbenchEnhanced locale={locale} />
            <HowToUse
              heading={expM1.vat.howToTitle}
              steps={expM1.vat.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM1.vat.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM1.vat.faqTitle}
              items={expM1.vat.faqs}
            />
          </>
        )}

        {isLoanUpgraded && (
          <>
            <LoanEmiEnhanced locale={locale} />
            <HowToUse
              heading={expM2.loan.howToTitle}
              steps={expM2.loan.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM2.loan.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM2.loan.faqTitle}
              items={expM2.loan.faqs}
            />
          </>
        )}

        {isSavingsUpgraded && (
          <>
            <SavingsGoalEnhanced locale={locale} />
            <HowToUse
              heading={expM2.savings.howToTitle}
              steps={expM2.savings.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM2.savings.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM2.savings.faqTitle}
              items={expM2.savings.faqs}
            />
          </>
        )}

        {isRetirementUpgraded && (
          <>
            <Retirement401kEnhanced locale={locale} />
            <HowToUse
              heading={expM3.retirement.howToTitle}
              steps={expM3.retirement.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM3.retirement.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM3.retirement.faqTitle}
              items={expM3.retirement.faqs}
            />
          </>
        )}

        {isInflationUpgraded && (
          <>
            <InflationEnhanced locale={locale} />
            <HowToUse
              heading={expM3.inflation.howToTitle}
              steps={expM3.inflation.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM3.inflation.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM3.inflation.faqTitle}
              items={expM3.inflation.faqs}
            />
          </>
        )}

        {isProfitLossUpgraded && (
          <>
            <ProfitLossEnhanced locale={locale} />
            <HowToUse
              heading={expM4.profitLoss.howToTitle}
              steps={expM4.profitLoss.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM4.profitLoss.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM4.profitLoss.faqTitle}
              items={expM4.profitLoss.faqs}
            />
          </>
        )}

        {isUnitConverterUpgraded && (
          <>
            <UnitConverterEnhanced locale={locale} />
            <HowToUse
              heading={expM4.unitConverter.howToTitle}
              steps={expM4.unitConverter.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM4.unitConverter.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM4.unitConverter.faqTitle}
              items={expM4.unitConverter.faqs}
            />
          </>
        )}

        {isScientificUpgraded && (
          <>
            <ScientificCalculatorEnhanced locale={locale} />
            <HowToUse
              heading={expM5.scientific.howToTitle}
              steps={expM5.scientific.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM5.scientific.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM5.scientific.faqTitle}
              items={expM5.scientific.faqs}
            />
          </>
        )}

        {isStatisticsUpgraded && (
          <>
            <StatisticsAnalyzerEnhanced locale={locale} />
            <HowToUse
              heading={expM5.statistics.howToTitle}
              steps={expM5.statistics.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM5.statistics.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM5.statistics.faqTitle}
              items={expM5.statistics.faqs}
            />
          </>
        )}

        {isConcreteSlabUpgraded && (
          <>
            <ConcreteSlabEnhanced locale={locale} />
            <HowToUse
              heading={expM6.concreteSlab.howToTitle}
              steps={expM6.concreteSlab.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM6.concreteSlab.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM6.concreteSlab.faqTitle}
              items={expM6.concreteSlab.faqs}
            />
          </>
        )}

        {isEvChargingUpgraded && (
          <>
            <EvChargingCostEnhanced locale={locale} />
            <HowToUse
              heading={expM6.evCharging.howToTitle}
              steps={expM6.evCharging.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM6.evCharging.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM6.evCharging.faqTitle}
              items={expM6.evCharging.faqs}
            />
          </>
        )}

        {isEmergencyFundUpgraded && (
          <>
            <EmergencyFundPlannerEnhanced locale={locale} />
            <HowToUse
              heading={expM7.emergencyFund.howToTitle}
              steps={expM7.emergencyFund.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM7.emergencyFund.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM7.emergencyFund.faqTitle}
              items={expM7.emergencyFund.faqs}
            />
          </>
        )}

        {isNetWorthUpgraded && (
          <>
            <NetWorthEnhanced locale={locale} />
            <HowToUse
              heading={expM8.netWorth.howToTitle}
              steps={expM8.netWorth.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM8.netWorth.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM8.netWorth.faqTitle}
              items={expM8.netWorth.faqs}
            />
          </>
        )}

        {isHighYieldSavingsUpgraded && (
          <>
            <HighYieldSavingsEnhanced locale={locale} />
            <HowToUse
              heading={expM8.highYieldSavings.howToTitle}
              steps={expM8.highYieldSavings.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM8.highYieldSavings.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM8.highYieldSavings.faqTitle}
              items={expM8.highYieldSavings.faqs}
            />
          </>
        )}

        {isRoiCagrUpgraded && (
          <>
            <RoiCagrEnhanced locale={locale} />
            <HowToUse
              heading={expM9.roiCagr.howToTitle}
              steps={expM9.roiCagr.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM9.roiCagr.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM9.roiCagr.faqTitle}
              items={expM9.roiCagr.faqs}
            />
          </>
        )}

        {isCurrencyConverterUpgraded && (
          <>
            <CurrencyConverterEnhanced locale={locale} />
            <HowToUse
              heading={expM9.currencyConverter.howToTitle}
              steps={expM9.currencyConverter.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM9.currencyConverter.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM9.currencyConverter.faqTitle}
              items={expM9.currencyConverter.faqs}
            />
          </>
        )}

        {isSolarPvUpgraded && (
          <>
            <SolarPvEnhanced locale={locale} />
            <HowToUse
              heading={expM10.solarPv.howToTitle}
              steps={expM10.solarPv.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM10.solarPv.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM10.solarPv.faqTitle}
              items={expM10.solarPv.faqs}
            />
          </>
        )}

        {isTravelBudgetUpgraded && (
          <>
            <TravelBudgetEnhanced locale={locale} />
            <HowToUse
              heading={expM10.travelBudget.howToTitle}
              steps={expM10.travelBudget.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM10.travelBudget.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM10.travelBudget.faqTitle}
              items={expM10.travelBudget.faqs}
            />
          </>
        )}

        {isViralAge && (
          <>
            <AgeBirthdayEnhanced locale={locale} />
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralBundle.age.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralBundle.age.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralBundle.age.faqs}
            />
          </>
        )}

        {isViralPercent && (
          <>
            <PercentageDiscountEnhanced
              locale={locale}
              defaultMode={calc.slug === "percentage-ratio" ? "pctChange" : "stacked"}
            />
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralBundle.percent.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralBundle.percent.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralBundle.percent.faqs}
            />
          </>
        )}

        {isViralTip && (
          <>
            <TipBillSplitterEnhanced locale={locale} />
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase2.tip.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase2.tip.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase2.tip.faqs}
            />
          </>
        )}

        {isViralSalary && (
          <>
            <SalaryHourlyEnhanced locale={locale} />
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase2.salary.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase2.salary.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase2.salary.faqs}
            />
          </>
        )}

        {isViralSleep && (
          <>
            <SleepCycleEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase3.sleep.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["sleep-debt-quality-index", "caffeine-half-life-calculator", "jet-lag-recovery", "bmi-body-fat", "bmr-tdee-macros"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase3.sleep.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase3.sleep.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="bed = wake − (cycles × cycleLen) − fallAsleep (mod 1440)"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase3.sleep.faqs}
            />
          </>
        )}

        {isViralWater && (
          <>
            <WaterIntakeEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase3.water.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["bmi-body-fat", "bmr-tdee-macros", "sweat-rate-calculator", "electrolyte-sweat-calculator", "hydration-water-intake"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase3.water.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase3.water.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="drink(mL) = weight(kg) × 33 + exercise + climate + altitude + lifeStage"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase3.water.faqs}
            />
          </>
        )}

        {isViralPregnancy && (
          <>
            <PregnancyDueDateEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase4.pregnancy.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["ovulation-fertile-window", "bmi-body-fat", "daily-water-intake", "sleep-cycle-calculator"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase4.pregnancy.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase4.pregnancy.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="EDD = LMP + 280 + (cycle − 28) | Conception + 266 | IVF D5 + 261 | IVF D3 + 263"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase4.pregnancy.faqs}
            />
          </>
        )}

        {isViralOvulation && (
          <>
            <OvulationFertilityEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase4.ovulation.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["pregnancy-due-date", "bmi-body-fat", "daily-water-intake", "sleep-cycle-calculator"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase4.ovulation.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase4.ovulation.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="ovulation = LMP + (cycle − luteal) | fertile = ovulation − 5 .. ovulation | EDD = ovulation + 266"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase4.ovulation.faqs}
            />
          </>
        )}

        {isViralDateDiff && (
          <>
            <DateDiffBusinessEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase5.countdown.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["age-date-diff", "date-add-subtract", "week-number-calendar", "leap-year-calendar-stats", "timezone-converter", "countdown-to-event"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase5.datediff.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase5.datediff.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="BusinessDays = WeekdaysInRange(O(1)) − UniqueWorkdayHolidays"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase5.datediff.faqs}
            />
          </>
        )}

        {isViralCountdown && (
          <>
            <EventCountdownEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase5.countdown.presetHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {INDEXABLE_COUNTDOWN_PRESETS.map((preset) => (
                  <Link
                    key={preset}
                    href={`/${locale}/calculators/countdown-to-event/${preset}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {viralPhase5.countdown.presets[preset]}
                  </Link>
                ))}
              </div>
              <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                {viralPhase5.countdown.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(["business-days", "age-date-diff", "date-add-subtract", "week-number-calendar", "leap-year-calendar-stats", "timezone-converter"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase5.countdown.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase5.countdown.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="Δt = TargetUTC(IANA) − NowUTC | Progress = (Now − Prev) / (Target − Prev)"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase5.countdown.faqs}
            />
          </>
        )}

        {isViralGpa && (
          <>
            <GpaWeightedGradeEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase6.gpa.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["weighted-grade-final", "final-grade-needed", "cgpa-percentage-converter", "test-score-percentage", "attendance-percentage", "percentage-ratio"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase6.gpa.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase6.gpa.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="GPA = Σ(gradePoints × credits) / Σ(credits) | FinalNeeded = (Target − Current × (1 − w)) / w"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase6.gpa.faqs}
            />
          </>
        )}

        {isViralReading && (
          <>
            <ReadingTimeWpmEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase6.reading.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["typing-speed-wpm", "flesch-readability-score", "exam-study-planner", "pomodoro-focus-planner", "spaced-repetition-planner"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase6.reading.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase6.reading.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="Minutes = Words / WPM (or Chars / CPM) | AdjustedWPM = RawWPM × (QuizCorrect / 3)"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase6.reading.faqs}
            />
          </>
        )}

        {isViralTimezone && (
          <>
            <TimeZoneMeetingEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase7.timezone.pairHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {INDEXABLE_TIMEZONE_PAIR_PRESETS.map((pair) => (
                  <Link
                    key={pair.id}
                    href={`/${locale}/calculators/timezone-converter/${pair.id}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {viralPhase7.timezone.pairs[pair.id]}
                  </Link>
                ))}
              </div>
              <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                {viralPhase7.timezone.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(["meeting-overlap-planner", "business-days", "countdown-to-event", "age-date-diff", "jet-lag-recovery"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase7.timezone.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase7.timezone.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="LocalTime = Intl.DateTimeFormat(IANA, UTCInstant) | Diff = OffsetTarget − OffsetSource"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase7.timezone.faqs}
            />
          </>
        )}

        {isViralFuel && (
          <>
            <FuelCostTripEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase7.fuel.relatedHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(["unit-converter", "ev-trip-planner", "ev-charging-cost-time", "auto-loan-payment", "auto-lease-vs-buy", "carbon-footprint-estimator"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase7.fuel.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase7.fuel.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="Fuel(L) = km × (L/100km) / 100 | MPG(US) = 235.215 / (L/100km) | MPG(UK) = 282.481 / (L/100km)"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase7.fuel.faqs}
            />
          </>
        )}

        {isViralElectricity && (
          <>
            <ElectricityCostEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase8.electricity.presetHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {INDEXABLE_ELECTRICITY_PRESETS.map((preset) => (
                  <Link
                    key={preset.id}
                    href={`/${locale}/calculators/electricity-cost/${preset.id}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {viralPhase8.electricity.presets[preset.id]}
                  </Link>
                ))}
              </div>
              <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                {viralPhase8.electricity.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(["appliance-electricity-kwh", "solar-pv-sizing", "ev-charging-cost-time", "unit-converter", "global-vat-gst"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase8.electricity.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase8.electricity.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="kWh/day = (W × Qty × Duty% × Hrs/day / 1000) × (Days/7) + Standby | Total = (Energy + Fixed) × (1 + Tax%)"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase8.electricity.faqs}
            />
          </>
        )}

        {(isViralArea || isViralTile) && (
          <>
            <AreaPaintTileEnhanced
              locale={locale}
              defaultTab={isViralTile ? "tile" : "paint"}
            />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase8.area.presetHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {INDEXABLE_AREA_PRESETS.map((preset) => (
                  <Link
                    key={preset.id}
                    href={`/${locale}/calculators/paint-coverage/${preset.id}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {viralPhase8.area.presets[preset.id]}
                  </Link>
                ))}
              </div>
              <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                {viralPhase8.area.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(["tile-flooring", "paint-wallpaper-coverage", "geometry-area-volume", "concrete-slab", "solar-pv-sizing", "ev-charging-cost-time", "unit-converter"] as const)
                  .filter((slug) => slug !== calc.slug)
                  .map((slug) => {
                    const target = getCalculatorBySlug(slug);
                    if (!target) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/${locale}/calculators/${slug}`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                      >
                        {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                      </Link>
                    );
                  })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase8.area.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase8.area.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="NetWall = 2(L+W)H − Openings | Paint = (Area × Coats × (1+Waste)) / Coverage | Tiles = ceil((Area × (1+Waste)) / ((Lt+g)(Wt+g)))"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase8.area.faqs}
            />
          </>
        )}

        {isViralPassword && (
          <>
            <PasswordStrengthGeneratorEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase9.password.presetHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {INDEXABLE_PASSWORD_PRESETS.map((preset) => (
                  <Link
                    key={preset}
                    href={`/${locale}/calculators/password-entropy/${preset}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {viralPhase9.password.presets[preset]}
                  </Link>
                ))}
              </div>
              <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                {viralPhase9.password.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/${locale}/calculators/random-picker-wheel-dice`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                >
                  {viralPhase9.random.title}
                </Link>
                {(["probability-odds-calculator", "permutations-combinations", "statistics-normal", "z-score-normal-probability"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase9.password.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase9.password.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="H = L × log2(N) | Passphrase H = Words × log2(2048) = Words × 11 bits"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase9.password.faqs}
            />
          </>
        )}

        {isViralProfit && (
          <>
            <ProfitMarginEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase10.profit.presetHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {INDEXABLE_PROFIT_PRESETS.map((preset) => (
                  <Link
                    key={preset}
                    href={`/${locale}/calculators/margin-breakeven/${preset}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {viralPhase10.profit.presets[preset]}
                  </Link>
                ))}
              </div>
              <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                {viralPhase10.profit.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(["global-vat-gst", "currency-converter", "discount-price-calculator", "percentage-ratio", "product-pricing-margin", "roas-breakeven"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase10.profit.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase10.profit.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="Margin = (Revenue − Cost) / Revenue | Markup = (Revenue − Cost) / Cost | BE Units = Fixed / (Price − VarCost)"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase10.profit.faqs}
            />
          </>
        )}

        {isViralAspect && (
          <>
            <AspectRatioEnhanced locale={locale} />
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {viralPhase10.aspect.presetHeading}
              </h2>
              <div className="flex flex-wrap gap-2">
                {INDEXABLE_ASPECT_PRESETS.map((preset) => (
                  <Link
                    key={preset}
                    href={`/${locale}/calculators/aspect-ratio/${preset}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {viralPhase10.aspect.presets[preset]}
                  </Link>
                ))}
              </div>
              <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                {viralPhase10.aspect.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(["screen-ppi-resolution", "unit-converter", "video-file-size-bitrate", "paint-coverage"] as const).map((slug) => {
                  const target = getCalculatorBySlug(slug);
                  if (!target) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/${locale}/calculators/${slug}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    >
                      {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                    </Link>
                  );
                })}
              </div>
            </section>
            <HowToUse
              heading={viralBundle.shared.howToTitle}
              steps={viralPhase10.aspect.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={viralPhase10.aspect.workedExample}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText="Ratio = (W / GCD(W,H)) : (H / GCD(W,H)) | PPI = √(W² + H²) / Diagonal(in)"
            />
            <FaqAccordion
              heading={viralBundle.shared.faqTitle}
              items={viralPhase10.aspect.faqs}
            />
          </>
        )}

        {VIRAL_ENHANCED_TARGET_SLUGS.has(calc.slug) && (
          <RelatedDailyCalculators locale={locale} currentSlug={calc.slug} />
        )}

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
        {!isViralP23 && !isExpansionEnhanced && (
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
        )}
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
