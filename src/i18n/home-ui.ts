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
  return {
    relatedToolsTitle: "Related Calculators",
  };
}
