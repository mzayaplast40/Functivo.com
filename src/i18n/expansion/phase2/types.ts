import type { ExpansionFaqItem, ExpansionSubrouteSeo } from "@/i18n/expansion/phase1/types";
import type {
  FreelanceCountryPresetId,
  FreelanceRolePresetId,
  FreelanceSubroutePreset,
  FreelanceToolTab,
} from "@/lib/expansion/freelanceConfig";
import type {
  PaymentFeeMode,
  PaymentMethodType,
  PaymentProviderId,
  PaymentSubroutePreset,
} from "@/lib/expansion/paymentFees";

export interface FreelanceRateCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  taxYearLabel: string;
  disclaimer: string;
  marketHintDisclaimer: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  tabs: Record<FreelanceToolTab, string>;
  hoursModes: {
    directBillable: string;
    nonBillablePct: string;
  };
  overheadTimings: {
    afterGrossUp: string;
    beforeGrossUp: string;
  };
  roundingModes: {
    none: string;
    whole: string;
    five: string;
  };
  roles: Record<FreelanceRolePresetId, string>;
  countries: Record<FreelanceCountryPresetId, string>;
  profitability: {
    aboveTarget: string;
    onTarget: string;
    belowTarget: string;
  };
  labels: {
    currency: string;
    countryTaxPreset: string;
    rolePreset: string;
    desiredNetAnnual: string;
    overheadAnnual: string;
    benefitsAnnual: string;
    taxRatePct: string;
    profitBufferPct: string;
    overheadTiming: string;
    overheadTimingDiff: string;
    hoursMode: string;
    billableHoursPerWeek: string;
    totalHoursPerWeek: string;
    nonBillablePct: string;
    hoursPerDay: string;
    vacationWeeks: string;
    holidayDays: string;
    sickDays: string;
    roundingMode: string;
    workingWeeks: string;
    annualBillableHours: string;
    requiredRevenue: string;
    rawHourlyRate: string;
    hourlyRate: string;
    dayRate: string;
    weeklyRevenue: string;
    monthlyRevenue: string;
    monthlyRetainer: string;
    equivalentSalaryGross: string;
    equivalentSalaryNet: string;
    marketRangeHeading: string;
    allocationChartTitle: string;
    netIncomeSeg: string;
    taxesSeg: string;
    overheadSeg: string;
    benefitsSeg: string;
    bufferSeg: string;
    projectHeading: string;
    projectEstimatedHours: string;
    projectContingencyPct: string;
    projectRevisions: string;
    projectHoursPerRevision: string;
    projectRiskMultiplier: string;
    projectValuePremiumPct: string;
    projectDepositPct: string;
    projectActualHours: string;
    totalProjectHours: string;
    projectFixedFee: string;
    projectDepositAmount: string;
    projectFinalBalance: string;
    effectiveHourlyRate: string;
    sensitivityHeading: string;
    sensitivityHint: string;
    taxRowLabel: string;
    compareHeading: string;
    currentScenario: string;
    targetScenario: string;
    targetNetAnnual: string;
    targetBillableHrs: string;
    targetTaxPct: string;
    deltaLabel: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  subroutes: Record<FreelanceSubroutePreset, ExpansionSubrouteSeo>;
}

export interface PaymentFeesCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  disclaimer: string;
  unverifiedLabel: string;
  surchargeLegalityNote: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  modes: Record<PaymentFeeMode, string>;
  methods: Record<PaymentMethodType, string>;
  examples: {
    freelancerInvoice: string;
    digitalProduct: string;
    subscription: string;
  };
  providers: Record<PaymentProviderId, string>;
  errors: {
    invalidAmount: string;
    invalidPct: string;
    invalidFixed: string;
  };
  labels: {
    countryPreset: string;
    currency: string;
    provider: string;
    paymentMethod: string;
    quickAmounts: string;
    examplePresets: string;
    amountForward: string;
    amountReverse: string;
    customName: string;
    customPctFee: string;
    customFixedFee: string;
    internationalToggle: string;
    fxToggle: string;
    fxSpreadPct: string;
    vatToggle: string;
    vatRatePct: string;
    roundPerTxToggle: string;
    refundFeeLostToggle: string;
    ordersPerMonth: string;
    refundsPerMonth: string;
    grossAmount: string;
    baseFee: string;
    vatAmount: string;
    totalFee: string;
    netPayout: string;
    effectiveRate: string;
    chargeClientAmount: string;
    breakdownChartTitle: string;
    netSegment: string;
    feeSegment: string;
    vatSegment: string;
    compareHeading: string;
    providerCol: string;
    feeRateCol: string;
    totalFeeCol: string;
    netCol: string;
    diffCol: string;
    cheapestBadge: string;
    breakEvenHeading: string;
    breakEvenHint: string;
    breakEvenParallel: string;
    projectionHeading: string;
    grossMonthly: string;
    feesMonthly: string;
    netMonthly: string;
    grossAnnual: string;
    feesAnnual: string;
    netAnnual: string;
    surchargePrice: string;
    refundFeeLoss: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  subroutes: Record<PaymentSubroutePreset, ExpansionSubrouteSeo>;
}

export interface SimpleCatalogCopy {
  navName: string;
  shortDesc: string;
}

export interface ExpansionPhase2Bundle {
  freelanceRate: FreelanceRateCopy;
  paymentFees: PaymentFeesCopy;
  invoiceLateFee: SimpleCatalogCopy;
  chargebackRatio: SimpleCatalogCopy;
  relatedHeading: string;
  categoryLabels: {
    finance: string;
    ecommerce: string;
  };
}
