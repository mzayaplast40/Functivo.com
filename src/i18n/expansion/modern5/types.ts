import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type { AngleMode, NumberFormatMode } from "@/lib/expansion/mathConfig";
import type {
  BinRule,
  NormalQueryType,
  QuantileMethod,
  StatsInputFormat,
  StatsVarianceMode,
  TailAlternative,
  TwoSampleTestType,
} from "@/lib/expansion/statsConfig";

export interface ScientificModernCopy {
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
  trigSnapNote: string;
  randomNote: string;
  doubleFallbackNote: string;
  exact2019Label: string;
  measuredUncertLabel: string;
  angleModes: Record<AngleMode, string>;
  numberFormats: Record<NumberFormatMode, string>;
  labels: {
    singleMode: string;
    compareMode: string;
    expression: string;
    evaluate: string;
    clear: string;
    backspace: string;
    shift2nd: string;
    angleMode: string;
    highPrecision: string;
    cleanFloat: string;
    numberFormat: string;
    fixedDecimals: string;
    copyResult: string;
    copied: string;
    preview: string;
    result: string;
    exactFactorial: string;
    siConstants: string;
    functionsRef: string;
    memoryVars: string;
    historyTape: string;
    clearHistory: string;
    noHistory: string;
    noVars: string;
    plotterTitle: string;
    plotExprA: string;
    plotExprB: string;
    xMin: string;
    xMax: string;
    samples: string;
    derivAtX: string;
    integralBounds: string;
    rootsLabel: string;
    noRoots: string;
    derivativeLabel: string;
    integralLabel: string;
    discontinuityNote: string;
    showTable: string;
    hideTable: string;
    plotXCol: string;
    plotYACol: string;
    plotYBCol: string;
    keypadGroupAria: string;
    shiftAria: string;
    evalAria: string;
  };
  errors: {
    emptyExpr: string;
    exprTooLong: string;
    syntaxError: string;
    recursionLimit: string;
    divisionByZero: string;
    domainError: string;
    unknownIdent: string;
    wrongArgCount: string;
    overflowError: string;
  };
  charts: {
    plotTitle: string;
    plotAria: string;
    xAxis: string;
    yAxis: string;
    emptyPlot: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionHistory: string;
    sectionPlot: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface StatisticsModernCopy {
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
  quantileNote: string;
  skewKurtNote: string;
  formats: Record<StatsInputFormat, string>;
  varianceModes: Record<StatsVarianceMode, string>;
  quantileMethods: Record<QuantileMethod, string>;
  binRules: Record<BinRule, string>;
  twoSampleTypes: Record<TwoSampleTestType, string>;
  tailAlts: Record<TailAlternative, string>;
  normalQueries: Record<NormalQueryType, string>;
  labels: {
    singleMode: string;
    compareMode: string;
    rawData: string;
    dataPlaceholder: string;
    uploadFile: string;
    inputFormat: string;
    varianceMode: string;
    quantileMethod: string;
    customPct: string;
    trimPct: string;
    binRule: string;
    manualBins: string;
    ciLevel: string;
    knownSigmaToggle: string;
    knownSigma: string;
    mu0Label: string;
    altLabel: string;
    twoSampleLabel: string;
    normalMean: string;
    normalSd: string;
    normalQuery: string;
    normalX1: string;
    normalX2: string;
    normalProb: string;
    predictXLabel: string;
    chiObsLabel: string;
    chiExpLabel: string;
    presetDefault: string;
    presetTwoFour: string;
    presetLargeOffset: string;
    presetTwoCol: string;
    presetFreq: string;
    showWorkTable: string;
    hideWorkTable: string;
    testChooserTitle: string;
  };
  parseSummary: {
    parsedCount: string;
    ignoredTokens: string;
    truncatedNotice: string;
  };
  outputs: {
    n: string;
    sum: string;
    min: string;
    max: string;
    range: string;
    mean: string;
    geoMean: string;
    harmMean: string;
    median: string;
    mode: string;
    trimmedMean: string;
    variance: string;
    sd: string;
    sampleSd: string;
    popSd: string;
    se: string;
    cv: string;
    madMedian: string;
    madMean: string;
    skewness: string;
    kurtosis: string;
    q1: string;
    q3: string;
    iqr: string;
    customPercentile: string;
    tukeyFences: string;
    iqrOutliers: string;
    zOutliers: string;
    none: string;
    unavailableNonPos: string;
    unavailableWeighted: string;
    ciHeading: string;
    ciTemplate: string;
    oneSampleHeading: string;
    oneSampleTemplate: string;
    twoSampleHeading: string;
    twoSampleTemplate: string;
    fTestLabel: string;
    normalHeading: string;
    normalProbResult: string;
    normalInvResult: string;
    regressionHeading: string;
    regEquation: string;
    regR2: string;
    regSe: string;
    regSlopeTest: string;
    regSpearman: string;
    regPred: string;
    chiHeading: string;
    chiTemplate: string;
    workIndex: string;
    workValue: string;
    workDev: string;
    workSqDev: string;
  };
  testChooser: {
    oneCol: string;
    twoGroup: string;
    paired: string;
    corr: string;
    counts: string;
  };
  errors: {
    needData: string;
    needTwo: string;
    needTwoPerGroup: string;
    zeroVariance: string;
    unequalLength: string;
    needThree: string;
    constantX: string;
    mismatch: string;
    badExpected: string;
  };
  charts: {
    histTitle: string;
    histAria: string;
    histCount: string;
    histNormal: string;
    fiveNumTitle: string;
    fiveNumAria: string;
    bellTitle: string;
    bellAria: string;
    bellX: string;
    bellY: string;
    scatterTitle: string;
    scatterAria: string;
    scatterPoints: string;
    regLine: string;
    residualTitle: string;
    residualAria: string;
    freqTitle: string;
    freqAria: string;
    emptyChart: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionQuantiles: string;
    sectionTests: string;
    sectionRegression: string;
    sectionHistogram: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ModernPhase5Bundle {
  scientific: ScientificModernCopy;
  statistics: StatisticsModernCopy;
}
