import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase7Bundle } from "./types";
import { EN_PHASE7 } from "./en";
import { AR_PHASE7 } from "./ar";
import { UR_PHASE7 } from "./ur";
import { ES_PHASE7 } from "./es";
import { FR_PHASE7 } from "./fr";
import { DE_PHASE7 } from "./de";
import { PT_PHASE7 } from "./pt";
import { TR_PHASE7 } from "./tr";
import { IT_PHASE7 } from "./it";
import { ZH_PHASE7 } from "./zh";
import { RU_PHASE7 } from "./ru";
import { HI_PHASE7 } from "./hi";
import { JA_PHASE7 } from "./ja";
import { KO_PHASE7 } from "./ko";
import { BN_PHASE7 } from "./bn";
import { ID_PHASE7 } from "./id";

export const EXPANSION_PHASE7_BUNDLES: Record<LocaleCode, ExpansionPhase7Bundle> = {
  en: EN_PHASE7,
  ar: AR_PHASE7,
  ur: UR_PHASE7,
  es: ES_PHASE7,
  fr: FR_PHASE7,
  de: DE_PHASE7,
  pt: PT_PHASE7,
  tr: TR_PHASE7,
  it: IT_PHASE7,
  zh: ZH_PHASE7,
  ru: RU_PHASE7,
  hi: HI_PHASE7,
  ja: JA_PHASE7,
  ko: KO_PHASE7,
  bn: BN_PHASE7,
  id: ID_PHASE7,
};

export function getExpansionPhase7Bundle(locale: LocaleCode): ExpansionPhase7Bundle {
  return EXPANSION_PHASE7_BUNDLES[locale] ?? EN_PHASE7;
}
