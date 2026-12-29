export type ViralSlotStatus = "live" | "coming-soon";
export type ViralBadge = "popular" | "new" | "enhanced" | "comingSoon";

export type ViralSlotKey =
  | "ageBirthday"
  | "percentageDiscount"
  | "sleepCycle"
  | "tipBillSplitter"
  | "pregnancyDueDate"
  | "gpaCalculator"
  | "timezonePlanner"
  | "aspectRatio"
  | "businessDays"
  | "productMargin"
  | "bmiBodyFat"
  | "calorieDeficit"
  | "compoundInterest"
  | "mortgagePayment"
  | "salaryHourly"
  | "fuelTripCost"
  | "electricityCost"
  | "passwordEntropy"
  | "pricePerUnit"
  | "countdownEvent";

export interface ViralDailyCalculatorEntry {
  id: string;
  order: number;
  slug: string;
  /** Existing calculator slug enhanced in place to prevent duplicate tools. */
  targetSlug: string;
  category: string;
  icon: string;
  badges: ViralBadge[];
  i18nKey: ViralSlotKey;
  status: ViralSlotStatus;
  phase: number;
  /** Documents when a requested slot was merged into an existing calculator or replaced. */
  replacedFrom?: string;
  /** Existing calculator slug upgraded in place (no duplicate route). */
  existingSlug?: string;
  /** True when an existing calculator page was upgraded in place. */
  upgraded?: boolean;
  /** Optional Phase 3 copy key when slot copy lives in viral.phase3. */
  phase3Slot?: "water";
  /** Optional Phase 4 copy key when slot copy lives in viral.phase4. */
  phase4Slot?: "ovulation";
  /** Optional Phase 6 copy key when slot copy lives in viral.phase6. */
  phase6Slot?: "reading";
}

export const VIRAL_DAILY_CALCULATORS: readonly ViralDailyCalculatorEntry[] = [
  {
    id: "exact-age-birthday",
    order: 1,
    slug: "exact-age-birthday-countdown",
    targetSlug: "age-date-diff",
    category: "datetime",
    icon: "age-date-diff",
    badges: ["popular", "enhanced"],
    i18nKey: "ageBirthday",
    status: "live",
    phase: 1,
    replacedFrom: "Merged into existing calculator slug: age-date-diff (zero duplication)",
  },
  {
    id: "percentage-discount",
    order: 2,
    slug: "percentage-discount-calculator",
    targetSlug: "discount-price-calculator",
    category: "ecommerce",
    icon: "discount-price-calculator",
    badges: ["popular", "enhanced"],
    i18nKey: "percentageDiscount",
    status: "live",
    phase: 1,
    replacedFrom:
      "Merged into existing calculator slugs: discount-price-calculator & percentage-ratio (zero duplication)",
  },
  {
    id: "sleep-cycle",
    order: 3,
    slug: "sleep-cycle-calculator",
    targetSlug: "sleep-cycle-calculator",
    existingSlug: "sleep-cycle-calculator",
    upgraded: true,
    category: "datetime",
    icon: "sleep-cycle-calculator",
    badges: ["popular", "enhanced"],
    i18nKey: "sleepCycle",
    status: "live",
    phase: 3,
    replacedFrom: "Upgraded existing calculator slug: sleep-cycle-calculator (zero duplication)",
  },
  {
    id: "tip-bill-splitter",
    order: 4,
    slug: "bill-splitter",
    targetSlug: "bill-splitter",
    existingSlug: "bill-splitter",
    upgraded: true,
    category: "practical",
    icon: "bill-splitter",
    badges: ["popular", "enhanced"],
    i18nKey: "tipBillSplitter",
    status: "live",
    phase: 2,
    replacedFrom: "Upgraded existing calculator slug: bill-splitter (zero duplication)",
  },
  {
    id: "pregnancy-due-date",
    order: 5,
    slug: "pregnancy-due-date",
    targetSlug: "pregnancy-due-date",
    existingSlug: "pregnancy-due-date",
    upgraded: true,
    category: "health",
    icon: "pregnancy-due-date",
    badges: ["popular", "enhanced"],
    i18nKey: "pregnancyDueDate",
    status: "live",
    phase: 4,
    replacedFrom: "Upgraded existing calculator slug: pregnancy-due-date (zero duplication)",
  },
  {
    id: "gpa-calculator",
    order: 6,
    slug: "gpa-calculator",
    targetSlug: "gpa-calculator",
    existingSlug: "gpa-calculator",
    upgraded: true,
    category: "education",
    icon: "gpa-calculator",
    badges: ["popular", "enhanced"],
    i18nKey: "gpaCalculator",
    status: "live",
    phase: 6,
    replacedFrom: "Upgraded existing calculator slug: gpa-calculator (zero duplication)",
  },
  {
    id: "timezone-planner",
    order: 7,
    slug: "timezone-converter",
    targetSlug: "timezone-converter",
    category: "datetime",
    icon: "timezone-converter",
    badges: ["comingSoon"],
    i18nKey: "timezonePlanner",
    status: "coming-soon",
    phase: 4,
  },
  {
    id: "aspect-ratio",
    order: 8,
    slug: "aspect-ratio",
    targetSlug: "aspect-ratio",
    category: "tech",
    icon: "aspect-ratio",
    badges: ["comingSoon"],
    i18nKey: "aspectRatio",
    status: "coming-soon",
    phase: 4,
  },
  {
    id: "business-days",
    order: 9,
    slug: "business-days",
    targetSlug: "business-days",
    existingSlug: "business-days",
    upgraded: true,
    category: "datetime",
    icon: "business-days",
    badges: ["popular", "enhanced"],
    i18nKey: "businessDays",
    status: "live",
    phase: 5,
    replacedFrom: "Upgraded existing calculator slug: business-days (zero duplication)",
  },
  {
    id: "product-margin",
    order: 10,
    slug: "margin-breakeven",
    targetSlug: "margin-breakeven",
    category: "ecommerce",
    icon: "margin-breakeven",
    badges: ["comingSoon"],
    i18nKey: "productMargin",
    status: "coming-soon",
    phase: 5,
  },
  {
    id: "bmi-body-fat",
    order: 11,
    slug: "bmi-body-fat",
    targetSlug: "bmi-body-fat",
    category: "health",
    icon: "bmi-body-fat",
    badges: ["comingSoon"],
    i18nKey: "bmiBodyFat",
    status: "coming-soon",
    phase: 6,
  },
  {
    id: "calorie-deficit",
    order: 12,
    slug: "calorie-deficit",
    targetSlug: "calorie-deficit",
    category: "health",
    icon: "calorie-deficit",
    badges: ["comingSoon"],
    i18nKey: "calorieDeficit",
    status: "coming-soon",
    phase: 6,
  },
  {
    id: "compound-interest",
    order: 13,
    slug: "compound-interest",
    targetSlug: "compound-interest",
    category: "finance",
    icon: "compound-interest",
    badges: ["comingSoon"],
    i18nKey: "compoundInterest",
    status: "coming-soon",
    phase: 7,
  },
  {
    id: "mortgage-payment",
    order: 14,
    slug: "mortgage-amortization",
    targetSlug: "mortgage-amortization",
    category: "finance",
    icon: "mortgage-amortization",
    badges: ["comingSoon"],
    i18nKey: "mortgagePayment",
    status: "coming-soon",
    phase: 7,
  },
  {
    id: "salary-hourly",
    order: 15,
    slug: "salary-hourly-converter",
    targetSlug: "salary-hourly-converter",
    existingSlug: "salary-hourly-converter",
    upgraded: true,
    category: "finance",
    icon: "salary-hourly-converter",
    badges: ["popular", "enhanced"],
    i18nKey: "salaryHourly",
    status: "live",
    phase: 2,
    replacedFrom: "Upgraded existing calculator slug: salary-hourly-converter (zero duplication)",
  },
  {
    id: "fuel-trip-cost",
    order: 16,
    slug: "fuel-efficiency",
    targetSlug: "fuel-efficiency",
    category: "travel",
    icon: "fuel-efficiency",
    badges: ["comingSoon"],
    i18nKey: "fuelTripCost",
    status: "coming-soon",
    phase: 8,
  },
  {
    id: "electricity-cost",
    order: 17,
    slug: "electricity-cost",
    targetSlug: "electricity-cost",
    category: "energy",
    icon: "electricity-cost",
    badges: ["comingSoon"],
    i18nKey: "electricityCost",
    status: "coming-soon",
    phase: 9,
  },
  {
    id: "password-entropy",
    order: 18,
    slug: "password-entropy",
    targetSlug: "password-entropy",
    category: "tech",
    icon: "password-entropy",
    badges: ["comingSoon"],
    i18nKey: "passwordEntropy",
    status: "coming-soon",
    phase: 9,
  },
  {
    id: "price-per-unit",
    order: 19,
    slug: "price-per-unit",
    targetSlug: "price-per-unit",
    category: "trending",
    icon: "price-per-unit",
    badges: ["comingSoon"],
    i18nKey: "pricePerUnit",
    status: "coming-soon",
    phase: 10,
  },
  {
    id: "countdown-event",
    order: 20,
    slug: "countdown-to-event",
    targetSlug: "countdown-to-event",
    existingSlug: "countdown-to-event",
    upgraded: true,
    category: "datetime",
    icon: "countdown-to-event",
    badges: ["popular", "enhanced"],
    i18nKey: "countdownEvent",
    status: "live",
    phase: 5,
    replacedFrom: "Upgraded existing calculator slug: countdown-to-event (zero duplication)",
  },
  {
    id: "daily-water-intake",
    order: 21,
    slug: "daily-water-intake",
    targetSlug: "daily-water-intake",
    existingSlug: "daily-water-intake",
    upgraded: true,
    category: "health",
    icon: "daily-water-intake",
    badges: ["popular", "enhanced"],
    i18nKey: "calorieDeficit",
    phase3Slot: "water",
    status: "live",
    phase: 3,
    replacedFrom: "Upgraded existing calculator slug: daily-water-intake (zero duplication)",
  },
  {
    id: "ovulation-fertile-window",
    order: 22,
    slug: "ovulation-fertile-window",
    targetSlug: "ovulation-fertile-window",
    existingSlug: "ovulation-fertile-window",
    upgraded: true,
    category: "health",
    icon: "ovulation-fertile-window",
    badges: ["popular", "enhanced"],
    i18nKey: "pregnancyDueDate",
    phase4Slot: "ovulation",
    status: "live",
    phase: 4,
    replacedFrom: "Upgraded existing calculator slug: ovulation-fertile-window (zero duplication)",
  },
  {
    id: "reading-speed-time",
    order: 23,
    slug: "reading-speed-time",
    targetSlug: "reading-speed-time",
    existingSlug: "reading-speed-time",
    upgraded: true,
    category: "education",
    icon: "reading-speed-time",
    badges: ["popular", "enhanced"],
    i18nKey: "gpaCalculator",
    phase6Slot: "reading",
    status: "live",
    phase: 6,
    replacedFrom: "Upgraded existing calculator slug: reading-speed-time (zero duplication)",
  },
];

export const LIVE_VIRAL_CALCULATORS = VIRAL_DAILY_CALCULATORS.filter(
  (item) => item.status === "live"
);

export const VIRAL_ENHANCED_TARGET_SLUGS = new Set<string>([
  "age-date-diff",
  "discount-price-calculator",
  "percentage-ratio",
  "bill-splitter",
  "salary-hourly-converter",
  "sleep-cycle-calculator",
  "daily-water-intake",
  "pregnancy-due-date",
  "ovulation-fertile-window",
  "business-days",
  "countdown-to-event",
  "gpa-calculator",
  "reading-speed-time",
]);
