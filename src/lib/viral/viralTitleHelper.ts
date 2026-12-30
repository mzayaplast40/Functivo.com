import type { LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase2Bundle } from "@/i18n/viral/phase2";
import { getViralPhase3Bundle } from "@/i18n/viral/phase3";
import { getViralPhase4Bundle } from "@/i18n/viral/phase4";
import { getViralPhase5Bundle } from "@/i18n/viral/phase5";
import { getViralPhase6Bundle } from "@/i18n/viral/phase6";
import { getViralPhase7Bundle } from "@/i18n/viral/phase7";
import { getViralPhase8Bundle } from "@/i18n/viral/phase8";
import { getViralPhase9Bundle } from "@/i18n/viral/phase9";
import { getViralPhase10Bundle } from "@/i18n/viral/phase10";
import type { ViralDailyCalculatorEntry } from "@/lib/viralDailyCalculators";

export interface ViralDisplayMeta {
  title: string;
  shortDesc: string;
  applicationCategory: string;
  hrefSlug: string;
}

export function getViralDisplayMeta(
  item: ViralDailyCalculatorEntry,
  locale: LocaleCode
): ViralDisplayMeta {
  const hrefSlug = item.existingSlug ?? item.targetSlug;

  if (item.phase10Slot === "profit") {
    const c = getViralPhase10Bundle(locale).profit;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "BusinessApplication", hrefSlug };
  }
  if (item.phase10Slot === "aspect") {
    const c = getViralPhase10Bundle(locale).aspect;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "MultimediaApplication", hrefSlug };
  }
  if (item.phase9Slot === "randomPicker") {
    const c = getViralPhase9Bundle(locale).random;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.id === "password-entropy") {
    const c = getViralPhase9Bundle(locale).password;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "SecurityApplication", hrefSlug };
  }
  if (item.phase8Slot === "areaPaintTile") {
    const c = getViralPhase8Bundle(locale).area;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.id === "electricity-cost") {
    const c = getViralPhase8Bundle(locale).electricity;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.id === "fuel-trip-cost") {
    const c = getViralPhase7Bundle(locale).fuel;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.id === "timezone-planner") {
    const c = getViralPhase7Bundle(locale).timezone;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.phase6Slot === "reading") {
    const c = getViralPhase6Bundle(locale).reading;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.id === "gpa-calculator") {
    const c = getViralPhase6Bundle(locale).gpa;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "EducationalApplication", hrefSlug };
  }
  if (item.id === "countdown-event") {
    const c = getViralPhase5Bundle(locale).countdown;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.id === "business-days") {
    const c = getViralPhase5Bundle(locale).datediff;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "UtilitiesApplication", hrefSlug };
  }
  if (item.phase4Slot === "ovulation") {
    const c = getViralPhase4Bundle(locale).ovulation;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "HealthApplication", hrefSlug };
  }
  if (item.id === "pregnancy-due-date") {
    const c = getViralPhase4Bundle(locale).pregnancy;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "HealthApplication", hrefSlug };
  }
  if (item.phase3Slot === "water") {
    const c = getViralPhase3Bundle(locale).water;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "HealthApplication", hrefSlug };
  }
  if (item.id === "sleep-cycle") {
    const c = getViralPhase3Bundle(locale).sleep;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "HealthApplication", hrefSlug };
  }
  if (item.id === "salary-hourly") {
    const c = getViralPhase2Bundle(locale).salary;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "FinanceApplication", hrefSlug };
  }
  if (item.id === "tip-bill-splitter") {
    const c = getViralPhase2Bundle(locale).tip;
    return { title: c.title, shortDesc: c.subtitle, applicationCategory: "FinanceApplication", hrefSlug };
  }

  const sec = getViralBundle(locale).section;
  return {
    title: sec.slots[item.i18nKey].title,
    shortDesc: sec.slots[item.i18nKey].shortDesc,
    applicationCategory: item.id === "percentage-discount" ? "FinanceApplication" : "UtilitiesApplication",
    hrefSlug,
  };
}
