export interface FaqEntry {
  q: string;
  a: string;
}

export interface RoiCagrLocaleBundle {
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
    roiCagr: string;
    xirr: string;
    twr: string;
    compare: string;
  };
  sections: {
    singleInvestment: string;
    cashFlows: string;
    subPeriods: string;
    compare: string;
    results: string;
    charts: string;
    presets: string;
    targetTools: string;
  };
  labels: {
    currency: string;
    initialInvestment: string;
    endingValue: string;
    additionalCosts: string;
    dividendsIncome: string;
    periodMode: string;
    years: string;
    months: string;
    days: string;
    startDate: string;
    endDate: string;
    dayCount: string;
    inflationRate: string;
    targetValue: string;
    targetYears: string;
    targetCagr: string;
    cashFlowDate: string;
    cashFlowAmount: string;
    cashFlowNote: string;
    addRow: string;
    removeRow: string;
    pasteSpreadsheet: string;
    pastePlaceholder: string;
    importPasted: string;
    subPeriodName: string;
    subPeriodReturn: string;
    subPeriodMonths: string;
    addSubPeriod: string;
    copySummary: string;
    copied: string;
    clearSaved: string;
    scenarioA: string;
    scenarioB: string;
    copyAToB: string;
    reset: string;
    smoothCagrWarning: string;
    extrapolatedWarning: string;
    multipleIrrsWarning: string;
    twrExplainer: string;
    showDataTable: string;
    hideDataTable: string;
    planningDisclaimer: string;
    privacyNote: string;
    formulaNote: string;
  };
  options: {
    yearsMode: string;
    monthsMode: string;
    daysMode: string;
    datesMode: string;
    actual365: string;
    months12: string;
  };
  outputs: {
    roi: string;
    annualizedRoi: string;
    cagr: string;
    realCagr: string;
    moic: string;
    netGain: string;
    doublingTime: string;
    ruleOf72: string;
    xirr: string;
    twrCumulative: string;
    twrAnnualized: string;
    totalInvested: string;
    totalReceived: string;
    requiredCagr: string;
    requiredEndingValue: string;
    yearsSuffix: string;
    monthsSuffix: string;
    daysSuffix: string;
    notApplicable: string;
  };
  presets: {
    investmentAvsB: string;
    holding3Vs5: string;
    withVsWithoutFees: string;
    lumpVsMonthly: string;
    nominalVsReal: string;
  };
  charts: {
    trajectoryTitle: string;
    comparisonBarTitle: string;
    capitalDonutTitle: string;
    cagrPathSeries: string;
    realPathSeries: string;
    targetLine: string;
    metricRoi: string;
    metricCagr: string;
    metricXirr: string;
    metricTwr: string;
    initialCapitalSlice: string;
    contributionsSlice: string;
    growthSlice: string;
    xYears: string;
    yAmount: string;
    colYear: string;
    colImpliedValue: string;
    colRealValue: string;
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
    sectionCashFlows: string;
    sectionTrajectory: string;
  };
  errors: {
    invalidInitial: string;
    invalidFinal: string;
    invalidPeriod: string;
    insufficientFlows: string;
    noSignChange: string;
    noSolution: string;
    convergenceFailed: string;
  };
}

export interface CurrencyConverterLocaleBundle {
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
    convert: string;
    multiTarget: string;
    history: string;
    markupCheck: string;
    compare: string;
  };
  sections: {
    calculator: string;
    multiResults: string;
    historyStats: string;
    bankMarkup: string;
    charts: string;
    presets: string;
  };
  labels: {
    amount: string;
    fromCurrency: string;
    toCurrency: string;
    swap: string;
    modeDirection: string;
    sourceToTarget: string;
    targetToSource: string;
    targetNeeded: string;
    providerSpreadPct: string;
    fixedFee: string;
    offeredRate: string;
    ratesDateLabel: string;
    statusFresh: string;
    statusCached: string;
    statusOffline: string;
    statusManual: string;
    manualRate: string;
    useManualRate: string;
    searchCurrency: string;
    popularCurrencies: string;
    allCurrencies: string;
    sameCurrencyNotice: string;
    midMarketDisclaimer: string;
    financialDisclaimer: string;
    copyResult: string;
    copied: string;
    clearSaved: string;
    scenarioA: string;
    scenarioB: string;
    copyAToB: string;
    reset: string;
    manageMultiCurrencies: string;
    range7D: string;
    range1M: string;
    range3M: string;
    range1Y: string;
    range5Y: string;
  };
  outputs: {
    netReceived: string;
    sourceRequired: string;
    midMarketRate: string;
    inverseRate: string;
    grossValue: string;
    spreadFeeCost: string;
    effectiveRate: string;
    markupPct: string;
    extraCostTarget: string;
    extraCostSource: string;
    totalCostWithFee: string;
    historyMin: string;
    historyMax: string;
    historyAvg: string;
    historyChange: string;
    historyVolatility: string;
    noHistoryData: string;
  };
  presets: {
    eurVsGbp: string;
    usdVsJpySpread: string;
    sendVsReceive: string;
    bankVsMidMarket: string;
    travelVsRemittance: string;
  };
  charts: {
    historyTitle: string;
    scenarioALine: string;
    scenarioBLine: string;
    xDate: string;
    yRate: string;
    colCurrency: string;
    colRate: string;
    colConverted: string;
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
    sectionRates: string;
    sectionMulti: string;
    sectionHistory: string;
  };
  errors: {
    invalidAmount: string;
    unsupportedPair: string;
    networkError: string;
  };
}

export interface ModernPhase9Bundle {
  roiCagr: RoiCagrLocaleBundle;
  currencyConverter: CurrencyConverterLocaleBundle;
}
