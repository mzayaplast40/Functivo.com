import type {
  AssetCategoryKey,
  LiabilityCategoryKey,
  ScfAgeBandKey,
} from "@/lib/expansion/netWorthConfig";
import type { NetWorthValidationError } from "@/lib/expansion/netWorthMath";
import type { HysaValidationError } from "@/lib/expansion/highYieldSavingsMath";

export interface FaqEntry {
  q: string;
  a: string;
}

export interface NetWorthLocaleBundle {
  navName: string;
  shortDesc: string;
  seoTitle: string;
  seoDescription: string;
  badge: string;
  heading: string;
  subtitle: string;
  longSeoDesc: string;
  howToTitle: string;
  howToSteps: readonly string[];
  faqTitle: string;
  faqs: readonly FaqEntry[];
  tabs: {
    balanceSheet: string;
    projection: string;
    compare: string;
  };
  sections: {
    assets: string;
    liabilities: string;
    profileAndProjection: string;
    keyRatios: string;
    benchmark: string;
    driversAndTables: string;
    charts: string;
    presets: string;
  };
  labels: {
    currency: string;
    rowName: string;
    category: string;
    amount: string;
    annualGrowth: string;
    annualRate: string;
    monthlyPayment: string;
    include: string;
    liquidFlag: string;
    shortTerm: string;
    longTerm: string;
    addAsset: string;
    addLiability: string;
    remove: string;
    age: string;
    annualGrossIncome: string;
    monthlyExpenses: string;
    homeowner: string;
    showBenchmark: string;
    useCustomBenchmark: string;
    customBenchmarkAmount: string;
    projectionYears: string;
    inflationRate: string;
    monthlyContribution: string;
    contributionTarget: string;
    goalNetWorth: string;
    showRealDollars: string;
    showDataTable: string;
    hideDataTable: string;
    copySummary: string;
    copied: string;
    clearSaved: string;
    scenarioA: string;
    scenarioB: string;
    copyAToB: string;
    reset: string;
    exampleAssumptions: string;
    volatileTag: string;
    illiquidTag: string;
    depreciatingTag: string;
    negativeBadge: string;
    positiveBadge: string;
    privacyNote: string;
    planningDisclaimer: string;
    formulaNote: string;
  };
  assetCategories: Record<AssetCategoryKey, string>;
  liabilityCategories: Record<LiabilityCategoryKey, string>;
  ageBands: Record<ScfAgeBandKey, string>;
  outputs: {
    netWorth: string;
    totalAssets: string;
    totalLiabilities: string;
    liquidNetWorth: string;
    liquidAssets: string;
    shortTermLiabilities: string;
    debtToAsset: string;
    debtToIncome: string;
    liquidityRunway: string;
    investableShare: string;
    homeEquity: string;
    fireCoverage: string;
    topAssets: string;
    topLiabilities: string;
    shareOfTotal: string;
    yearsSuffix: string;
    monthsSuffix: string;
    aboveMedianBy: string;
    belowMedianBy: string;
    atMedian: string;
    scfMeanLabel: string;
    zeroCrossing: string;
    goalReached: string;
    notInHorizon: string;
    fireRuleNote: string;
  };
  benchmarkNotes: {
    usOnlyNote: string;
    skewCaution: string;
    sourceLabel: string;
  };
  presets: {
    nowVsPayCard: string;
    keepVsSellCar: string;
    investVsMortgage: string;
    growth5Vs7: string;
    currentVsBuyHome: string;
  };
  charts: {
    assetDonutTitle: string;
    liabilityDonutTitle: string;
    balanceVsMedianTitle: string;
    projectionLineTitle: string;
    yAmount: string;
    xYears: string;
    nominalSeries: string;
    realSeries: string;
    assetsBar: string;
    liabilitiesBar: string;
    netWorthBar: string;
    ageMedianBar: string;
    yourNetWorthBar: string;
    scenarioALine: string;
    scenarioBLine: string;
    colYear: string;
    colNominalAssets: string;
    colNominalLiabilities: string;
    colNominalNetWorth: string;
    colRealNetWorth: string;
  };
  compare: {
    title: string;
    deltaTitle: string;
    metricCol: string;
    deltaCol: string;
    pctCol: string;
    statusCol: string;
    better: string;
    worse: string;
    same: string;
  };
  csv: {
    exportLabel: string;
    sectionSummary: string;
    sectionRows: string;
    sectionProjection: string;
    colScenario: string;
    colType: string;
    colName: string;
    colCategory: string;
    colAmount: string;
    colIncluded: string;
    colLiquid: string;
    colRate: string;
    colPayment: string;
  };
  warnings: {
    negativeAmortization: string;
  };
  errors: Record<NetWorthValidationError, string>;
}

export interface HighYieldSavingsLocaleBundle {
  navName: string;
  shortDesc: string;
  seoTitle: string;
  seoDescription: string;
  badge: string;
  heading: string;
  subtitle: string;
  longSeoDesc: string;
  howToTitle: string;
  howToSteps: readonly string[];
  faqTitle: string;
  faqs: readonly FaqEntry[];
  tabs: {
    calculator: string;
    fdicHelper: string;
    compare: string;
  };
  sections: {
    depositsAndHorizon: string;
    ratesAndSchedule: string;
    taxesFeesInsurance: string;
    accountComparison: string;
    charts: string;
    milestones: string;
    presets: string;
  };
  labels: {
    currency: string;
    initialDeposit: string;
    recurringDeposit: string;
    contributionFrequency: string;
    contributionTiming: string;
    annualIncreasePct: string;
    oneTimeMonth: string;
    oneTimeAmount: string;
    horizonYears: string;
    solveMode: string;
    targetBalance: string;
    rateMode: string;
    compounding: string;
    myRatePct: string;
    competitorRatePct: string;
    nationalAvgRatePct: string;
    rateShockPct: string;
    rateScheduleTitle: string;
    enableStep: string;
    afterMonth: string;
    newRatePct: string;
    useTieredRates: string;
    minBalance: string;
    tierRatePct: string;
    marginalTaxPct: string;
    inflationPct: string;
    monthlyFee: string;
    insuranceLimit: string;
    apyTooltip: string;
    exampleRatesNote: string;
    taxNote: string;
    insuranceNote: string;
    planningDisclaimer: string;
    privacyNote: string;
    showDataTable: string;
    hideDataTable: string;
    copySummary: string;
    copied: string;
    clearSaved: string;
    scenarioA: string;
    scenarioB: string;
    copyAToB: string;
    reset: string;
  };
  options: {
    weekly: string;
    biweekly: string;
    monthly: string;
    yearly: string;
    startOfPeriod: string;
    endOfPeriod: string;
    solveBalance: string;
    solveTimeToTarget: string;
    apy: string;
    apr: string;
    daily: string;
    quarterly: string;
    annually: string;
  };
  outputs: {
    finalNominal: string;
    finalAfterTax: string;
    finalReal: string;
    totalDeposits: string;
    totalInterestPreTax: string;
    totalTaxPaid: string;
    totalInterestAfterTax: string;
    totalFeesPaid: string;
    effectiveRealizedYield: string;
    extraVsCompetitor: string;
    extraVsNationalAvg: string;
    ruleOf72: string;
    exactDoubling: string;
    timeToTargetSim: string;
    closedFormMonths: string;
    insuredAmount: string;
    uninsuredAmount: string;
    insuranceSafe: string;
    insuranceWarning: string;
    withdrawalWarning: string;
    myAccountCol: string;
    competitorCol: string;
    nationalAvgCol: string;
    effectiveApyCol: string;
    yearCol: string;
    notReached: string;
    yearsSuffix: string;
    monthsSuffix: string;
  };
  fdicHelper: {
    title: string;
    subtitle: string;
    principal: string;
    interestEarned: string;
    daysInTerm: string;
    computedApy: string;
    formulaText: string;
    applyToMyRate: string;
  };
  presets: {
    hysaVsNational: string;
    fixedVsFalling: string;
    monthly300Vs500: string;
    withVsWithoutDrag: string;
    startNowVsWait6M: string;
  };
  charts: {
    growthLineTitle: string;
    yearlyBarsTitle: string;
    sourceDonutTitle: string;
    myAccountLine: string;
    competitorLine: string;
    nationalAvgLine: string;
    depositsOnlyLine: string;
    realBalanceLine: string;
    depositsBar: string;
    interestBar: string;
    initialSlice: string;
    depositsSlice: string;
    interestSlice: string;
    taxSlice: string;
    xMonths: string;
    yBalance: string;
    colMonth: string;
    colRatePct: string;
    colDeposit: string;
    colInterest: string;
    colTax: string;
    colBalanceAfterTax: string;
    colRealBalance: string;
  };
  compare: {
    title: string;
    deltaTitle: string;
    metricCol: string;
    deltaCol: string;
    pctCol: string;
    statusCol: string;
    better: string;
    worse: string;
    same: string;
  };
  csv: {
    exportLabel: string;
    sectionSummary: string;
    sectionAccounts: string;
    sectionSchedule: string;
  };
  errors: Record<HysaValidationError, string>;
}

export interface ModernPhase8Bundle {
  netWorth: NetWorthLocaleBundle;
  highYieldSavings: HighYieldSavingsLocaleBundle;
}
