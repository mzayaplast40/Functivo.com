import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type {
  LoanFeeMode,
  LoanTypePresetId,
  PrepayStrategyId,
  TenureUnit,
} from "@/lib/expansion/loanEmiConfig";
import type {
  SavingsCompoundFreq,
  SavingsDepositTiming,
  SavingsInterestType,
  SavingsSolveFor,
} from "@/lib/expansion/savingsGoalConfig";

export interface LoanModernCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
  ];
  disclaimerNote: string;
  presets: Record<LoanTypePresetId, string>;
  feeModes: Record<LoanFeeMode, string>;
  strategies: Record<PrepayStrategyId, string>;
  tenureUnits: Record<TenureUnit, string>;
  dtiStatuses: {
    none: string;
    healthy: string;
    caution: string;
    high: string;
  };
  labels: {
    singleMode: string;
    compareMode: string;
    preset: string;
    currency: string;
    principal: string;
    annualRatePct: string;
    tenureUnit: string;
    tenureYears: string;
    tenureMonths: string;
    startDate: string;
    feesHeading: string;
    processingFeeMode: string;
    processingFeeValue: string;
    otherFees: string;
    financeInsurance: string;
    insurancePremium: string;
    prepayHeading: string;
    extraMonthly: string;
    lumpSumAmount: string;
    lumpSumMonth: string;
    annualStepUpPct: string;
    strategy: string;
    rateResetToggle: string;
    rateResetMonth: string;
    rateResetPct: string;
    dtiHeading: string;
    monthlyIncome: string;
    otherDebts: string;
    affordHeading: string;
    affordMaxEmi: string;
    showMonthlyTable: string;
    hideMonthlyTable: string;
    prevPage: string;
    nextPage: string;
  };
  outputs: {
    emi: string;
    totalInterest: string;
    totalPayment: string;
    effectiveCostPct: string;
    earPct: string;
    aprNominalPct: string;
    aprEffectivePct: string;
    netProceeds: string;
    totalFees: string;
    payoffDate: string;
    firstSplit: string;
    lastSplit: string;
    interestWord: string;
    principalWord: string;
    flatTitle: string;
    flatEmi: string;
    flatInterest: string;
    flatEquivRate: string;
    prepayCompareTitle: string;
    interestSaved: string;
    monthsSaved: string;
    newPayoff: string;
    finalEmi: string;
    dtiLabel: string;
    maxBorrowable: string;
    monthsToRepay: string;
    yearlyTitle: string;
    monthlyTitle: string;
    colMonth: string;
    colYear: string;
    colDate: string;
    colOpening: string;
    colEmi: string;
    colExtra: string;
    colInterest: string;
    colPrincipal: string;
    colClosing: string;
    colRate: string;
    aprNonConverged: string;
  };
  charts: {
    donutTitle: string;
    donutAria: string;
    donutCenter: string;
    lineTitle: string;
    lineAria: string;
    lineBase: string;
    linePrepay: string;
    lineX: string;
    lineY: string;
    barTitle: string;
    barAria: string;
    emptyChart: string;
  };
  errors: {
    invalidPrincipal: string;
    invalidRate: string;
    invalidTenure: string;
    feesExceedLoan: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionYearly: string;
    sectionMonthly: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface SavingsModernCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
  ];
  disclaimerNote: string;
  presetNote: string;
  solveOptions: Record<SavingsSolveFor, string>;
  interestTypes: Record<SavingsInterestType, string>;
  compoundFreqs: Record<SavingsCompoundFreq, string>;
  timings: Record<SavingsDepositTiming, string>;
  returnPresets: {
    savings: string;
    highYield: string;
    conservative: string;
    balanced: string;
  };
  labels: {
    singleMode: string;
    compareMode: string;
    goalName: string;
    currency: string;
    solveFor: string;
    goalAmount: string;
    currentSavings: string;
    monthlyDeposit: string;
    annualRatePct: string;
    interestType: string;
    compoundFreq: string;
    horizonYears: string;
    horizonMonths: string;
    startDate: string;
    inflationPct: string;
    inflationAdjustGoal: string;
    annualEscalationPct: string;
    depositTiming: string;
    lumpSumAmount: string;
    lumpSumMonth: string;
    taxDragPct: string;
    showMonthlyTable: string;
    hideMonthlyTable: string;
    prevPage: string;
    nextPage: string;
  };
  outputs: {
    primaryResult: string;
    goalAlreadyReached: string;
    finalNominal: string;
    finalReal: string;
    totalDeposits: string;
    totalInterest: string;
    effectiveGoal: string;
    effectiveYield: string;
    realReturn: string;
    completionDate: string;
    pctFromInterest: string;
    milestonesTitle: string;
    whatIfTitle: string;
    plus10Deposit: string;
    plus1Return: string;
    plus6Months: string;
    noSolution: string;
    colMonth: string;
    colDate: string;
    colDeposit: string;
    colInterest: string;
    colBalance: string;
    colRealBalance: string;
    colStart: string;
    colTarget: string;
    notReached: string;
  };
  charts: {
    lineTitle: string;
    lineAria: string;
    nominalSeries: string;
    realSeries: string;
    goalLine: string;
    lineX: string;
    lineY: string;
    barTitle: string;
    barAria: string;
    donutTitle: string;
    donutAria: string;
    donutCenter: string;
    emptyChart: string;
  };
  errors: {
    invalidGoal: string;
    invalidRate: string;
    invalidHorizon: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionMonthly: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ModernPhase2Bundle {
  loan: LoanModernCopy;
  savings: SavingsModernCopy;
}
