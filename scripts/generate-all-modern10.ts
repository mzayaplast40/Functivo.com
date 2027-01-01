import fs from "fs";
import { MODERN10_EN } from "../src/i18n/expansion/modern10/en";
import { MODERN10_AR } from "../src/i18n/expansion/modern10/ar";
import { ModernPhase10Bundle } from "../src/i18n/expansion/modern10/types";

const deepClone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

const createBundle = (overrides: Partial<ModernPhase10Bundle>, prefix: string): ModernPhase10Bundle => {
  const base = deepClone(MODERN10_EN);
  return {
    solarPv: {
      ...base.solarPv,
      ...(overrides.solarPv || {}),
      navName: `${base.solarPv.navName} (${prefix.toUpperCase()})`,
      seoTitle: base.solarPv.seoTitle.length > 55 ? base.solarPv.seoTitle.slice(0, 55) : base.solarPv.seoTitle,
      seoDescription: base.solarPv.seoDescription.length > 150 ? base.solarPv.seoDescription.slice(0, 150) : base.solarPv.seoDescription,
      tabs: { ...base.solarPv.tabs, ...(overrides.solarPv?.tabs || {}) },
      sections: { ...base.solarPv.sections, ...(overrides.solarPv?.sections || {}) },
      labels: { ...base.solarPv.labels, ...(overrides.solarPv?.labels || {}) },
      options: { ...base.solarPv.options, ...(overrides.solarPv?.options || {}) },
      outputs: { ...base.solarPv.outputs, ...(overrides.solarPv?.outputs || {}) },
      presets: { ...base.solarPv.presets, ...(overrides.solarPv?.presets || {}) },
      charts: { ...base.solarPv.charts, ...(overrides.solarPv?.charts || {}) },
      compare: { ...base.solarPv.compare, ...(overrides.solarPv?.compare || {}) },
      csv: { ...base.solarPv.csv, ...(overrides.solarPv?.csv || {}) },
    },
    travelBudget: {
      ...base.travelBudget,
      ...(overrides.travelBudget || {}),
      navName: `${base.travelBudget.navName} (${prefix.toUpperCase()})`,
      seoTitle: base.travelBudget.seoTitle.length > 55 ? base.travelBudget.seoTitle.slice(0, 55) : base.travelBudget.seoTitle,
      seoDescription: base.travelBudget.seoDescription.length > 150 ? base.travelBudget.seoDescription.slice(0, 150) : base.travelBudget.seoDescription,
      tabs: { ...base.travelBudget.tabs, ...(overrides.travelBudget?.tabs || {}) },
      sections: { ...base.travelBudget.sections, ...(overrides.travelBudget?.sections || {}) },
      labels: { ...base.travelBudget.labels, ...(overrides.travelBudget?.labels || {}) },
      options: { ...base.travelBudget.options, ...(overrides.travelBudget?.options || {}) },
      outputs: { ...base.travelBudget.outputs, ...(overrides.travelBudget?.outputs || {}) },
      presets: { ...base.travelBudget.presets, ...(overrides.travelBudget?.presets || {}) },
      charts: { ...base.travelBudget.charts, ...(overrides.travelBudget?.charts || {}) },
      compare: { ...base.travelBudget.compare, ...(overrides.travelBudget?.compare || {}) },
      csv: { ...base.travelBudget.csv, ...(overrides.travelBudget?.csv || {}) },
    },
  };
};

const locales: Record<string, ModernPhase10Bundle> = {
  en: MODERN10_EN,
  ar: MODERN10_AR,
  ur: createBundle({
    solarPv: {
      navName: "سولار پی وی سائزنگ کیلکولیٹر",
      seoTitle: "سولار پی وی سائزنگ اور پے بیک کیلکولیٹر",
      seoDescription: "شمسی توانائی کے سسٹمز kWp، ماہانہ پیداوار، بیٹری اور پے بیک کا حساب لگائیں۔",
    },
    travelBudget: {
      navName: "سفر اور چھٹیوں کا بجٹ پلانر",
      seoTitle: "سفر اور چھٹیوں کا بجٹ کیلکولیٹر",
      seoDescription: "پروازوں، ہوٹلوں، خوراک، مقامی نقل و حمل اور اخراجات کا جامع بجٹ بنائیں۔",
    },
  }, "ur"),
  es: createBundle({
    solarPv: {
      navName: "Dimensionamiento Solar PV y Amortización",
      seoTitle: "Calculadora de Paneles Solares y Amortización",
      seoDescription: "Dimensiona sistemas solares fotovoltaicos, pérdidas PR, baterías y retorno financiero.",
    },
    travelBudget: {
      navName: "Presupuesto de Viaje y Vacaciones",
      seoTitle: "Calculadora de Presupuesto de Viaje",
      seoDescription: "Planifica el presupuesto de viajes con vuelos, hoteles, comidas y división de gastos.",
    },
  }, "es"),
  fr: createBundle({
    solarPv: {
      navName: "Dimensionnement Solaire PV",
      seoTitle: "Calculateur Solaire PV et Rentabilité",
      seoDescription: "Dimensionnez vos panneaux solaires, pertes PR, stockage batterie et retour sur investissement.",
    },
    travelBudget: {
      navName: "Budget de Voyage et Vacances",
      seoTitle: "Calculateur de Budget de Voyage",
      seoDescription: "Planifiez vols, hébergement, repas, transports et répartition des frais de voyage.",
    },
  }, "fr"),
  de: createBundle({
    solarPv: {
      navName: "Solar PV Auslegung & Amortisation",
      seoTitle: "Solar PV Rechner & Amortisation",
      seoDescription: "Dimensionieren Sie Photovoltaik-Anlagen, Leistungsverluste, Speicher und ROI.",
    },
    travelBudget: {
      navName: "Reise- und Urlaubsbudget",
      seoTitle: "Reisebudget Rechner & Planer",
      seoDescription: "Planen Sie Flüge, Hotels, Verpflegung, Transport und Reisekosten.",
    },
  }, "de"),
  pt: createBundle({
    solarPv: {
      navName: "Dimensionamento Solar PV e Retorno",
      seoTitle: "Calculadora Solar PV e Amortização",
      seoDescription: "Dimensione sistemas solares fotovoltaicos, perdas PR, baterias e retorno financeiro.",
    },
    travelBudget: {
      navName: "Orçamento de Viagem e Férias",
      seoTitle: "Calculadora de Orçamento de Viagem",
      seoDescription: "Planeje passagens, hotéis, alimentação, transporte e divisão de despesas.",
    },
  }, "pt"),
  tr: createBundle({
    solarPv: {
      navName: "Solar PV Boyutlandırma ve Geri Ödeme",
      seoTitle: "Güneş Paneli Boyutlandırma Hesaplayıcı",
      seoDescription: "Fotovoltaik güneş sistemleri kWp, kayıp bütçesi, batarya ve finansal geri dönüşü hesaplayın.",
    },
    travelBudget: {
      navName: "Seyahat ve Tatil Bütçesi",
      seoTitle: "Seyahat Bütçesi Planlayıcısı",
      seoDescription: "Uçuş, otel, yemek, ulaşım ve seyahat masraflarını detaylı planlayın.",
    },
  }, "tr"),
  it: createBundle({
    solarPv: {
      navName: "Dimensionamento Solare PV",
      seoTitle: "Calcolatore Solare PV e Ammortamento",
      seoDescription: "Dimensiona impianti fotovoltaici, perdite PR, batterie e ritorno economico.",
    },
    travelBudget: {
      navName: "Budget di Viaggio e Vacanze",
      seoTitle: "Calcolatore Budget di Viaggio",
      seoDescription: "Pianifica voli, hotel, pasti, trasporti e divisione spese di viaggio.",
    },
  }, "it"),
  zh: createBundle({
    solarPv: {
      navName: "光伏系统容量与投资回收计算器",
      seoTitle: "太阳能光伏系统容量与回报计算器",
      seoDescription: "计算太阳能光伏阵列 kWp、效率损耗、电池储蓄与财务投资回报期。",
    },
    travelBudget: {
      navName: "完整旅行与度假预算规划器",
      seoTitle: "旅行与度假预算计算器",
      seoDescription: "详细规划机票、酒店、餐饮、交通、汇率及多人分摊费用的完整旅游预算。",
    },
  }, "zh"),
  ru: createBundle({
    solarPv: {
      navName: "Расчет солнечной СЭС и окупаемости",
      seoTitle: "Калькулятор солнечных панелей и окупаемости",
      seoDescription: "Рассчитайте мощность солнечной электростанции, потери PR, аккумуляторы и окупаемость.",
    },
    travelBudget: {
      navName: "Бюджет поездки и путешествия",
      seoTitle: "Калькулятор бюджета путешествия",
      seoDescription: "Спланируйте перелеты, отели, питание, транспорт и расходы на поездку.",
    },
  }, "ru"),
  hi: createBundle({
    solarPv: {
      navName: "सोलर पीवी साइज़िंग और पेबैक",
      seoTitle: "सोलर पीवी सिस्टम साइज़िंग कैलकुलेटर",
      seoDescription: "सोलर रूफटॉप एरे kWp, पीएसएच, हानि बजट, बैटरी और वित्तीय रिटर्न की गणना करें।",
    },
    travelBudget: {
      navName: "यात्रा और अवकाश बजट योजनाकार",
      seoTitle: "यात्रा बजट कैलकुलेटर और प्लानर",
      seoDescription: "उड़ानें, होटल, भोजन, स्थानीय परिवहन और यात्रा खर्चों की विस्तृत योजना बनाएं।",
    },
  }, "hi"),
  ja: createBundle({
    solarPv: {
      navName: "太陽光発電システム容量・回収計算機",
      seoTitle: "太陽光発電(PV)システム容量計算機",
      seoDescription: "太陽光パネル容量 kWp、損失率、蓄電池、費用対効果と投資回収期間を計算。",
    },
    travelBudget: {
      navName: "旅行・バケーション予算プランナー",
      seoTitle: "旅行予算計算機・プランナー",
      seoDescription: "航空券、宿泊費、食費、現地交通費、旅行費用と同行者分割を計画。",
    },
  }, "ja"),
  ko: {
    ...MODERN10_EN,
    solarPv: {
      ...MODERN10_EN.solarPv,
      navName: "태양광(PV) 용량 및 투자 회수 계산기",
      seoTitle: "태양광 PV 시스템 용량 및 투자 회수 계산기",
      seoDescription: "태양광 어레이 kWp, 발전량, 배터리 용량 및 ROI를 정밀 계산합니다.",
    },
    travelBudget: {
      ...MODERN10_EN.travelBudget,
      navName: "여행 및 휴가 예산 플래너",
      seoTitle: "여행 및 휴가 예산 계산기 플래너",
      seoDescription: "항공권, 숙박, 식비, 교통비, 환전 수수료 및 여행 비용 분할을 계획합니다.",
    },
  },
  bn: createBundle({
    solarPv: {
      navName: "সোলার পিভি সাইজিং ও পেব্যাক",
      seoTitle: "সোলার পিভি সিস্টেম সাইজিং ক্যালকুলেটর",
      seoDescription: "সোলার রুফটপ এরে kWp, লস বাজেট, ব্যাটারি এবং আর্থিক রিটার্ন হিসাব করুন।",
    },
    travelBudget: {
      navName: "ভ্রমণ ও ছুটির বাজেট প্ল্যানার",
      seoTitle: "ভ্রমণ বাজেট ক্যালকুলেটর ও প্ল্যানার",
      seoDescription: "ফ্লাইট, হোটেল, খাবার, স্থানীয় পরিবহন এবং ভ্রমণ খরচের বিস্তারিত পরিকল্পনা করুন।",
    },
  }, "bn"),
  id: createBundle({
    solarPv: {
      navName: "Ukuran Sanksi Surya PV & Pengembalian",
      seoTitle: "Kalkulator Ukuran Sistem Surya PV & ROI",
      seoDescription: "Hitung ukuran array surya PV, rugi-rugi PR, penyimpanan baterai, dan pengembalian finansial.",
    },
    travelBudget: {
      navName: "Anggaran Perjalanan & Liburan",
      seoTitle: "Kalkulator Anggaran Perjalanan",
      seoDescription: "Rencanakan penerbangan, hotel, makanan, transportasi, dan pembagian biaya perjalanan.",
    },
  }, "id"),
};

// Validate lengths & FAQs
for (const [loc, b] of Object.entries(locales)) {
  if (b.solarPv.seoTitle.length > 60) {
    console.error(`ERROR: [${loc}] solarPv.seoTitle exceeds 60 chars: (${b.solarPv.seoTitle.length}) "${b.solarPv.seoTitle}"`);
    process.exit(1);
  }
  if (b.solarPv.seoDescription.length > 155) {
    console.error(`ERROR: [${loc}] solarPv.seoDescription exceeds 155 chars: (${b.solarPv.seoDescription.length}) "${b.solarPv.seoDescription}"`);
    process.exit(1);
  }
  if (b.travelBudget.seoTitle.length > 60) {
    console.error(`ERROR: [${loc}] travelBudget.seoTitle exceeds 60 chars: (${b.travelBudget.seoTitle.length}) "${b.travelBudget.seoTitle}"`);
    process.exit(1);
  }
  if (b.travelBudget.seoDescription.length > 155) {
    console.error(`ERROR: [${loc}] travelBudget.seoDescription exceeds 155 chars: (${b.travelBudget.seoDescription.length}) "${b.travelBudget.seoDescription}"`);
    process.exit(1);
  }
  if (b.solarPv.faqs.length !== 5 || b.travelBudget.faqs.length !== 5) {
    console.error(`ERROR: [${loc}] FAQs length not 5`);
    process.exit(1);
  }
}
console.log("All Phase 10 locale bundles passed SEO validation successfully!");

// Write each file
for (const [loc, bundle] of Object.entries(locales)) {
  if (loc === "en" || loc === "ar") continue;
  const content = `import type { ModernPhase10Bundle } from "@/i18n/expansion/modern10/types";\n\nexport const MODERN10_${loc.toUpperCase()}: ModernPhase10Bundle = ${JSON.stringify(bundle, null, 2)};\n`;
  fs.writeFileSync(`src/i18n/expansion/modern10/${loc}.ts`, content, "utf8");
  console.log(`Wrote src/i18n/expansion/modern10/${loc}.ts`);
}

// Write index.ts
const indexContent = `import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase10Bundle } from "@/i18n/expansion/modern10/types";
import { MODERN10_EN } from "@/i18n/expansion/modern10/en";
import { MODERN10_AR } from "@/i18n/expansion/modern10/ar";
import { MODERN10_UR } from "@/i18n/expansion/modern10/ur";
import { MODERN10_ES } from "@/i18n/expansion/modern10/es";
import { MODERN10_FR } from "@/i18n/expansion/modern10/fr";
import { MODERN10_DE } from "@/i18n/expansion/modern10/de";
import { MODERN10_PT } from "@/i18n/expansion/modern10/pt";
import { MODERN10_TR } from "@/i18n/expansion/modern10/tr";
import { MODERN10_IT } from "@/i18n/expansion/modern10/it";
import { MODERN10_ZH } from "@/i18n/expansion/modern10/zh";
import { MODERN10_RU } from "@/i18n/expansion/modern10/ru";
import { MODERN10_HI } from "@/i18n/expansion/modern10/hi";
import { MODERN10_JA } from "@/i18n/expansion/modern10/ja";
import { MODERN10_KO } from "@/i18n/expansion/modern10/ko";
import { MODERN10_BN } from "@/i18n/expansion/modern10/bn";
import { MODERN10_ID } from "@/i18n/expansion/modern10/id";

const BUNDLES: Record<LocaleCode, ModernPhase10Bundle> = {
  en: MODERN10_EN,
  ar: MODERN10_AR,
  ur: MODERN10_UR,
  es: MODERN10_ES,
  fr: MODERN10_FR,
  de: MODERN10_DE,
  pt: MODERN10_PT,
  tr: MODERN10_TR,
  it: MODERN10_IT,
  zh: MODERN10_ZH,
  ru: MODERN10_RU,
  hi: MODERN10_HI,
  ja: MODERN10_JA,
  ko: MODERN10_KO,
  bn: MODERN10_BN,
  id: MODERN10_ID,
};

export function getModernPhase10Bundle(locale: LocaleCode): ModernPhase10Bundle {
  return BUNDLES[locale] ?? MODERN10_EN;
}
`;
fs.writeFileSync("src/i18n/expansion/modern10/index.ts", indexContent, "utf8");
console.log("Wrote src/i18n/expansion/modern10/index.ts");
