import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase6Bundle } from "./types";
import { EN_PHASE6 } from "./en";
import { AR_PHASE6 } from "./ar";
import { UR_PHASE6 } from "./ur";
import { ES_PHASE6 } from "./es";
import { FR_PHASE6 } from "./fr";
import { DE_PHASE6 } from "./de";
import { PT_PHASE6 } from "./pt";
import { TR_PHASE6 } from "./tr";
import { IT_PHASE6 } from "./it";
import { ZH_PHASE6 } from "./zh";
import { RU_PHASE6 } from "./ru";
import { HI_PHASE6 } from "./hi";
import { JA_PHASE6 } from "./ja";
import { KO_PHASE6 } from "./ko";
import { BN_PHASE6 } from "./bn";
import { ID_PHASE6 } from "./id";

export const EXPANSION_PHASE6_BUNDLES: Record<LocaleCode, ExpansionPhase6Bundle> = {
  en: EN_PHASE6,
  ar: AR_PHASE6,
  ur: UR_PHASE6,
  es: ES_PHASE6,
  fr: FR_PHASE6,
  de: DE_PHASE6,
  pt: PT_PHASE6,
  tr: TR_PHASE6,
  it: IT_PHASE6,
  zh: ZH_PHASE6,
  ru: RU_PHASE6,
  hi: HI_PHASE6,
  ja: JA_PHASE6,
  ko: KO_PHASE6,
  bn: BN_PHASE6,
  id: ID_PHASE6,
};

export function getExpansionPhase6Bundle(locale: LocaleCode): ExpansionPhase6Bundle {
  return EXPANSION_PHASE6_BUNDLES[locale] ?? EN_PHASE6;
}
