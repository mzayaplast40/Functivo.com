import type { LocaleCode } from "@/i18n/translations";

export interface HomeUiStrings {
  relatedToolsTitle: string;
}

export function getHomeUiStrings(locale: LocaleCode): HomeUiStrings {
  if (locale === "ar") {
    return {
      relatedToolsTitle: "حاسبات ذات صلة",
    };
  }
  if (locale === "it") {
    return {
      relatedToolsTitle: "Calcolatrici correlate",
    };
  }
  if (locale === "bn") {
    return {
      relatedToolsTitle: "সম্পর্কিত ক্যালকুলেটর",
    };
  }
  if (locale === "id") {
    return {
      relatedToolsTitle: "Kalkulator Terkait",
    };
  }
  if (locale === "ur") {
    return {
      relatedToolsTitle: "متعلقہ کیلکولیٹر",
    };
  }
  if (locale === "ru") {
    return {
      relatedToolsTitle: "Похожие калькуляторы",
    };
  }
  return {
    relatedToolsTitle: "Related Calculators",
  };
}
