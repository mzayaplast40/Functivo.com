import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { CaffeinePresetId, HalfLifePresetId } from "@/lib/expansion/caffeineIntakeConfig";
import type { SleepImpactLevel } from "@/lib/expansion/caffeineIntakeMath";
import type { InclineId, SexFactorId, WalkingPaceId } from "@/lib/expansion/stepsCaloriesConfig";

export interface ScenarioSharedCopy {
  compareTitle: string;
  aLabel: string;
  bLabel: string;
  copyAToB: string;
  reset: string;
  deltaTitle: string;
  metricCol: string;
  deltaCol: string;
  pctCol: string;
  statusCol: string;
  better: string;
  worse: string;
  same: string;
  exportCsv: string;
  share: string;
  copied: string;
}

export interface CaffeineIntakeCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  keywords: string[];
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  disclaimer: string;
  metabolismNote: string;
  sleepResearchNote: string;
  presets: Record<Exclude<CaffeinePresetId, "custom">, string>;
  customLabel: string;
  halfLifePresets: Record<HalfLifePresetId, string>;
  sleepImpactLabels: Record<SleepImpactLevel, string>;
  labels: {
    dosesHeading: string;
    addDose: string;
    removeDose: string;
    doseName: string;
    doseMg: string;
    doseTime: string;
    halfLife: string;
    bedtime: string;
    threshold: string;
    absorptionLag: string;
    absorptionLagDuration: string;
    weightOptional: string;
    weightUnitKg: string;
    weightUnitLb: string;
    cutoffDoseRef: string;
    singleMode: string;
    compareMode: string;
    noDoses: string;
  };
  placeholders: {
    doseName: string;
    weight: string;
  };
  outputs: {
    totalDaily: string;
    fdaLimit: string;
    fdaOverWarning: string;
    fdaWithinLimit: string;
    mgPerKg: string;
    atBedtime: string;
    sleepImpact: string;
    peakLevel: string;
    latestSafeCutoff: string;
    cutoffAnytime: string;
    dayBeforeSuffix: string;
    nextDaySuffix: string;
    clearanceTime: string;
    clearanceImmediate: string;
  };
  charts: {
    curveTitle: string;
    curveAria: string;
    curveX: string;
    curveY: string;
    thresholdLine: string;
    bedtimeLine: string;
    contribTitle: string;
    contribAria: string;
    emptyChart: string;
  };
  errors: {
    invalidMg: string;
    invalidTime: string;
    invalidHalfLife: string;
    invalidThreshold: string;
    invalidWeight: string;
    maxDosesReached: string;
  };
  csv: {
    sectionMeta: string;
    sectionInputs: string;
    sectionSummary: string;
    sectionDelta: string;
    sectionSeries: string;
    sectionDoses: string;
    colScenario: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colHour: string;
    colActiveMgA: string;
    colActiveMgB: string;
    colDrink: string;
    colDoseMg: string;
    colTime: string;
    colBedtimeRemMg: string;
  };
  shared: ScenarioSharedCopy;
}

export interface StepsCaloriesCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  keywords: string[];
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  disclaimer: string;
  formulaNote: string;
  paceLabels: Record<WalkingPaceId, string>;
  inclineLabels: Record<InclineId, string>;
  sexLabels: Record<SexFactorId, string>;
  labels: {
    steps: string;
    dailyGoal: string;
    unitMetric: string;
    unitImperial: string;
    weight: string;
    height: string;
    heightFt: string;
    heightIn: string;
    sex: string;
    age: string;
    pace: string;
    customSpeed: string;
    strideOverride: string;
    customStride: string;
    incline: string;
    singleMode: string;
    compareMode: string;
    unitKg: string;
    unitLb: string;
    unitCm: string;
    unitIn: string;
    unitKm: string;
    unitMi: string;
    unitKmh: string;
    unitMph: string;
    unitKcal: string;
    unitMin: string;
    unitHrs: string;
  };
  outputs: {
    grossCalories: string;
    netCalories: string;
    distance: string;
    activeTime: string;
    strideLength: string;
    kcalPer1000: string;
    effectiveMet: string;
    goalProgress: string;
    goalReached: string;
    weeklyProj: string;
    monthlyProj: string;
    yearlyProj: string;
    fatLossEquiv: string;
  };
  charts: {
    ladderTitle: string;
    ladderAria: string;
    ladderX: string;
    ladderY: string;
    weeklyTitle: string;
    weeklyAria: string;
    dayPrefix: string;
    emptyChart: string;
  };
  errors: {
    invalidSteps: string;
    invalidGoal: string;
    invalidWeight: string;
    invalidHeight: string;
    invalidAge: string;
    invalidSpeed: string;
    invalidStride: string;
  };
  csv: {
    sectionMeta: string;
    sectionInputs: string;
    sectionSummary: string;
    sectionDelta: string;
    sectionLadder: string;
    sectionWeekly: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colSteps: string;
    colDistKmA: string;
    colGrossA: string;
    colNetA: string;
    colGrossB: string;
    colNetB: string;
    colDay: string;
  };
  shared: ScenarioSharedCopy;
}

export interface ExpansionPhase6Bundle {
  caffeineIntake: CaffeineIntakeCopy;
  stepsCalories: StepsCaloriesCopy;
}
