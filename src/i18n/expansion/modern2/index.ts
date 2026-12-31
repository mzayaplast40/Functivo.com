import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase2Bundle } from "@/i18n/expansion/modern2/types";
import { en } from "@/i18n/expansion/modern2/en";
import { ar } from "@/i18n/expansion/modern2/ar";
import { ur } from "@/i18n/expansion/modern2/ur";
import { es } from "@/i18n/expansion/modern2/es";
import { fr } from "@/i18n/expansion/modern2/fr";
import { de } from "@/i18n/expansion/modern2/de";
import { pt } from "@/i18n/expansion/modern2/pt";
import { tr } from "@/i18n/expansion/modern2/tr";
import { it } from "@/i18n/expansion/modern2/it";
import { zh } from "@/i18n/expansion/modern2/zh";
import { ru } from "@/i18n/expansion/modern2/ru";
import { hi } from "@/i18n/expansion/modern2/hi";
import { ja } from "@/i18n/expansion/modern2/ja";
import { ko } from "@/i18n/expansion/modern2/ko";
import { bn } from "@/i18n/expansion/modern2/bn";
import { id } from "@/i18n/expansion/modern2/id";

export const MODERN_PHASE2_BUNDLES: Record<LocaleCode, ModernPhase2Bundle> = {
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

export function getModernPhase2Bundle(locale: LocaleCode): ModernPhase2Bundle {
  return MODERN_PHASE2_BUNDLES[locale] ?? en;
}

export type { ModernPhase2Bundle, LoanModernCopy, SavingsModernCopy } from "@/i18n/expansion/modern2/types";
