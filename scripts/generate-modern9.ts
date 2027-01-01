import fs from "fs";
import { MODERN9_EN } from "../src/i18n/expansion/modern9/en";
import { ModernPhase9Bundle } from "../src/i18n/expansion/modern9/types";

// Translation definition generator
import { generateAllLocales } from "./modern9-data";

const locales = generateAllLocales();

for (const [locale, bundle] of Object.entries(locales)) {
  const content = `import { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_${locale.toUpperCase()}: ModernPhase9Bundle = ${JSON.stringify(bundle, null, 2)};
`;
  fs.writeFileSync(`src/i18n/expansion/modern9/${locale}.ts`, content, "utf8");
  console.log(`Wrote src/i18n/expansion/modern9/${locale}.ts`);
}

// Generate index.ts
const indexContent = `import { LocaleCode } from "@/i18n/translations";
import { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";
import { MODERN9_EN } from "@/i18n/expansion/modern9/en";
import { MODERN9_AR } from "@/i18n/expansion/modern9/ar";
import { MODERN9_UR } from "@/i18n/expansion/modern9/ur";
import { MODERN9_ES } from "@/i18n/expansion/modern9/es";
import { MODERN9_FR } from "@/i18n/expansion/modern9/fr";
import { MODERN9_DE } from "@/i18n/expansion/modern9/de";
import { MODERN9_PT } from "@/i18n/expansion/modern9/pt";
import { MODERN9_TR } from "@/i18n/expansion/modern9/tr";
import { MODERN9_IT } from "@/i18n/expansion/modern9/it";
import { MODERN9_ZH } from "@/i18n/expansion/modern9/zh";
import { MODERN9_RU } from "@/i18n/expansion/modern9/ru";
import { MODERN9_HI } from "@/i18n/expansion/modern9/hi";
import { MODERN9_JA } from "@/i18n/expansion/modern9/ja";
import { MODERN9_KO } from "@/i18n/expansion/modern9/ko";
import { MODERN9_BN } from "@/i18n/expansion/modern9/bn";
import { MODERN9_ID } from "@/i18n/expansion/modern9/id";

const BUNDLES: Record<LocaleCode, ModernPhase9Bundle> = {
  en: MODERN9_EN,
  ar: MODERN9_AR,
  ur: MODERN9_UR,
  es: MODERN9_ES,
  fr: MODERN9_FR,
  de: MODERN9_DE,
  pt: MODERN9_PT,
  tr: MODERN9_TR,
  it: MODERN9_IT,
  zh: MODERN9_ZH,
  ru: MODERN9_RU,
  hi: MODERN9_HI,
  ja: MODERN9_JA,
  ko: MODERN9_KO,
  bn: MODERN9_BN,
  id: MODERN9_ID,
};

export function getModernPhase9Bundle(locale: LocaleCode): ModernPhase9Bundle {
  return BUNDLES[locale] || MODERN9_EN;
}
`;

fs.writeFileSync("src/i18n/expansion/modern9/index.ts", indexContent, "utf8");
console.log("Wrote src/i18n/expansion/modern9/index.ts");
