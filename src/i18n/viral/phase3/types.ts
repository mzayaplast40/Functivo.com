import type { ViralFaqItem } from "@/i18n/viral/types";
import type {
  SleepAgeGroup,
  SleepErrorKey,
  SleepMode,
  SleepQualityTier,
} from "@/lib/viral/sleepMath";
import type {
  CupStandard,
  WaterAgeBand,
  WaterClimate,
  WaterIntensity,
  WaterLifeStage,
  WaterOutputUnit,
  WaterSex,
  WaterWeightUnit,
} from "@/lib/viral/waterConfig";
import type { WaterErrorKey } from "@/lib/viral/waterMath";

export interface ViralSleepCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  disclaimer: string;
  modeLabel: string;
  modes: Record<SleepMode, string>;
  wakeTimeLabel: string;
  bedTimeLabel: string;
  nowTimeLabel: string;
  fallAsleepLabel: string;
  cycleLengthLabel: string;
  advancedLabel: string;
  ageGroupLabel: string;
  ageGroups: Record<SleepAgeGroup, string>;
  timeFormatLabel: string;
  formatAuto: string;
  format12h: string;
  format24h: string;
  resultsHeading: string;
  cyclesUnit: string;
  totalSleepLabel: string;
  bestBadge: string;
  tiers: Record<SleepQualityTier, string>;
  under6hNotice: string;
  addToCalendar: string;
  timelineHeading: string;
  stageLegendNote: string;
  stageLight: string;
  stageDeep: string;
  stageRem: string;
  caffeineTitle: string;
  caffeineBody: string;
  consistencyTip: string;
  napHeading: string;
  powerNapLabel: string;
  fullNapLabel: string;
  ageTableHeading: string;
  colAgeGroup: string;
  colRecommended: string;
  relatedHeading: string;
  errors: Record<SleepErrorKey, string>;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralWaterCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  disclaimer: string;
  methodBadge: string;
  weightLabel: string;
  weightUnits: Record<WaterWeightUnit, string>;
  sexLabel: string;
  sexes: Record<WaterSex, string>;
  ageBandLabel: string;
  ageBands: Record<WaterAgeBand, string>;
  exerciseLabel: string;
  intensityLabel: string;
  intensities: Record<WaterIntensity, string>;
  climateLabel: string;
  climates: Record<WaterClimate, string>;
  highAltitudeLabel: string;
  lifeStageLabel: string;
  lifeStages: Record<WaterLifeStage, string>;
  caffeineCupsLabel: string;
  alcoholCupsLabel: string;
  bottleSizeLabel: string;
  cupStandardLabel: string;
  cupStandards: Record<CupStandard, string>;
  wakeUpLabel: string;
  hoursAwakeLabel: string;
  outputUnitLabel: string;
  outputUnits: Record<WaterOutputUnit, string>;
  targetDrinkLabel: string;
  totalFluidLabel: string;
  foodShareNote: string;
  nasemRefLabel: string;
  cautionTitle: string;
  cautionBody: string;
  alcoholHintLabel: string;
  caffeineNote: string;
  trackerHeading: string;
  loggedTodayLabel: string;
  remainingLabel: string;
  streakLabel: string;
  daysUnit: string;
  customAddLabel: string;
  addButton: string;
  undoButton: string;
  clearDayButton: string;
  chartHeading: string;
  partBase: string;
  partExercise: string;
  partClimate: string;
  partAltitude: string;
  partLifeStage: string;
  scheduleHeading: string;
  colTime: string;
  colSipAmount: string;
  colCumulative: string;
  reminderHeading: string;
  enableReminders: string;
  disableReminders: string;
  reminderActive: string;
  reminderDenied: string;
  reminderUnsupported: string;
  relatedHeading: string;
  errors: Record<WaterErrorKey, string>;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralPhase3Bundle {
  sleep: ViralSleepCopy;
  water: ViralWaterCopy;
}
