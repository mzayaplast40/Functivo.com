export interface TdeeFaqItem {
  q: string;
  a: string;
}

export interface TdeeLocaleBundle {
  navName: string;
  title: string;
  badge: string;
  heading: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  longSeoDesc: string;
  disclaimer: string;
  howToTitle: string;
  howToSteps: string[];
  faqTitle: string;
  faqs: TdeeFaqItem[];

  // Clinical hard block
  hardBlockTitle: string;
  hardBlockBody: string;
  hardBlockReasons: {
    AGE_UNDER_18: string;
    PREGNANCY_BLOCK: string;
    BREASTFEEDING_BLOCK: string;
    ED_HISTORY_BLOCK: string;
  };
  hardBlockGuidance: string;

  // Tabs & Global Actions
  tabOverview: string;
  tabActivityGoal: string;
  tabMacrosHydration: string;
  tabWhatIf: string;
  tabCompare: string;
  tabInsights: string;

  saveLocalBtn: string;
  clearLocalBtn: string;
  localSavedNote: string;
  exportCsvBtn: string;
  copyShareBtn: string;
  copiedToast: string;
  resetAllBtn: string;

  // Profile & Body Composition
  profileHeading: string;
  unitSystemLabel: string;
  unitMetric: string;
  unitImperial: string;
  sexLabel: string;
  sexMale: string;
  sexFemale: string;
  ageLabel: string;
  heightCmLabel: string;
  heightFtLabel: string;
  heightInLabel: string;
  weightKgLabel: string;
  weightLbLabel: string;
  bodyFatLabel: string;
  bodyFatUnknownHint: string;
  estimateBfBtn: string;
  deurenbergNote: string;
  leanMassOverrideLabel: string;
  sleepHoursLabel: string;
  trainingStatusLabel: string;
  trainingStatuses: {
    sedentary: string;
    novice: string;
    intermediate: string;
    advanced: string;
  };
  bmrEquationLabel: string;
  bmrEquations: {
    mifflin: string;
    harrisRevised: string;
    harrisOriginal: string;
    katch: string;
    cunningham: string;
  };
  bmrRequiresBfTooltip: string;
  bmrComparisonTitle: string;
  specialConditionsLabel: string;
  condPregnant: string;
  condBreastfeeding: string;
  condEdHistory: string;
  condMedical: string;
  condMedicalNote: string;

  // Activity & Calibration
  activityHeading: string;
  occupationLabel: string;
  occupations: {
    desk: string;
    light: string;
    moderate: string;
    heavy: string;
  };
  dailyStepsLabel: string;
  exercisesHeading: string;
  addExerciseBtn: string;
  removeLabel: string;
  exerciseTypeLabel: string;
  exerciseMetLabel: string;
  exerciseMinLabel: string;
  exerciseSessLabel: string;
  exerciseResistanceLabel: string;
  exercisePresets: Record<string, string>;
  calibrateHeading: string;
  calibrateDesc: string;
  calibrateIntakeLabel: string;
  calibrateStartWLabel: string;
  calibrateEndWLabel: string;
  calibrateDaysLabel: string;
  calibrateResultLabel: string;

  // Goal & Solvers
  goalHeading: string;
  goalModes: {
    lose: string;
    maintain: string;
    recomp: string;
    gain: string;
  };
  targetModeLabel: string;
  targetModes: {
    rate: string;
    targetWeight: string;
    targetBodyFat: string;
  };
  dailyDeltaLabel: string;
  targetWeightLabel: string;
  targetBfLabel: string;
  horizonWeeksLabel: string;
  adherenceLabel: string;
  weekendDeltaLabel: string;
  solveTargetBtn: string;
  solverResultTitle: string;
  solvedIntakeLabel: string;
  minSafeWeeksLabel: string;
  minSafeFloorBadge: string;

  // KPIs
  kpiTdee: string;
  kpiTdeeBand: string;
  kpiBmr: string;
  kpiPlannedIntake: string;
  kpiEndWeight: string;
  kpiWeightRange: string;
  kpiFatChange: string;
  kpiLeanChange: string;
  kpiEndBf: string;
  kpiProtein: string;
  kpiCarbs: string;
  kpiFat: string;
  kpiFiber: string;
  kpiWater: string;

  // Macros, Cycling, Hydration, Creatine
  macrosHeading: string;
  macroPresetLabel: string;
  macroPresets: {
    balanced: string;
    highProtein: string;
    athletic: string;
    lowerCarb: string;
    custom: string;
  };
  proteinPctLabel: string;
  carbPctLabel: string;
  fatPctLabel: string;
  useProteinAnchorLabel: string;
  proteinPerKgLabel: string;
  anchorLeanLabel: string;
  fatFloorLabel: string;
  carbConflictAlert: string;
  cyclingBoostLabel: string;
  cyclingTitle: string;
  cyclingTrainDay: string;
  cyclingRestDay: string;
  cyclingWeeklyAvg: string;
  mealsPerDayLabel: string;
  mealTimingTitle: string;
  mealPre: string;
  mealPost: string;
  mealOther: string;
  hydrationHeading: string;
  sweatRateLabel: string;
  hotClimateLabel: string;
  hydrationBaseline: string;
  hydrationExercise: string;
  hydrationClimate: string;
  hydrationTotal: string;
  sodiumNote: string;
  creatineTitle: string;
  creatineDesc: string;

  // Charts & Data Table
  chartTrajectoryTitle: string;
  chartTrajectorySubtitle: string;
  chartTdeeBreakdownTitle: string;
  chartCyclingTitle: string;
  chartTornadoTitle: string;
  chartViewTableBtn: string;
  chartViewSvgBtn: string;
  legendMedianWeight: string;
  legendUncertaintyBand: string;
  legendFatMass: string;
  legendLeanMass: string;
  legendBaselineGhost: string;
  colWeek: string;
  colDay: string;
  colWeight: string;
  colFatMass: string;
  colLeanMass: string;
  colBodyFatPct: string;
  colBmr: string;
  colTdee: string;
  colIntake: string;
  colBalance: string;
  colAt: string;
  colProtein: string;
  colCarbs: string;
  colFat: string;
  colFiber: string;
  colWater: string;

  // What-If & Compare
  whatIfHeading: string;
  whatIfSubtitle: string;
  whatIfResetBtn: string;
  compareHeading: string;
  compareScenarioA: string;
  compareScenarioB: string;
  compareCopyAtoB: string;
  compareResetB: string;
  comparePresetAggressive: string;
  comparePresetRecomp: string;
  compareMetricCol: string;
  compareDeltaCol: string;
  sensitivityDrivers: {
    intake: string;
    adherence: string;
    steps: string;
    exercise: string;
    sleep: string;
    partition: string;
  };

  // Insights & Warnings
  insightsHeading: string;
  insightsEmpty: string;
  insightTemplates: Record<
    string,
    { title: string; body: string }
  >;
  validationLabels: Record<string, string>;
}
