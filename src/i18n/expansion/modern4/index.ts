import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase4Bundle } from "./types";
import { en } from "./en";
import { ar } from "./ar";
import { ur } from "./ur";
import { es } from "./es";
import { fr } from "./fr";
import { de } from "./de";
import { pt } from "./pt";
import { tr } from "./tr";
import { it } from "./it";
import { zh } from "./zh";
import { ru } from "./ru";
import { hi } from "./hi";
import { ja } from "./ja";
import { ko } from "./ko";
import { bn } from "./bn";
import { id } from "./id";

const BUNDLES: Record<LocaleCode, ModernPhase4Bundle> = {
  en,
  ar,
  ur,
  es,
  fr,
  de,
  pt,
  tr,
  it,
  zh,
  ru,
  hi,
  ja,
  ko,
  bn,
  id,
};

export function getModernPhase4Bundle(locale: LocaleCode): ModernPhase4Bundle {
  return BUNDLES[locale] ?? en;
}

export type { ModernPhase4Bundle };
