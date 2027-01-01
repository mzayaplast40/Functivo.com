import type { LocaleCode } from "@/i18n/translations";
import type { LoanLocaleBundle } from "./types";
import { LOAN_EN } from "./en";
import { LOAN_AR } from "./ar";
import { LOAN_ES } from "./es";
import { LOAN_FR } from "./fr";
import { LOAN_DE } from "./de";
import { LOAN_PT } from "./pt";
import { LOAN_TR } from "./tr";
import { LOAN_ZH } from "./zh";
import { LOAN_RU } from "./ru";
import { LOAN_HI } from "./hi";
import { LOAN_JA } from "./ja";
import { LOAN_KO } from "./ko";
import { LOAN_IT } from "./it";
import { LOAN_BN } from "./bn";
import { LOAN_ID } from "./id";
import { LOAN_UR } from "./ur";

export type { LoanLocaleBundle, LoanFaqItem } from "./types";

const LOAN_BUNDLES: Record<LocaleCode, LoanLocaleBundle> = {
  en: LOAN_EN,
  ar: LOAN_AR,
  es: LOAN_ES,
  fr: LOAN_FR,
  de: LOAN_DE,
  pt: LOAN_PT,
  tr: LOAN_TR,
  zh: LOAN_ZH,
  ru: LOAN_RU,
  hi: LOAN_HI,
  ja: LOAN_JA,
  ko: LOAN_KO,
  it: LOAN_IT,
  bn: LOAN_BN,
  id: LOAN_ID,
  ur: LOAN_UR,
};

export function getLoanBundle(locale: LocaleCode): LoanLocaleBundle {
  return LOAN_BUNDLES[locale] ?? LOAN_EN;
}
