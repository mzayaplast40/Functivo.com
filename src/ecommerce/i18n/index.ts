import type { LocaleCode } from "@/i18n/translations";
import type { EcommerceLocaleBundle } from "./types";
import { EN_ECOMMERCE } from "./en";
import { AR_ECOMMERCE } from "./ar";
import { ES_ECOMMERCE } from "./es";
import { FR_ECOMMERCE } from "./fr";
import { DE_ECOMMERCE } from "./de";
import { PT_ECOMMERCE } from "./pt";
import { TR_ECOMMERCE } from "./tr";
import { ZH_ECOMMERCE } from "./zh";
import { RU_ECOMMERCE } from "./ru";
import { HI_ECOMMERCE } from "./hi";
import { JA_ECOMMERCE } from "./ja";
import { KO_ECOMMERCE } from "./ko";
import { IT_ECOMMERCE } from "./it";
import { BN_ECOMMERCE } from "./bn";
import { ID_ECOMMERCE } from "./id";
import { UR_ECOMMERCE } from "./ur";

export const ECOMMERCE_BUNDLES: Record<LocaleCode, EcommerceLocaleBundle> = {
  en: EN_ECOMMERCE,
  ar: AR_ECOMMERCE,
  es: ES_ECOMMERCE,
  fr: FR_ECOMMERCE,
  de: DE_ECOMMERCE,
  pt: PT_ECOMMERCE,
  tr: TR_ECOMMERCE,
  zh: ZH_ECOMMERCE,
  ru: RU_ECOMMERCE,
  hi: HI_ECOMMERCE,
  ja: JA_ECOMMERCE,
  ko: KO_ECOMMERCE,
  it: IT_ECOMMERCE,
  bn: BN_ECOMMERCE,
  id: ID_ECOMMERCE,
  ur: UR_ECOMMERCE,
};

export function getEcommerceBundle(locale: LocaleCode): EcommerceLocaleBundle {
  return ECOMMERCE_BUNDLES[locale] ?? EN_ECOMMERCE;
}

export type { EcommerceLocaleBundle, EcommerceFaqItem } from "./types";
