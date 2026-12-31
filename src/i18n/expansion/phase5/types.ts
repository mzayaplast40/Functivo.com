import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { SimpleCatalogCopy } from "@/i18n/expansion/phase2/types";
import type { Phase3SubrouteSeo } from "@/i18n/expansion/phase3/types";
import type {
  DependentsCount,
  EmergencyFundPreset,
  EmergencyFundSubroutePreset,
  EmergencyFundTab,
  HousingType,
  IncomeStability,
} from "@/lib/expansion/emergencyFundConfig";
import type {
  RetirementFirePreset,
  RetirementFireSubroutePreset,
  RetirementFireTab,
} from "@/lib/expansion/retirementFireConfig";

export interface EmergencyFundCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  privacyNote: string;
  saveLocalLabel: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  tabs: Record<EmergencyFundTab, string>;
  presets: Record<EmergencyFundPreset["id"], string>;
  stabilityOptions: Record<IncomeStability, string>;
  housingOptions: Record<HousingType, string>;
  dependentOptions: Record<DependentsCount, string>;
  labels: {
    currency: string;
    quickPreset: string;
    monthlyExpenses: string;
    currentSavings: string;
    monthlyContribution: string;
    hysaApyPct: string;
    checkingApyPct: string;
    incomeStability: string;
    dependents: string;
    housingType: string;
    targetMonths: string;
    taxRatePct: string;
  };
  results: {
    runwayMonths: string;
    runwayDays: string;
    runwayStatus: string;
    targetSafetyNet: string;
    savingsShortfall: string;
    timeToGoal: string;
    interestEarnedSaving: string;
    hysaExtraEarnings: string;
    tier1Checking: string;
    tier2Hysa: string;
    tier3ShortCd: string;
    progressToGoal: string;
  };
  statuses: {
    critical: string;
    vulnerable: string;
    healthy: string;
    robust: string;
    surplus: string;
  };
  subroutes: Record<EmergencyFundSubroutePreset, Phase3SubrouteSeo>;
  howToTitle: string;
  howToSteps: string[];
  faqTitle: string;
  faqs: ExpansionFaqItem[];
}

export interface RetirementFireCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  privacyNote: string;
  saveLocalLabel: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  tabs: Record<RetirementFireTab, string>;
  presets: Record<RetirementFirePreset["id"], string>;
  labels: {
    currency: string;
    quickPreset: string;
    currentAge: string;
    targetRetirementAge: string;
    currentInvested: string;
    annualExpenses: string;
    monthlySavings: string;
    expectedReturnPct: string;
    safeWithdrawalRatePct: string;
    inflationRatePct: string;
    drawdownYears: string;
  };
  results: {
    targetNestEgg: string;
    fireMultiple: string;
    yearsToFire: string;
    fireTargetAge: string;
    totalContributed: string;
    compoundGains: string;
    coastFireNumber: string;
    coastStatus: string;
    leanFireTarget: string;
    regularFireTarget: string;
    fatFireTarget: string;
    baristaFireTarget: string;
    drawdownSurvival: string;
  };
  subroutes: Record<RetirementFireSubroutePreset, Phase3SubrouteSeo>;
  howToTitle: string;
  howToSteps: string[];
  faqTitle: string;
  faqs: ExpansionFaqItem[];
}

export interface ExpansionPhase5Bundle {
  emergencyFund: EmergencyFundCopy;
  retirementFire: RetirementFireCopy;
  highYieldSavings: SimpleCatalogCopy;
  downPaymentGoal: SimpleCatalogCopy;
}
