import type {
  AgeValidationError,
  ChineseZodiacKey,
  GenerationKey,
  MilestoneKey,
  ZodiacSignKey,
} from "@/lib/viral/ageMath";
import type { PercentErrorKey, PercentMode } from "@/lib/viral/percentMath";
import type { ViralSlotKey } from "@/lib/viralDailyCalculators";

export interface ViralFaqItem {
  q: string;
  a: string;
}

export interface ViralSlotCopy {
  title: string;
  shortDesc: string;
}

export interface ViralLocaleBundle {
  section: {
    navLabel: string;
    heroEyebrow: string;
    title: string;
    subtitle: string;
    seoTitle: string;
    seoDescription: string;
    liveHeading: string;
    liveCountLabel: string;
    roadmapHeading: string;
    roadmapSubtitle: string;
    openCalculator: string;
    comingSoon: string;
    badgePopular: string;
    badgeNew: string;
    badgeEnhanced: string;
    badgeComingSoon: string;
    mergedBannerTitle: string;
    mergedBannerBody: string;
    slots: Record<ViralSlotKey, ViralSlotCopy>;
  };
  shared: {
    copy: string;
    copied: string;
    share: string;
    shareSuccess: string;
    reset: string;
    exportCsv: string;
    howToTitle: string;
    faqTitle: string;
    formulaTitle: string;
    exampleTitle: string;
    historyTitle: string;
    clearHistory: string;
    noHistory: string;
    years: string;
    months: string;
    weeks: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  age: {
    title: string;
    subtitle: string;
    seoTitle: string;
    seoDescription: string;
    dobLabel: string;
    targetDateLabel: string;
    useToday: string;
    compareToggle: string;
    personALabel: string;
    personBLabel: string;
    leapPolicyLabel: string;
    leapFeb28: string;
    leapMar1: string;
    leapExplain: string;
    exactAgeLabel: string;
    totalsHeading: string;
    nextBirthdayHeading: string;
    birthdayTodayTitle: string;
    birthdayTodayBody: string;
    turningAgeLabel: string;
    observedNote: string;
    extrasHeading: string;
    birthWeekdayLabel: string;
    zodiacLabel: string;
    chineseZodiacLabel: string;
    generationLabel: string;
    milestonesHeading: string;
    milestoneColumn: string;
    dateColumn: string;
    statusColumn: string;
    reached: string;
    upcoming: string;
    inDays: string;
    daysAgo: string;
    compareHeading: string;
    olderPersonA: string;
    olderPersonB: string;
    sameAge: string;
    diffLabel: string;
    shareCardLabel: string;
    errors: Record<AgeValidationError, string>;
    zodiacNames: Record<ZodiacSignKey, string>;
    chineseZodiacNames: Record<ChineseZodiacKey, string>;
    generationNames: Record<GenerationKey, string>;
    milestoneNames: Record<MilestoneKey, string>;
    howToSteps: readonly [string, string, string, string, string];
    workedExample: string;
    faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
  };
  percent: {
    title: string;
    subtitle: string;
    seoTitle: string;
    seoDescription: string;
    modeLabels: Record<PercentMode, string>;
    labelPercentX: string;
    labelNumberY: string;
    labelPartX: string;
    labelWholeY: string;
    labelOldValue: string;
    labelNewValue: string;
    labelBaseValue: string;
    labelChangePct: string;
    labelOriginalPrice: string;
    labelFinalPrice: string;
    labelDiscount1: string;
    labelDiscount2: string;
    labelDiscount3Optional: string;
    labelTaxPct: string;
    addOp: string;
    subOp: string;
    quickChipsLabel: string;
    resultLabel: string;
    stepByStepTitle: string;
    stackedStepTitle: string;
    colStep: string;
    colDiscount: string;
    colBefore: string;
    colSaved: string;
    colAfter: string;
    buyXGetYHeading: string;
    buyQtyLabel: string;
    freeQtyLabel: string;
    directionIncrease: string;
    directionDecrease: string;
    directionUnchanged: string;
    secondaryLabels: {
      savings: string;
      effectiveDiscount: string;
      taxAmount: string;
      priceAfterDiscount: string;
      originalPrice: string;
      difference: string;
      direction: string;
      multiplier: string;
      sumNaive: string;
      savedExtra: string;
      buyGetEffectivePct: string;
      unitPrice: string;
      totalUnits: string;
      totalPaidBundle: string;
    };
    barLabels: {
      final: string;
      savings: string;
      tax: string;
    };
    errors: Record<PercentErrorKey, string>;
    howToSteps: readonly [string, string, string, string, string];
    workedExample: string;
    faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
  };
}
