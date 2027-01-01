import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type {
  IqClassificationBandId,
  IqConverterInputMode,
  IqScaleOption,
  QuizDomainId,
  QuizQuestionMeta,
} from "@/lib/expansion/iqEstimatorConfig";
import type {
  AccountType,
  EarnersMode,
  ExpenseCategoryKey,
  IncomeType,
  JobVolatilityLevel,
  SolveForMode,
  TargetMonthsMode,
} from "@/lib/expansion/emergencyFundPlannerConfig";
import type {
  EmergencyValidationErrorCode,
  MilestoneEntry,
  TargetMonthsFactorRow,
} from "@/lib/expansion/emergencyFundPlannerMath";
import type { IqValidationErrorCode } from "@/lib/expansion/iqEstimatorMath";

export interface QuizItemLocalizedCopy {
  prompt: string;
  options: Record<string, string>;
  explanation: string;
}

export interface IqEstimatorModernCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  privacyNote: string;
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
  tabs: {
    converter: string;
    quiz: string;
    compare: string;
  };
  scaleNames: Record<IqScaleOption, string>;
  inputModes: Record<IqConverterInputMode, string>;
  bands: Record<
    IqClassificationBandId,
    {
      name: string;
      note: string;
    }
  >;
  domains: Record<QuizDomainId, string>;
  labels: {
    scaleTooltip: string;
    inputMode: string;
    inputValue: string;
    scaleSd: string;
    customMean: string;
    customSd: string;
    reliability: string;
    useCustomSem: string;
    customSem: string;
    flynnSectionTitle: string;
    flynnTooltip: string;
    yearsSinceNormed: string;
    flynnRatePerDecade: string;
    formulaCardTitle: string;
    bandsTableTitle: string;
    bellCurveTitle: string;
    bellCurveX: string;
    bellCurveY: string;
    bellCurveCurrent: string;
    bellCurveB: string;
    showDataTable: string;
    hideDataTable: string;
    quizTitle: string;
    quizSubtitle: string;
    quizSeed: string;
    newSeedRetake: string;
    enableTimer: string;
    timerLabel: string;
    questionProgress: string;
    submitQuiz: string;
    resetQuiz: string;
    pseudoNormSettings: string;
    pseudoNormMean: string;
    pseudoNormSd: string;
    quizSemInput: string;
    quizResultBadge: string;
    quizRangeNote: string;
    quizRelativePercentileNote: string;
    practiceEffectNote: string;
    domainChartTitle: string;
    answerReviewTitle: string;
    yourAnswer: string;
    correctAnswer: string;
    unanswered: string;
    clearSavedData: string;
    copySummary: string;
    copied: string;
    difficultyLabel: string;
    visualNoteRtl: string;
  };
  outputs: {
    estimatedRange: string;
    iqSelected: string;
    zScore: string;
    percentile: string;
    rarityUpper: string;
    rarityPrefix: string;
    ci95: string;
    bandLabel: string;
    iq15: string;
    iq16: string;
    iq24: string;
    tScore: string;
    stanine: string;
    sten: string;
    scaledScore: string;
    customScore: string;
    semDerived: string;
    flynnOffset: string;
    rawQuizScore: string;
    weightedQuizScore: string;
    timeUsed: string;
  };
  warnings: {
    outOfRange: string;
    flynnInformational: string;
  };
  errors: Record<IqValidationErrorCode, string>;
  quizItems: Record<QuizQuestionMeta["id"], QuizItemLocalizedCopy>;
  csv: {
    sectionMeta: string;
    sectionConverter: string;
    sectionQuiz: string;
    sectionCurve: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colQuestionId: string;
    colDomain: string;
    colDifficulty: string;
    colSelected: string;
    colCorrect: string;
    colResult: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface EmergencyFundModernCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  cfpbNote: string;
  fedShedNote: string;
  exampleRateNote: string;
  privacyNote: string;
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
  categories: Record<ExpenseCategoryKey, string>;
  accountTypes: Record<AccountType, string>;
  incomeTypes: Record<IncomeType, string>;
  earnersModes: Record<EarnersMode, string>;
  volatilityLevels: Record<JobVolatilityLevel, string>;
  ruleModes: Record<TargetMonthsMode, string>;
  solveModes: Record<SolveForMode, string>;
  factorLabels: Record<TargetMonthsFactorRow["key"], string>;
  milestoneLabels: Record<MilestoneEntry["key"], string>;
  abExamples: {
    stableVsFreelance: string;
    zeroVsTwoDependents: string;
    save300Vs500: string;
    zeroVs45Yield: string;
    leanVsCurrent: string;
    manual6VsRisk: string;
  };
  labels: {
    singleMode: string;
    compareMode: string;
    abExamplePrefix: string;
    currency: string;
    expensesSectionTitle: string;
    nonEssentialMonthly: string;
    nonEssentialHint: string;
    leanModeToggle: string;
    leanFactorPct: string;
    savingsSectionTitle: string;
    currentSavings: string;
    accountType: string;
    apyPct: string;
    inflationPct: string;
    profileSectionTitle: string;
    incomeType: string;
    earners: string;
    dependentsCount: string;
    debtObligations: string;
    homeownerNoReserve: string;
    coverageGap: string;
    jobVolatility: string;
    ruleSectionTitle: string;
    targetMonthsMode: string;
    manualMonths: string;
    editRuleWeights: string;
    unemploymentSectionTitle: string;
    unemploymentBenefit: string;
    unemploymentMonths: string;
    useCustomStarterGoal: string;
    customStarterGoal: string;
    goalSectionTitle: string;
    solveFor: string;
    desiredGoalMonths: string;
    monthlyContribution: string;
    whyThisNumberTitle: string;
    milestoneLadderTitle: string;
    growthChartTitle: string;
    growthChartX: string;
    growthChartY: string;
    targetLineLabel: string;
    expenseDonutTitle: string;
    coverageBarTitle: string;
    showDataTable: string;
    hideDataTable: string;
    clearSavedData: string;
    copySummary: string;
    copied: string;
    monthHeader: string;
    dateHeader: string;
    contribHeader: string;
    interestHeader: string;
    balanceHeader: string;
    targetHeader: string;
    fundedHeader: string;
    alreadyReached: string;
    notReached: string;
  };
  outputs: {
    targetMonths: string;
    baseTarget: string;
    inflatedTarget: string;
    currentCoverage: string;
    fundedPct: string;
    remainingGap: string;
    monthlyNeeded: string;
    monthsToGoal: string;
    totalInterest: string;
    runwayCurrent: string;
    runwayLean: string;
    essentialTotal: string;
    unemploymentOffset: string;
    starterGoal: string;
  };
  errors: Record<EmergencyValidationErrorCode, string>;
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionFactors: string;
    sectionProjection: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ModernPhase7Bundle {
  iqEstimator: IqEstimatorModernCopy;
  emergencyFund: EmergencyFundModernCopy;
}
