import type { ViralFaqItem } from "@/i18n/viral/types";
import type {
  PregnancyMethod,
  PregnancyMilestone,
  PregnancyValidationError,
} from "@/lib/viral/pregnancyMath";
import type { OvulationValidationError } from "@/lib/viral/ovulationMath";

export interface ViralPregnancyCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  disclaimer: string;
  providerOverrideNote: string;
  methodLabel: string;
  methods: Record<PregnancyMethod, string>;
  lmpDateLabel: string;
  conceptionDateLabel: string;
  ivfDateLabel: string;
  ultrasoundDateLabel: string;
  knownDueDateLabel: string;
  cycleLengthLabel: string;
  ivfTransferDayLabel: string;
  ivfDay3: string;
  ivfDay5: string;
  ultrasoundWeeksLabel: string;
  ultrasoundDaysLabel: string;
  rememberDatesLabel: string;
  rememberDatesHint: string;
  resetButton: string;
  exportIcsButton: string;
  copySummaryButton: string;
  copiedSummaryLabel: string;
  eddLabel: string;
  gestationalAgeLabel: string;
  weeksShort: string;
  daysShort: string;
  trimesterLabel: string;
  trimesterNames: Record<1 | 2 | 3, string>;
  daysRemainingLabel: string;
  daysPastDueLabel: string;
  progressLabel: string;
  estConceptionLabel: string;
  impliedLmpLabel: string;
  termMilestonesHeading: string;
  earlyTermLabel: string;
  fullTermLabel: string;
  earlyTermRange: string;
  fullTermRange: string;
  naegeleHeading: string;
  naegelePlus7: string;
  naegeleMinus3mPlus1y: string;
  naegeleCycleAdj: string;
  milestonesHeading: string;
  milestoneLabels: Record<PregnancyMilestone["key"], string>;
  milestoneReached: string;
  milestoneUpcoming: string;
  weekTableHeading: string;
  colWeek: string;
  colStartDate: string;
  colEndDate: string;
  colTrimester: string;
  colStatus: string;
  currentWeekBadge: string;
  exportCsvLabel: string;
  relatedHeading: string;
  errors: Record<PregnancyValidationError, string>;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralOvulationCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  disclaimer: string;
  notContraceptiveWarning: string;
  lastPeriodLabel: string;
  cycleLengthLabel: string;
  advancedLabel: string;
  lutealPhaseLabel: string;
  lutealPhaseHint: string;
  forecastCyclesLabel: string;
  rememberDatesLabel: string;
  rememberDatesHint: string;
  resetButton: string;
  exportIcsButton: string;
  copySummaryButton: string;
  copiedSummaryLabel: string;
  nextOvulationLabel: string;
  fertileWindowLabel: string;
  mostFertileLabel: string;
  nextPeriodLabel: string;
  eddIfConceiveLabel: string;
  countdownLabel: string;
  countdownToday: string;
  cycleDayPrefix: string;
  irregularTitle: string;
  irregularBody: string;
  calendarHeading: string;
  legendPeriod: string;
  legendFertile: string;
  legendPeak: string;
  legendOvulation: string;
  legendDueDate: string;
  todayLabel: string;
  forecastHeading: string;
  colCycle: string;
  colPeriodStart: string;
  colFertileWindow: string;
  colOvulation: string;
  colNextPeriod: string;
  colDueDate: string;
  exportCsvLabel: string;
  icsFertilePrefix: string;
  icsOvulationPrefix: string;
  icsPeriodPrefix: string;
  relatedHeading: string;
  errors: Record<OvulationValidationError, string>;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralPhase4Bundle {
  pregnancy: ViralPregnancyCopy;
  ovulation: ViralOvulationCopy;
}
