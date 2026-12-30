export type ViralSlotStatus = "live" | "coming-soon";
export type ViralBadge = "popular" | "new" | "enhanced" | "comingSoon";
export type ViralNavGroup =
  | "financeBusiness"
  | "healthWellness"
  | "datesTime"
  | "educationHome"
  | "utilitiesTools";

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
  targetSlug: string;
  category: string;
  navGroup: ViralNavGroup;
  icon: string;
  badges: ViralBadge[];
  i18nKey: ViralSlotKey;
  status: ViralSlotStatus;
  phase: number;
  replacedFrom?: string;
  existingSlug?: string;
  upgraded?: boolean;
  phase3Slot?: "water";
  phase4Slot?: "ovulation";
  phase6Slot?: "reading";
  phase8Slot?: "areaPaintTile";
  phase9Slot?: "randomPicker";
  phase10Slot?: "profit" | "aspect";
}

/**
 * Reconciled Phase 10 final registry: EXACTLY 20 unique live calculators,
 * zero duplicates, zero "coming soon" placeholders displayed, 5 x 4 balanced nav groups.
 */
export const VIRAL_DAILY_CALCULATORS: readonly ViralDailyCalculatorEntry[] = [
  {
    id: "exact-age-birthday",
    order: 1,
    slug: "exact-age-birthday-countdown",
    targetSlug: "age-date-diff",
    existingSlug: "age-date-diff",
    upgraded: true,
    category: "datetime",
    navGroup: "datesTime",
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
    existingSlug: "discount-price-calculator",
    upgraded: true,
    category: "ecommerce",
    navGroup: "financeBusiness",
    icon: "discount-price-calculator",
    badges: ["popular", "enhanced"],
    i18nKey: "percentageDiscount",
    status: "live",
    phase: 1,
    replacedFrom: "Merged into existing calculator slugs: discount-price-calculator & percentage-ratio (zero duplication)",
  },
  {
    id: "sleep-cycle",
    order: 3,
    slug: "sleep-cycle-calculator",
    targetSlug: "sleep-cycle-calculator",
    existingSlug: "sleep-cycle-calculator",
    upgraded: true,
    category: "datetime",
    navGroup: "healthWellness",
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
    navGroup: "financeBusiness",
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
    navGroup: "healthWellness",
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
    navGroup: "educationHome",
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
    existingSlug: "timezone-converter",
    upgraded: true,
    category: "datetime",
    navGroup: "datesTime",
    icon: "timezone-converter",
    badges: ["popular", "enhanced"],
    i18nKey: "timezonePlanner",
    status: "live",
    phase: 7,
    replacedFrom: "Upgraded existing calculator slug: timezone-converter (zero duplication)",
  },
  {
    id: "aspect-ratio",
    order: 8,
    slug: "aspect-ratio",
    targetSlug: "aspect-ratio",
    existingSlug: "aspect-ratio",
    upgraded: true,
    category: "scientific",
    navGroup: "utilitiesTools",
    icon: "aspect-ratio",
    badges: ["popular", "enhanced"],
    i18nKey: "aspectRatio",
    phase10Slot: "aspect",
    status: "live",
    phase: 10,
    replacedFrom: "Upgraded existing calculator slug: aspect-ratio (zero duplication)",
  },
  {
    id: "business-days",
    order: 9,
    slug: "business-days",
    targetSlug: "business-days",
    existingSlug: "business-days",
    upgraded: true,
    category: "datetime",
    navGroup: "datesTime",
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
    existingSlug: "margin-breakeven",
    upgraded: true,
    category: "finance",
    navGroup: "financeBusiness",
    icon: "margin-breakeven",
    badges: ["popular", "enhanced"],
    i18nKey: "productMargin",
    phase10Slot: "profit",
    status: "live",
    phase: 10,
    replacedFrom: "Upgraded existing calculator slug: margin-breakeven (zero duplication)",
  },
  {
    id: "salary-hourly",
    order: 11,
    slug: "salary-hourly-converter",
    targetSlug: "salary-hourly-converter",
    existingSlug: "salary-hourly-converter",
    upgraded: true,
    category: "finance",
    navGroup: "financeBusiness",
    icon: "salary-hourly-converter",
    badges: ["popular", "enhanced"],
    i18nKey: "salaryHourly",
    status: "live",
    phase: 2,
    replacedFrom: "Upgraded existing calculator slug: salary-hourly-converter (zero duplication)",
  },
  {
    id: "fuel-trip-cost",
    order: 12,
    slug: "fuel-efficiency",
    targetSlug: "fuel-efficiency",
    existingSlug: "fuel-efficiency",
    upgraded: true,
    category: "travel",
    navGroup: "utilitiesTools",
    icon: "fuel-efficiency",
    badges: ["popular", "enhanced"],
    i18nKey: "fuelTripCost",
    status: "live",
    phase: 7,
    replacedFrom: "Upgraded existing calculator slug: fuel-efficiency (zero duplication)",
  },
  {
    id: "electricity-cost",
    order: 13,
    slug: "electricity-cost",
    targetSlug: "electricity-cost",
    existingSlug: "electricity-cost",
    upgraded: true,
    category: "energy",
    navGroup: "educationHome",
    icon: "electricity-cost",
    badges: ["popular", "enhanced"],
    i18nKey: "electricityCost",
    status: "live",
    phase: 8,
    replacedFrom: "Upgraded existing calculator slug: electricity-cost (zero duplication)",
  },
  {
    id: "password-entropy",
    order: 14,
    slug: "password-entropy",
    targetSlug: "password-entropy",
    existingSlug: "password-entropy",
    upgraded: true,
    category: "tech",
    navGroup: "utilitiesTools",
    icon: "password-entropy",
    badges: ["popular", "enhanced"],
    i18nKey: "passwordEntropy",
    status: "live",
    phase: 9,
    replacedFrom: "Upgraded existing calculator slug: password-entropy (zero duplication)",
  },
  {
    id: "countdown-event",
    order: 15,
    slug: "countdown-to-event",
    targetSlug: "countdown-to-event",
    existingSlug: "countdown-to-event",
    upgraded: true,
    category: "datetime",
    navGroup: "datesTime",
    icon: "countdown-to-event",
    badges: ["popular", "enhanced"],
    i18nKey: "countdownEvent",
    status: "live",
    phase: 5,
    replacedFrom: "Upgraded existing calculator slug: countdown-to-event (zero duplication)",
  },
  {
    id: "daily-water-intake",
    order: 16,
    slug: "daily-water-intake",
    targetSlug: "daily-water-intake",
    existingSlug: "daily-water-intake",
    upgraded: true,
    category: "health",
    navGroup: "healthWellness",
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
    order: 17,
    slug: "ovulation-fertile-window",
    targetSlug: "ovulation-fertile-window",
    existingSlug: "ovulation-fertile-window",
    upgraded: true,
    category: "health",
    navGroup: "healthWellness",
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
    order: 18,
    slug: "reading-speed-time",
    targetSlug: "reading-speed-time",
    existingSlug: "reading-speed-time",
    upgraded: true,
    category: "education",
    navGroup: "educationHome",
    icon: "reading-speed-time",
    badges: ["popular", "enhanced"],
    i18nKey: "gpaCalculator",
    phase6Slot: "reading",
    status: "live",
    phase: 6,
    replacedFrom: "Upgraded existing calculator slug: reading-speed-time (zero duplication)",
  },
  {
    id: "area-paint-tile",
    order: 19,
    slug: "paint-coverage",
    targetSlug: "paint-coverage",
    existingSlug: "paint-coverage",
    upgraded: true,
    category: "construction",
    navGroup: "educationHome",
    icon: "paint-coverage",
    badges: ["popular", "enhanced"],
    i18nKey: "productMargin",
    phase8Slot: "areaPaintTile",
    status: "live",
    phase: 8,
    replacedFrom: "Upgraded existing calculator slugs: paint-coverage & tile-flooring (zero duplication)",
  },
  {
    id: "random-picker-wheel-dice",
    order: 20,
    slug: "random-picker-wheel-dice",
    targetSlug: "random-picker-wheel-dice",
    category: "practical",
    navGroup: "utilitiesTools",
    icon: "random-picker-wheel-dice",
    badges: ["new", "popular"],
    i18nKey: "pricePerUnit",
    phase9Slot: "randomPicker",
    status: "live",
    phase: 9,
  },
];

export const LIVE_VIRAL_CALCULATORS = VIRAL_DAILY_CALCULATORS.filter(
  (item) => item.status === "live"
);

export const VIRAL_NAV_GROUP_ORDER: readonly ViralNavGroup[] = [
  "financeBusiness",
  "healthWellness",
  "datesTime",
  "educationHome",
  "utilitiesTools",
];

export const VIRAL_RELATED_MAP: Record<string, readonly string[]> = {
  "age-date-diff": ["business-days", "countdown-to-event", "timezone-converter", "pregnancy-due-date", "sleep-cycle-calculator"],
  "discount-price-calculator": ["margin-breakeven", "bill-splitter", "salary-hourly-converter", "electricity-cost", "fuel-efficiency"],
  "percentage-ratio": ["discount-price-calculator", "margin-breakeven", "gpa-calculator", "bill-splitter", "salary-hourly-converter"],
  "sleep-cycle-calculator": ["daily-water-intake", "timezone-converter", "age-date-diff", "pregnancy-due-date", "reading-speed-time"],
  "bill-splitter": ["discount-price-calculator", "salary-hourly-converter", "margin-breakeven", "fuel-efficiency", "electricity-cost"],
  "pregnancy-due-date": ["ovulation-fertile-window", "daily-water-intake", "sleep-cycle-calculator", "age-date-diff", "countdown-to-event"],
  "gpa-calculator": ["reading-speed-time", "discount-price-calculator", "countdown-to-event", "business-days", "random-picker-wheel-dice"],
  "timezone-converter": ["business-days", "countdown-to-event", "age-date-diff", "sleep-cycle-calculator", "fuel-efficiency"],
  "aspect-ratio": ["paint-coverage", "password-entropy", "random-picker-wheel-dice", "electricity-cost", "discount-price-calculator"],
  "business-days": ["countdown-to-event", "age-date-diff", "timezone-converter", "salary-hourly-converter", "margin-breakeven"],
  "margin-breakeven": ["discount-price-calculator", "salary-hourly-converter", "bill-splitter", "business-days", "electricity-cost"],
  "salary-hourly-converter": ["margin-breakeven", "bill-splitter", "discount-price-calculator", "business-days", "electricity-cost"],
  "fuel-efficiency": ["electricity-cost", "bill-splitter", "timezone-converter", "paint-coverage", "discount-price-calculator"],
  "electricity-cost": ["fuel-efficiency", "paint-coverage", "margin-breakeven", "bill-splitter", "salary-hourly-converter"],
  "password-entropy": ["random-picker-wheel-dice", "aspect-ratio", "timezone-converter", "business-days", "reading-speed-time"],
  "countdown-to-event": ["business-days", "age-date-diff", "timezone-converter", "pregnancy-due-date", "gpa-calculator"],
  "daily-water-intake": ["sleep-cycle-calculator", "pregnancy-due-date", "ovulation-fertile-window", "fuel-efficiency", "reading-speed-time"],
  "ovulation-fertile-window": ["pregnancy-due-date", "daily-water-intake", "sleep-cycle-calculator", "countdown-to-event", "age-date-diff"],
  "reading-speed-time": ["gpa-calculator", "countdown-to-event", "sleep-cycle-calculator", "random-picker-wheel-dice", "business-days"],
  "paint-coverage": ["electricity-cost", "aspect-ratio", "discount-price-calculator", "fuel-efficiency", "bill-splitter"],
  "tile-flooring": ["paint-coverage", "electricity-cost", "aspect-ratio", "discount-price-calculator", "margin-breakeven"],
  "random-picker-wheel-dice": ["password-entropy", "gpa-calculator", "bill-splitter", "aspect-ratio", "countdown-to-event"],
};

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
  "timezone-converter",
  "fuel-efficiency",
  "electricity-cost",
  "paint-coverage",
  "tile-flooring",
  "password-entropy",
  "margin-breakeven",
  "aspect-ratio",
]);

export function getViralEntryByRouteSlug(slug: string): ViralDailyCalculatorEntry | undefined {
  const canonical =
    slug === "percentage-ratio"
      ? "discount-price-calculator"
      : slug === "tile-flooring"
        ? "paint-coverage"
        : slug;
  return LIVE_VIRAL_CALCULATORS.find(
    (item) => (item.existingSlug ?? item.targetSlug) === canonical
  );
}
