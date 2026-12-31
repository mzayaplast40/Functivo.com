import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type {
  ContributionMode,
  ContributionTiming,
  IncomeGoalMode,
  WithdrawalStrategy,
} from "@/lib/expansion/retirement401kConfig";
import type { IndexSourceMode, InflationMode } from "@/lib/expansion/inflationConfig";

export interface RetirementModernCopy {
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
  limitsNote: string;
  rmdNote: string;
  rothCatchUpNote: string;
  swrNote: string;
  contributionModes: Record<ContributionMode, string>;
  timings: Record<ContributionTiming, string>;
  withdrawalStrategies: Record<WithdrawalStrategy, string>;
  incomeGoalModes: Record<IncomeGoalMode, string>;
  matchPresets: {
    safeHarbor: string;
    halfUpTo6: string;
    fullUpTo4: string;
    none: string;
  };
  labels: {
    singleMode: string;
    compareMode: string;
    currency: string;
    planYear: string;
    currentAge: string;
    retirementAge: string;
    lifeExpectancy: string;
    currentBalance: string;
    annualSalary: string;
    salaryGrowthPct: string;
    contributionMode: string;
    contributionValue: string;
    payPeriodsPerYear: string;
    annualEscalationPct: string;
    escalationCapPct: string;
    rothSharePct: string;
    matchPreset: string;
    addMatchTier: string;
    removeTier: string;
    matchRatePct: string;
    salarySlicePct: string;
    profitSharingPct: string;
    vestingYears: string;
    yearsOfService: string;
    includeIra: string;
    iraContribution: string;
    requireRothCatchUp: string;
    rothCatchUpThreshold: string;
    indexLimits: string;
    limitIndexationPct: string;
    expectedReturnPct: string;
    expenseRatioPct: string;
    inflationPct: string;
    currentTaxPct: string;
    retirementTaxPct: string;
    timing: string;
    incomeGoalMode: string;
    incomeGoalValue: string;
    socialSecurity: string;
    socialSecurityAge: string;
    retirementReturnPct: string;
    withdrawalStrategy: string;
    withdrawalRatePct: string;
    showAccumTable: string;
    hideAccumTable: string;
    showDrawTable: string;
    hideDrawTable: string;
  };
  outputs: {
    projectedNominal: string;
    projectedReal: string;
    fundedRatio: string;
    sustainableAnnual: string;
    sustainableMonthly: string;
    totalEmployee: string;
    totalEmployer: string;
    totalGrowth: string;
    feeDragReal: string;
    balanceNoFees: string;
    cappedLoss: string;
    matchLeftOnTable: string;
    requiredNestEgg: string;
    surplus: string;
    shortfall: string;
    extraMonthlyNeeded: string;
    depletionAge: string;
    notDepleted: string;
    tradAfterTax: string;
    rothEquivalent: string;
    limitsCardTitle: string;
    electiveLimit: string;
    catchUpLimit: string;
    superCatchUpBadge: string;
    limit415c: string;
    netReturnLabel: string;
    realReturnLabel: string;
    colYear: string;
    colAge: string;
    colSalary: string;
    colEmployee: string;
    colEmployer: string;
    colCapFlag: string;
    colGrowth: string;
    colNominalBal: string;
    colRealBal: string;
    colWithdrawNom: string;
    colWithdrawReal: string;
    colSocSec: string;
    cappedYes: string;
    cappedNo: string;
  };
  charts: {
    lineTitle: string;
    lineAria: string;
    lineNominal: string;
    lineReal: string;
    lineX: string;
    lineY: string;
    barTitle: string;
    barAria: string;
    donutTitle: string;
    donutAria: string;
    donutCenter: string;
    donutStart: string;
    emptyChart: string;
  };
  errors: {
    invalidAge: string;
    invalidRetirementAge: string;
    invalidLifeExpectancy: string;
    invalidSalary: string;
    invalidBalance: string;
    invalidReturn: string;
    invalidWithdrawalRate: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionAccum: string;
    sectionDraw: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface InflationModernCopy {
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
  latestBadge: string;
  sourceNote: string;
  modes: Record<InflationMode, string>;
  indexSources: Record<IndexSourceMode, string>;
  labels: {
    singleMode: string;
    compareMode: string;
    currency: string;
    mode: string;
    indexSource: string;
    amount: string;
    startYear: string;
    endYear: string;
    customStartCpi: string;
    customEndCpi: string;
    assumedInflationPct: string;
    enableSecondPeriod: string;
    firstPeriodYears: string;
    secondPeriodRatePct: string;
    horizonYears: string;
    salaryRaisePct: string;
    nominalReturnPct: string;
    showTable: string;
    hideTable: string;
  };
  outputs: {
    adjustedValue: string;
    cumulativePct: string;
    avgAnnualPct: string;
    purchasingPowerPct: string;
    what100Buys: string;
    realValueRemaining: string;
    erodedAmount: string;
    doublingExact: string;
    doublingRule72: string;
    realReturnExact: string;
    realReturnApprox: string;
    salaryNeeded: string;
    salaryGap: string;
    deflationBadge: string;
    reverseBadge: string;
    yearsUnit: string;
    colYear: string;
    colCpi: string;
    colYearlyPct: string;
    colCumPct: string;
    colAdjusted: string;
    colPurchasingPower: string;
    colSalaryRaise: string;
  };
  charts: {
    lineTitle: string;
    lineAria: string;
    seriesAdjusted: string;
    seriesPower: string;
    lineX: string;
    lineY: string;
    barTitle: string;
    barAria: string;
    donutTitle: string;
    donutAria: string;
    donutCenter: string;
    donutReal: string;
    donutEroded: string;
    emptyChart: string;
  };
  errors: {
    invalidAmount: string;
    invalidCpi: string;
    invalidRate: string;
    dataUnavailable: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionRows: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ModernPhase3Bundle {
  retirement: RetirementModernCopy;
  inflation: InflationModernCopy;
}
