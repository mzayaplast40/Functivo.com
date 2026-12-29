import type { ViralFaqItem } from "@/i18n/viral/types";
import type { TaxCountryCode } from "@/lib/viral/taxBracketsConfig";
import type { SalaryErrorKey, SalaryOutputPeriod } from "@/lib/viral/salaryMath";
import type {
  TipErrorKey,
  TipEtiquetteKey,
  TipRoundingMode,
  TipSplitMode,
} from "@/lib/viral/tipMath";

export interface ViralTipCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  disclaimer: string;
  subtotalLabel: string;
  taxLabel: string;
  serviceLabel: string;
  modePct: string;
  modeAmount: string;
  tipPctLabel: string;
  tipBaseLabel: string;
  beforeTax: string;
  afterTax: string;
  peopleLabel: string;
  splitModeLabel: string;
  splitModes: Record<TipSplitMode, string>;
  roundingLabel: string;
  roundingModes: Record<TipRoundingMode, string>;
  addPerson: string;
  removePerson: string;
  personNamePlaceholder: string;
  weightLabel: string;
  addItem: string;
  itemNamePlaceholder: string;
  itemPriceLabel: string;
  sharedByLabel: string;
  grandTotalLabel: string;
  exactTotalLabel: string;
  tipAmountLabel: string;
  effectiveTipLabel: string;
  roundingAdjLabel: string;
  roundingKittyLabel: string;
  perPersonHeading: string;
  colPerson: string;
  colSubtotal: string;
  colTaxService: string;
  colTip: string;
  colTotal: string;
  owesText: string;
  mentalMathTitle: string;
  mentalMathBody: string;
  etiquetteTitle: string;
  etiquette: Record<TipEtiquetteKey, { region: string; guide: string }>;
  historyTitle: string;
  noHistory: string;
  errors: Record<TipErrorKey, string>;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralSalaryCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  disclaimer: string;
  taxYearLabel: string;
  payAmountLabel: string;
  payPeriodLabel: string;
  periodLabels: Record<SalaryOutputPeriod, string>;
  hoursWeekLabel: string;
  daysWeekLabel: string;
  paidWeeksLabel: string;
  unpaidVacationLabel: string;
  unpaidHolidaysLabel: string;
  overtimeHoursLabel: string;
  overtimeMultLabel: string;
  taxModeLabel: string;
  taxModeSimple: string;
  taxModeCountry: string;
  countryLabel: string;
  countryNames: Record<TaxCountryCode, string>;
  customTaxPctLabel: string;
  usStateTaxPctLabel: string;
  realWageHeading: string;
  unpaidExtraLabel: string;
  commuteHoursLabel: string;
  realHourlyNetLabel: string;
  realHourlyGrossLabel: string;
  grossAnnualLabel: string;
  netAnnualLabel: string;
  totalTaxLabel: string;
  effectiveTaxLabel: string;
  hourlyGrossLabel: string;
  hourlyNetLabel: string;
  annualHoursLabel: string;
  overtimePayLabel: string;
  allPeriodsHeading: string;
  colPeriod: string;
  colGross: string;
  colTax: string;
  colNet: string;
  quickTableHeading: string;
  colAnnual: string;
  colHourly: string;
  colMonthlyNet: string;
  compareToggle: string;
  compareHeading: string;
  offerALabel: string;
  offerBLabel: string;
  offerHigherNet: string;
  chartGrossNet: string;
  chartIncomeTax: string;
  chartSocialTax: string;
  chartStateTax: string;
  errors: Record<SalaryErrorKey, string>;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralPhase2Bundle {
  tip: ViralTipCopy;
  salary: ViralSalaryCopy;
}
