import {
  formatLocalizedCurrency,
  formatLocalizedNumber,
  LOCALES,
  type LocaleCode,
} from "@/i18n/translations";

export type CategoryId =
  | "finance"
  | "currency"
  | "scientific"
  | "travel"
  | "construction"
  | "energy"
  | "health"
  | "publishing"
  | "tech"
  | "education"
  | "practical"
  | "datetime"
  | "ecommerce"
  | "trending";

export const ALL_CATEGORIES: CategoryId[] = [
  "finance",
  "ecommerce",
  "energy",
  "publishing",
  "tech",
  "education",
  "practical",
  "currency",
  "travel",
  "scientific",
  "construction",
  "health",
  "datetime",
  "trending",
];

export type FieldType = "number" | "select" | "text";

export interface CalculatorField {
  key: string;
  label: string;
  labelAr?: string;
  type?: FieldType;
  defaultValue: string | number;
  step?: string;
  min?: number;
  max?: number;
  options?: { value: string; label: string; labelAr?: string }[];
}

export interface BreakdownSegment {
  label: string;
  value: number;
  color: string;
}

export interface ScheduleTable {
  headers: string[];
  rows: string[][];
}

export interface GaugeZone {
  label: string;
  end: number;
  tone: "info" | "safe" | "warn" | "danger";
}

export interface HealthGauge {
  value: number;
  min: number;
  max: number;
  unit?: string;
  statusLabel: string;
  statusTone: "info" | "safe" | "warn" | "danger";
  zones: GaugeZone[];
}

export interface TimelinePoint {
  label: string;
  value: number;
  tone?: "info" | "safe" | "warn" | "danger";
}

export interface TimelineChart {
  title: string;
  unit: string;
  thresholdValue?: number;
  thresholdLabel?: string;
  points: TimelinePoint[];
}

export interface CalendarDay {
  dayNum: number;
  dateLabel: string;
  tag: "period" | "fertile" | "ovulation" | "next" | "normal";
  tooltip?: string;
}

export interface CycleCalendar {
  title: string;
  legend: {
    period: string;
    fertile: string;
    ovulation: string;
    next: string;
  };
  days: CalendarDay[];
}

export interface CalculatorResult {
  metrics: { label: string; value: string; highlight?: boolean }[];
  breakdown?: BreakdownSegment[];
  schedule?: ScheduleTable;
  gauge?: HealthGauge;
  timeline?: TimelineChart;
  calendar?: CycleCalendar;
}

export interface WorkedExample {
  slug: string;
  title: string;
  titleAr?: string;
  summary: string;
  summaryAr?: string;
  inputs: Record<string, string | number>;
}

export interface CalculatorDefinition {
  slug: string;
  category: CategoryId;
  tags?: CategoryId[];
  featured?: boolean;
  keywords?: string[];
  name: string;
  nameAr?: string;
  description: string;
  descriptionAr?: string;
  formula: string;
  fields: CalculatorField[];
  examples: WorkedExample[];
  compute: (
    values: Record<string, string | number>,
    locale: LocaleCode,
    fxRates?: Record<string, number>,
    preferredCurrency?: string
  ) => CalculatorResult;
}

export function num(v: string | number | undefined, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  if (typeof v === "string") {
    const parsed = Number(v);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function pick(locale: LocaleCode, ar: string, en: string): string {
  return locale === "ar" ? ar : en;
}

export function fmt(value: number, locale: LocaleCode, digits = 2): string {
  return formatLocalizedNumber(value, locale, digits);
}

export function cur(
  value: number,
  locale: LocaleCode,
  preferredCurrency?: string
): string {
  return formatLocalizedCurrency(
    value,
    locale,
    preferredCurrency || LOCALES[locale].defaultCurrency
  );
}

export function pct(value: number, locale: LocaleCode, digits = 2): string {
  return `${formatLocalizedNumber(value, locale, digits)}%`;
}

export function safeDiv(numerator: number, denominator: number, fallback = 0): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return fallback;
  }
  return numerator / denominator;
}
