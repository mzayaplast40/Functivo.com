import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase1Bundle } from "@/i18n/expansion/phase1";
import { getExpansionPhase2Bundle } from "@/i18n/expansion/phase2";
import { getExpansionPhase3Bundle } from "@/i18n/expansion/phase3";
import { getExpansionPhase4Bundle } from "@/i18n/expansion/phase4";
import { getExpansionPhase6Bundle } from "@/i18n/expansion/phase6";
import { getExpansionPhase7Bundle } from "@/i18n/expansion/phase7";
import { getExpansionPhase8Bundle } from "@/i18n/expansion/phase8";
import { getExpansionPhase9Bundle } from "@/i18n/expansion/phase9";
import { getExpansionPhase10Bundle } from "@/i18n/expansion/phase10";
import { IT_CALCS_A } from "@/i18n/it-calcs-a";
import { IT_CALCS_B } from "@/i18n/it-calcs-b";
import { IT_CALCS_C } from "@/i18n/it-calcs-c";
import { translateCalcLabelToItalian } from "@/i18n/it-calc-labels";

const IT_CALCS_ALL: Record<string, [name: string, description: string]> = {
  ...IT_CALCS_A,
  ...IT_CALCS_B,
  ...IT_CALCS_C,
};
import { BN_CALCS_A } from "@/i18n/bn-calcs-a";
import { BN_CALCS_B } from "@/i18n/bn-calcs-b";
import { BN_CALCS_C } from "@/i18n/bn-calcs-c";
import { translateCalcLabelToBengali } from "@/i18n/bn-calc-labels";

const BN_CALCS_ALL: Record<string, [name: string, description: string]> = {
  ...BN_CALCS_A,
  ...BN_CALCS_B,
  ...BN_CALCS_C,
};
import { ID_CALCS_A } from "@/i18n/id-calcs-a";
import { ID_CALCS_B } from "@/i18n/id-calcs-b";
import { ID_CALCS_C } from "@/i18n/id-calcs-c";
import { translateCalcLabelToIndonesian } from "@/i18n/id-calc-labels";
import { translateCalcLabelToRussian } from "@/i18n/ru-calc-labels";

const ID_CALCS_ALL: Record<string, [name: string, description: string]> = {
  ...ID_CALCS_A,
  ...ID_CALCS_B,
  ...ID_CALCS_C,
};
import { UR_CALCS_A } from "@/i18n/ur-calcs-a";
import { UR_CALCS_B } from "@/i18n/ur-calcs-b";
import { UR_CALCS_C } from "@/i18n/ur-calcs-c";
import { translateCalcLabelToUrdu } from "@/i18n/ur-calc-labels";

const UR_CALCS_ALL: Record<string, [name: string, description: string]> = {
  ...UR_CALCS_A,
  ...UR_CALCS_B,
  ...UR_CALCS_C,
};
import {
  TECH_BREAKDOWN_LABELS_AR,
  TECH_CALC_DESCRIPTIONS,
  TECH_CALC_NAMES,
  TECH_FIELD_LABELS_EXTRA,
  TECH_METRIC_LABELS_AR,
  TECH_SCHEDULE_HEADERS_AR,
} from "@/i18n/tech-copy";
import {
  EDU_BREAKDOWN_LABELS_AR,
  EDU_CALC_DESCRIPTIONS,
  EDU_CALC_NAMES,
  EDU_FIELD_LABELS_EXTRA,
  EDU_METRIC_LABELS_AR,
  EDU_SCHEDULE_HEADERS_AR,
} from "@/i18n/education-copy";
import {
  DT_BREAKDOWN_LABELS_AR,
  DT_CALC_DESCRIPTIONS,
  DT_CALC_NAMES,
  DT_FIELD_LABELS_EXTRA,
  DT_METRIC_LABELS_AR,
  DT_SCHEDULE_HEADERS_AR,
} from "@/i18n/datetime-copy";
import { CALC_EXTRA_A } from "@/i18n/calc-names-extra-a";
import { CALC_EXTRA_B } from "@/i18n/calc-names-extra-b";
import { BREAKDOWN_LABELS_EXTRA, SCHEDULE_HEADERS_EXTRA } from "@/i18n/calc-labels-extra";
import { MISSING_LABELS_AR, MISSING_LABELS_EXTRA } from "@/i18n/calc-missing-labels";
import { OPTIONS_CORE_ALL } from "@/i18n/calc-options-core";
import { METRICS_ALL_A } from "@/i18n/calc-metrics-all-a";
import { METRICS_ALL_B } from "@/i18n/calc-metrics-all-b";
import { METRICS_ALL_C, METRICS_AR_EXTRA } from "@/i18n/calc-metrics-all-c";
import {
  ECOM_BREAKDOWN_AR,
  ECOM_CALC_EXTRA,
  ECOM_FIELD_LABELS_EXTRA,
  ECOM_METRICS_AR,
  ECOM_SCHEDULE_AR,
} from "@/i18n/ecommerce-copy";
import {
  TRENDING_BREAKDOWN_AR,
  TRENDING_BREAKDOWN_EXTRA,
  TRENDING_CALC_EXTRA,
  TRENDING_FIELD_LABELS_EXTRA,
  TRENDING_METRICS_AR,
  TRENDING_SCHEDULE_AR,
  TRENDING_SCHEDULE_EXTRA,
} from "@/i18n/trending-copy";
import {
  WORLD_TOP_BREAKDOWN_AR,
  WORLD_TOP_BREAKDOWN_EXTRA,
  WORLD_TOP_CALC_EXTRA,
  WORLD_TOP_FIELD_LABELS_EXTRA,
  WORLD_TOP_METRICS_AR,
  WORLD_TOP_SCHEDULE_AR,
  WORLD_TOP_SCHEDULE_EXTRA,
} from "@/i18n/world-top-copy";
import {
  CONSTRUCTION_EXTRA_BREAKDOWN_AR,
  CONSTRUCTION_EXTRA_BREAKDOWN_EXTRA,
  CONSTRUCTION_EXTRA_CALC,
  CONSTRUCTION_EXTRA_FIELD_LABELS,
  CONSTRUCTION_EXTRA_SCHEDULE_AR,
  CONSTRUCTION_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/construction-extra-copy";
import {
  HEALTH_EXTRA_BREAKDOWN_AR,
  HEALTH_EXTRA_BREAKDOWN_EXTRA,
  HEALTH_EXTRA_CALC,
  HEALTH_EXTRA_FIELD_LABELS,
  HEALTH_EXTRA_SCHEDULE_AR,
  HEALTH_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/health-extra-copy";
import {
  HEALTH_STAGE1_BREAKDOWN_AR,
  HEALTH_STAGE1_BREAKDOWN_EXTRA,
  HEALTH_STAGE1_CALC,
  HEALTH_STAGE1_FIELD_LABELS,
  HEALTH_STAGE1_METRICS_AR,
  HEALTH_STAGE1_SCHEDULE_AR,
  HEALTH_STAGE1_SCHEDULE_EXTRA,
} from "@/i18n/health-stage1-copy";
import {
  HEALTH_STAGE2_BREAKDOWN_AR,
  HEALTH_STAGE2_BREAKDOWN_EXTRA,
  HEALTH_STAGE2_CALC,
  HEALTH_STAGE2_FIELD_LABELS,
  HEALTH_STAGE2_METRICS_AR,
  HEALTH_STAGE2_SCHEDULE_AR,
  HEALTH_STAGE2_SCHEDULE_EXTRA,
} from "@/i18n/health-stage2-copy";
import {
  HEALTH_STAGE3_BREAKDOWN_AR,
  HEALTH_STAGE3_BREAKDOWN_EXTRA,
  HEALTH_STAGE3_CALC,
  HEALTH_STAGE3_FIELD_LABELS,
  HEALTH_STAGE3_METRICS_AR,
  HEALTH_STAGE3_SCHEDULE_AR,
  HEALTH_STAGE3_SCHEDULE_EXTRA,
} from "@/i18n/health-stage3-copy";
import {
  HEALTH_STAGE4_BREAKDOWN_AR,
  HEALTH_STAGE4_BREAKDOWN_EXTRA,
  HEALTH_STAGE4_CALC,
  HEALTH_STAGE4_FIELD_LABELS,
  HEALTH_STAGE4_METRICS_AR,
  HEALTH_STAGE4_SCHEDULE_AR,
  HEALTH_STAGE4_SCHEDULE_EXTRA,
} from "@/i18n/health-stage4-copy";
import {
  HEALTH_STAGE5_BREAKDOWN_AR,
  HEALTH_STAGE5_BREAKDOWN_EXTRA,
  HEALTH_STAGE5_CALC,
  HEALTH_STAGE5_FIELD_LABELS,
  HEALTH_STAGE5_METRICS_AR,
  HEALTH_STAGE5_SCHEDULE_AR,
  HEALTH_STAGE5_SCHEDULE_EXTRA,
} from "@/i18n/health-stage5-copy";
import {
  HEALTH_STAGE6_BREAKDOWN_AR,
  HEALTH_STAGE6_BREAKDOWN_EXTRA,
  HEALTH_STAGE6_CALC,
  HEALTH_STAGE6_FIELD_LABELS,
  HEALTH_STAGE6_METRICS_AR,
  HEALTH_STAGE6_SCHEDULE_AR,
  HEALTH_STAGE6_SCHEDULE_EXTRA,
} from "@/i18n/health-stage6-copy";
import {
  HEALTH_STAGE7_BREAKDOWN_AR,
  HEALTH_STAGE7_BREAKDOWN_EXTRA,
  HEALTH_STAGE7_CALC,
  HEALTH_STAGE7_FIELD_LABELS,
  HEALTH_STAGE7_METRICS_AR,
  HEALTH_STAGE7_SCHEDULE_AR,
  HEALTH_STAGE7_SCHEDULE_EXTRA,
} from "@/i18n/health-stage7-copy";
import {
  HEALTH_STAGE8_BREAKDOWN_AR,
  HEALTH_STAGE8_BREAKDOWN_EXTRA,
  HEALTH_STAGE8_CALC,
  HEALTH_STAGE8_FIELD_LABELS,
  HEALTH_STAGE8_METRICS_AR,
  HEALTH_STAGE8_SCHEDULE_AR,
  HEALTH_STAGE8_SCHEDULE_EXTRA,
} from "@/i18n/health-stage8-copy";
import {
  HEALTH_STAGE9_BREAKDOWN_AR,
  HEALTH_STAGE9_BREAKDOWN_EXTRA,
  HEALTH_STAGE9_CALC,
  HEALTH_STAGE9_FIELD_LABELS,
  HEALTH_STAGE9_METRICS_AR,
  HEALTH_STAGE9_SCHEDULE_AR,
  HEALTH_STAGE9_SCHEDULE_EXTRA,
} from "@/i18n/health-stage9-copy";
import {
  HEALTH_STAGE10_BREAKDOWN_AR,
  HEALTH_STAGE10_BREAKDOWN_EXTRA,
  HEALTH_STAGE10_CALC,
  HEALTH_STAGE10_FIELD_LABELS,
  HEALTH_STAGE10_METRICS_AR,
  HEALTH_STAGE10_SCHEDULE_AR,
  HEALTH_STAGE10_SCHEDULE_EXTRA,
} from "@/i18n/health-stage10-copy";
import {
  HEALTH_STAGE11_BREAKDOWN_AR,
  HEALTH_STAGE11_BREAKDOWN_EXTRA,
  HEALTH_STAGE11_CALC,
  HEALTH_STAGE11_FIELD_LABELS,
  HEALTH_STAGE11_METRICS_AR,
  HEALTH_STAGE11_SCHEDULE_AR,
  HEALTH_STAGE11_SCHEDULE_EXTRA,
} from "@/i18n/health-stage11-copy";
import {
  HEALTH_STAGE12_BREAKDOWN_AR,
  HEALTH_STAGE12_BREAKDOWN_EXTRA,
  HEALTH_STAGE12_CALC,
  HEALTH_STAGE12_FIELD_LABELS,
  HEALTH_STAGE12_METRICS_AR,
  HEALTH_STAGE12_SCHEDULE_AR,
  HEALTH_STAGE12_SCHEDULE_EXTRA,
} from "@/i18n/health-stage12-copy";
import {
  HEALTH_STAGE13_BREAKDOWN_AR,
  HEALTH_STAGE13_BREAKDOWN_EXTRA,
  HEALTH_STAGE13_CALC,
  HEALTH_STAGE13_FIELD_LABELS,
  HEALTH_STAGE13_METRICS_AR,
  HEALTH_STAGE13_METRICS_EXTRA,
  HEALTH_STAGE13_OPTIONS_AR,
  HEALTH_STAGE13_OPTIONS_EXTRA,
  HEALTH_STAGE13_SCHEDULE_AR,
  HEALTH_STAGE13_SCHEDULE_EXTRA,
} from "@/i18n/health-stage13-copy";
import {
  TECH_EXTRA_BREAKDOWN_AR,
  TECH_EXTRA_BREAKDOWN_EXTRA,
  TECH_EXTRA_CALC,
  TECH_EXTRA_FIELD_LABELS,
  TECH_EXTRA_SCHEDULE_AR,
  TECH_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/tech-extra-copy";
import {
  CURRENCY_EXTRA_BREAKDOWN_AR,
  CURRENCY_EXTRA_BREAKDOWN_EXTRA,
  CURRENCY_EXTRA_CALC,
  CURRENCY_EXTRA_FIELD_LABELS,
  CURRENCY_EXTRA_SCHEDULE_AR,
  CURRENCY_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/currency-extra-copy";
import {
  PHASE5_EXTRA_BREAKDOWN_AR,
  PHASE5_EXTRA_BREAKDOWN_EXTRA,
  PHASE5_EXTRA_CALC,
  PHASE5_EXTRA_FIELD_LABELS,
  PHASE5_EXTRA_SCHEDULE_AR,
  PHASE5_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/phase5-extra-copy";
import {
  TRAVEL_TECH_EXTRA_BREAKDOWN_AR,
  TRAVEL_TECH_EXTRA_BREAKDOWN_EXTRA,
  TRAVEL_TECH_EXTRA_CALC,
  TRAVEL_TECH_EXTRA_FIELD_LABELS,
  TRAVEL_TECH_EXTRA_SCHEDULE_AR,
  TRAVEL_TECH_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/travel-tech-extra-copy";
import {
  FINAL_EXTRA_BREAKDOWN_AR,
  FINAL_EXTRA_BREAKDOWN_EXTRA,
  FINAL_EXTRA_CALC,
  FINAL_EXTRA_FIELD_LABELS,
  FINAL_EXTRA_SCHEDULE_AR,
  FINAL_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/final-extra-copy";
import {
  PHASE2_EXTRA_BREAKDOWN_AR,
  PHASE2_EXTRA_BREAKDOWN_EXTRA,
  PHASE2_EXTRA_CALC,
  PHASE2_EXTRA_FIELD_LABELS,
  PHASE2_EXTRA_SCHEDULE_AR,
  PHASE2_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/phase2-extra-copy";
import {
  GLOBAL_DEMAND_EXTRA_BREAKDOWN_AR,
  GLOBAL_DEMAND_EXTRA_BREAKDOWN_EXTRA,
  GLOBAL_DEMAND_EXTRA_CALC,
  GLOBAL_DEMAND_EXTRA_FIELD_LABELS,
  GLOBAL_DEMAND_EXTRA_SCHEDULE_AR,
  GLOBAL_DEMAND_EXTRA_SCHEDULE_EXTRA,
} from "@/i18n/global-demand-extra-copy";
import {
  TOP_DEMAND_BATCH2_BREAKDOWN_AR,
  TOP_DEMAND_BATCH2_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH2_CALC,
  TOP_DEMAND_BATCH2_FIELD_LABELS,
  TOP_DEMAND_BATCH2_SCHEDULE_AR,
  TOP_DEMAND_BATCH2_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch2-copy";
import {
  TOP_DEMAND_BATCH3_BREAKDOWN_AR,
  TOP_DEMAND_BATCH3_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH3_CALC,
  TOP_DEMAND_BATCH3_FIELD_LABELS,
  TOP_DEMAND_BATCH3_SCHEDULE_AR,
  TOP_DEMAND_BATCH3_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch3-copy";
import {
  TOP_DEMAND_BATCH4_BREAKDOWN_AR,
  TOP_DEMAND_BATCH4_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH4_CALC,
  TOP_DEMAND_BATCH4_FIELD_LABELS,
  TOP_DEMAND_BATCH4_SCHEDULE_AR,
  TOP_DEMAND_BATCH4_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch4-copy";
import {
  TOP_DEMAND_BATCH5_BREAKDOWN_AR,
  TOP_DEMAND_BATCH5_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH5_CALC,
  TOP_DEMAND_BATCH5_FIELD_LABELS,
  TOP_DEMAND_BATCH5_SCHEDULE_AR,
  TOP_DEMAND_BATCH5_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch5-copy";
import {
  TOP_DEMAND_BATCH6_BREAKDOWN_AR,
  TOP_DEMAND_BATCH6_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH6_CALC,
  TOP_DEMAND_BATCH6_FIELD_LABELS,
  TOP_DEMAND_BATCH6_SCHEDULE_AR,
  TOP_DEMAND_BATCH6_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch6-copy";
import {
  TOP_DEMAND_BATCH7_BREAKDOWN_AR,
  TOP_DEMAND_BATCH7_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH7_CALC,
  TOP_DEMAND_BATCH7_FIELD_LABELS,
  TOP_DEMAND_BATCH7_SCHEDULE_AR,
  TOP_DEMAND_BATCH7_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch7-copy";
import {
  TOP_DEMAND_BATCH8_BREAKDOWN_AR,
  TOP_DEMAND_BATCH8_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH8_CALC,
  TOP_DEMAND_BATCH8_FIELD_LABELS,
  TOP_DEMAND_BATCH8_SCHEDULE_AR,
  TOP_DEMAND_BATCH8_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch8-copy";
import {
  TOP_DEMAND_BATCH9_BREAKDOWN_AR,
  TOP_DEMAND_BATCH9_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH9_CALC,
  TOP_DEMAND_BATCH9_FIELD_LABELS,
  TOP_DEMAND_BATCH9_SCHEDULE_AR,
  TOP_DEMAND_BATCH9_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch9-copy";
import {
  TOP_DEMAND_BATCH10_BREAKDOWN_AR,
  TOP_DEMAND_BATCH10_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH10_CALC,
  TOP_DEMAND_BATCH10_FIELD_LABELS,
  TOP_DEMAND_BATCH10_SCHEDULE_AR,
  TOP_DEMAND_BATCH10_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch10-copy";
import {
  TOP_DEMAND_BATCH11_BREAKDOWN_AR,
  TOP_DEMAND_BATCH11_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH11_CALC,
  TOP_DEMAND_BATCH11_FIELD_LABELS,
  TOP_DEMAND_BATCH11_SCHEDULE_AR,
  TOP_DEMAND_BATCH11_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch11-copy";
import {
  TOP_DEMAND_BATCH12_BREAKDOWN_AR,
  TOP_DEMAND_BATCH12_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH12_CALC,
  TOP_DEMAND_BATCH12_FIELD_LABELS,
  TOP_DEMAND_BATCH12_SCHEDULE_AR,
  TOP_DEMAND_BATCH12_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch12-copy";
import {
  TOP_DEMAND_BATCH13_BREAKDOWN_AR,
  TOP_DEMAND_BATCH13_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH13_CALC,
  TOP_DEMAND_BATCH13_FIELD_LABELS,
  TOP_DEMAND_BATCH13_SCHEDULE_AR,
  TOP_DEMAND_BATCH13_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch13-copy";
import {
  TOP_DEMAND_BATCH14_BREAKDOWN_AR,
  TOP_DEMAND_BATCH14_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH14_CALC,
  TOP_DEMAND_BATCH14_FIELD_LABELS,
  TOP_DEMAND_BATCH14_SCHEDULE_AR,
  TOP_DEMAND_BATCH14_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch14-copy";
import {
  TOP_DEMAND_BATCH15_BREAKDOWN_AR,
  TOP_DEMAND_BATCH15_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH15_CALC,
  TOP_DEMAND_BATCH15_FIELD_LABELS,
  TOP_DEMAND_BATCH15_SCHEDULE_AR,
  TOP_DEMAND_BATCH15_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch15-copy";
import {
  TOP_DEMAND_BATCH16_BREAKDOWN_AR,
  TOP_DEMAND_BATCH16_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH16_CALC,
  TOP_DEMAND_BATCH16_FIELD_LABELS,
  TOP_DEMAND_BATCH16_SCHEDULE_AR,
  TOP_DEMAND_BATCH16_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch16-copy";
import {
  TOP_DEMAND_BATCH17_BREAKDOWN_AR,
  TOP_DEMAND_BATCH17_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH17_CALC,
  TOP_DEMAND_BATCH17_FIELD_LABELS,
  TOP_DEMAND_BATCH17_SCHEDULE_AR,
  TOP_DEMAND_BATCH17_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch17-copy";
import {
  TOP_DEMAND_BATCH18_BREAKDOWN_AR,
  TOP_DEMAND_BATCH18_BREAKDOWN_EXTRA,
  TOP_DEMAND_BATCH18_CALC,
  TOP_DEMAND_BATCH18_FIELD_LABELS,
  TOP_DEMAND_BATCH18_SCHEDULE_AR,
  TOP_DEMAND_BATCH18_SCHEDULE_EXTRA,
} from "@/i18n/top-demand-batch18-copy";

export interface LocalizedCalcMeta {
  name: string;
  description: string;
}

const CALC_NAMES: Record<string, Partial<Record<LocaleCode, string>>> = {
  "compound-interest": {
    en: "Compound Interest & Inflation Growth",
    ar: "حاسبة الفائدة المركبة والتضخم",
    es: "Interés Compuesto e Inflación",
    fr: "Intérêts Composés et Inflation",
    de: "Zinseszins & Inflationsrechner",
    pt: "Juros Compostos e Inflação",
    tr: "Bileşik Faiz ve Enflasyon",
    zh: "复利与通胀收益计算器",
    ru: "Сложный процент и инфляция",
    hi: "चक्रवृद्धि ब्याज और मुद्रास्फीति",
    ja: "複利・インフレ成長計算機",
    ko: "복리 및 인플레이션 수익 계산기",
  },
  "mortgage-amortization": {
    en: "Mortgage & Extra Payment Amortization",
    ar: "حاسبة القرض العقاري وجدول السداد",
    es: "Amortización Hipotecaria",
    fr: "Amortissement de Prêt Immobilier",
    de: "Hypotheken- & Tilgungsrechner",
    pt: "Amortização de Financiamento",
    tr: "Konut Kredisi ve Erken Ödeme",
    zh: "房贷摊销与提前还款",
    ru: "Ипотечный калькулятор",
    hi: "होम लोन और ईएमआई तालिका",
    ja: "住宅ローン返済・繰上返済",
    ko: "주택담보대출 상환 및 중도상환 계산기",
  },
  "npv-irr": {
    en: "NPV & IRR Investment Analyzer",
    ar: "محلل صافي القيمة الحالية والعائد الداخلي",
    es: "Analizador VAN y TIR (NPV / IRR)",
    fr: "Analyseur VAN et TRI (NPV / IRR)",
    de: "Kapitalwert (NPV) & IRR-Rechner",
    pt: "Analisador de VPL e TIR",
    tr: "NPV ve IRR Yatırım Analizi",
    zh: "净现值 (NPV) 与内部收益率 (IRR)",
    ru: "Анализатор NPV и IRR",
    hi: "NPV और IRR निवेश विश्लेषक",
    ja: "NPV・IRR 投資採算分析",
    ko: "NPV·IRR 투자 타당성 분석기",
  },
  "retirement-fire": {
    en: "Retirement / 401(k) & FIRE Planner",
    ar: "مخطط التقاعد والاستقلال المالي FIRE",
    es: "Planificador de Jubilación y FIRE",
    fr: "Planificateur Retraite et FIRE",
    de: "Ruhestands- & FIRE-Planer",
    pt: "Planejador de Aposentadoria e FIRE",
    tr: "Emeklilik ve FIRE Planlayıcı",
    zh: "退休规划与 FIRE 财务自由",
    ru: "Пенсионный план и FIRE",
    hi: "रिटायरमेंट और FIRE प्लानर",
    ja: "老後資金・FIRE 資産計画",
    ko: "은퇴 자금·FIRE 조기은퇴 플래너",
  },
  "global-vat-gst": {
    en: "Global VAT / GST Tax Calculator",
    ar: "حاسبة ضريبة القيمة المضافة العالمية",
    es: "Calculadora Global de IVA / GST",
    fr: "Calculatrice Mondiale de TVA",
    de: "Globaler MwSt.- & Umsatzsteuerrechner",
    pt: "Calculadora Global de Impostos (IVA)",
    tr: "Küresel KDV / GST Hesaplayıcı",
    zh: "全球增值税 (VAT/GST) 计算器",
    ru: "Калькулятор НДС (VAT / GST)",
    hi: "वैश्विक GST / VAT कैलकुलेटर",
    ja: "グローバル消費税・VAT計算",
    ko: "글로벌 부가가치세(VAT/GST) 계산기",
  },
  "progressive-income-tax": {
    en: "Progressive Income Tax Estimator",
    ar: "حاسبة ضريبة الدخل التصاعدية",
    es: "Estimador de Impuesto sobre la Renta",
    fr: "Simulateur d'Impôt Progressif",
    de: "Progressiver Einkommensteuerrechner",
    pt: "Estimador de Imposto Progressivo",
    tr: "Artan Oranlı Gelir Vergisi",
    zh: "累进个人所得税估算器",
    ru: "Прогрессивный подоходный налог",
    hi: "प्रगतिशील आयकर अनुमानक",
    ja: "累進所得税シミュレーター",
    ko: "누진 소득세 시뮬레이터",
  },
  "currency-converter": {
    en: "Global Currency & Bank Spread Converter",
    ar: "محول العملات وهامش التحويل البنكي",
    es: "Conversor de Divisas y Comisión",
    fr: "Convertisseur de Devises et Frais",
    de: "Währungsrechner & Bankgebühren",
    pt: "Conversor de Moedas e Spread",
    tr: "Küresel Döviz ve Makas Hesaplayıcı",
    zh: "全球汇率与银行点差换算器",
    ru: "Конвертер валют и спреда",
    hi: "वैश्विक मुद्रा और स्प्रेड परिवर्तक",
    ja: "外貨両替・為替スプレッド計算",
    ko: "글로벌 환율 및 은행 스프레드 계산기",
  },
  "forex-pip-position": {
    en: "Forex Position Size, Pip Value & Margin",
    ar: "حاسبة حجم العقد وقيمة النقطة والهامش",
    es: "Tamaño de Posición Forex y Pip",
    fr: "Taille de Position Forex et Pip",
    de: "Forex-Positionsgröße & Pip-Wert",
    pt: "Tamanho de Posição Forex e Pip",
    tr: "Forex Lot, Pip ve Teminat",
    zh: "外汇仓位、点值与保证金",
    ru: "Размер позиции Форекс и пипс",
    hi: "फॉरेक्स पोजीशन साइज और पिप मूल्य",
    ja: "FXロット数・ピップ価値・証拠金",
    ko: "FX 포지션 크기·핍 가치·증거금 계산기",
  },
  "scientific-functions": {
    en: "Scientific & Trigonometric Functions",
    ar: "الحاسبة العلمية والدوال المثلثية",
    es: "Funciones Científicas y Trigonometría",
    fr: "Fonctions Scientifiques et Trigonométrie",
    de: "Wissenschaftliche & Trig-Funktionen",
    pt: "Funções Científicas e Trigonometria",
    tr: "Bilimsel ve Trigonometrik Fonksiyonlar",
    zh: "科学计算与三角函数引擎",
    ru: "Научные и тригонометрические функции",
    hi: "वैज्ञानिक और त्रिकोणमितीय फलन",
    ja: "科学技術・三角関数計算機",
    ko: "공학용·삼각함수 계산기",
  },
  "statistics-normal": {
    en: "Statistics & Standard Deviation Analyzer",
    ar: "محلل الإحصاء والانحراف المعياري",
    es: "Analizador Estadístico y Desviación",
    fr: "Analyse Statistique et Écart-Type",
    de: "Statistik & Standardabweichung",
    pt: "Analisador Estatístico e Desvio Padrão",
    tr: "İstatistik ve Standart Sapma",
    zh: "统计学与标准差分析器",
    ru: "Статистика и стандартное отклонение",
    hi: "सांख्यिकी और मानक विचलन विश्लेषक",
    ja: "統計・標準偏差アナライザー",
    ko: "통계 및 표준편차 분석기",
  },
  "unit-converter": {
    en: "Global Metric ↔ Imperial Unit Converter",
    ar: "محول الوحدات العالمي المتري والإمبراطوري",
    es: "Conversor Métrico ↔ Imperial",
    fr: "Convertisseur Métrique ↔ Impérial",
    de: "Metrisch ↔ Imperial Einheitenrechner",
    pt: "Conversor Métrico ↔ Imperial",
    tr: "Metrik ↔ Emperyal Birim Dönüştürücü",
    zh: "公制与英制单位换算器",
    ru: "Конвертер метрических и имперских единиц",
    hi: "मीट्रिक ↔ इंपीरियल इकाई परिवर्तक",
    ja: "メートル法・ヤードポンド法変換",
    ko: "글로벌 미터법 ↔ 야드파운드법 단위 변환기",
  },
  "ev-trip-planner": {
    en: "EV Charging & Trip Cost Planner",
    ar: "مخطط شحن وتكلفة رحلات السيارات الكهربائية",
    es: "Planificador de Carga y Viaje EV",
    fr: "Planificateur de Recharge et Trajet VE",
    de: "E-Auto Lade- & Reisekostenplaner",
    pt: "Planejador de Viagem e Recarga EV",
    tr: "Elektrikli Araç Şarj ve Yol Planı",
    zh: "电动车续航充电与行程费用",
    ru: "Планировщик зарядки и поездок электромобиля",
    hi: "EV चार्जिंग और यात्रा लागत योजनाकार",
    ja: "EV 充電・ドライブ費用プランナー",
    ko: "전기차(EV) 충전 및 주행 비용 플래너",
  },
  "concrete-slab": {
    en: "Concrete Slab & Bag Estimator",
    ar: "حاسبة حجم الخرسانة وعدد الأكياس",
    es: "Calculadora de Volumen de Hormigón",
    fr: "Calculateur de Volume de Béton",
    de: "Betonvolumen- & Sackrechner",
    pt: "Calculadora de Volume de Concreto",
    tr: "Beton Hacmi ve Torba Hesaplayıcı",
    zh: "混凝土方量与水泥袋数估算",
    ru: "Калькулятор объёма бетона",
    hi: "कंक्रीट स्लैब और बैग अनुमानक",
    ja: "コンクリート体積・袋数見積",
    ko: "콘크리트 슬래브 물량·포대 계산기",
  },
  "solar-pv-sizing": {
    en: "Solar PV System Sizing & Payback",
    ar: "حاسبة تصميم الطاقة الشمسية وفترة الاسترداد",
    es: "Dimensionamiento Solar FV y Retorno",
    fr: "Dimensionnement Solaire PV",
    de: "Solar-PV Auslegung & Amortisation",
    pt: "Dimensionamento Solar Fotovoltaico",
    tr: "Güneş Enerjisi Sistemi ve Geri Dönüş",
    zh: "光伏太阳能装机容量与回本周期",
    ru: "Расчёт солнечной электростанции",
    hi: "सोलर PV सिस्टम आकार और पेबैक",
    ja: "太陽光発電容量・投資回収計算",
    ko: "태양광 발전 용량·회수 기간 계산기",
  },
  "bmr-tdee-macros": {
    en: "Mifflin-St Jeor BMR, TDEE & Calorie Goal Planner",
    ar: "حاسبة السعرات الحرارية ومعدل الأيض (BMR & TDEE)",
    es: "Calculadora TMB, TDEE y Objetivos Calóricos",
    fr: "Calculateur MB, DEJ et Objectifs Caloriques",
    de: "Mifflin-St Jeor BMR, TDEE & Kalorienziel-Planer",
    pt: "Calculadora TMB, TDEE e Metas Calóricas",
    tr: "Mifflin-St Jeor BMR, TDEE ve Kalori Hedefi",
    zh: "基础代谢 BMR、TDEE 与增减重热量规划",
    ru: "BMR, TDEE (Миффлин) и план калорий",
    hi: "Mifflin-St Jeor BMR, TDEE व कैलोरी लक्ष्य",
    ja: "基礎代謝 BMR・TDEE・減量増量カロリー計算",
    ko: "기초대사량(BMR)·TDEE·칼로리 목표 플래너",
  },
  "roi-cagr": {
    en: "ROI & CAGR Growth Calculator",
    ar: "حاسبة العائد على الاستثمار ومعدل النمو CAGR",
    es: "Calculadora de ROI y CAGR",
    fr: "Calculateur ROI et TCAC (CAGR)",
    de: "ROI- & CAGR-Wachstumsrechner",
    pt: "Calculadora de ROI e CAGR",
    tr: "ROI ve CAGR Büyüme Hesaplayıcı",
    zh: "投资回报率 ROI 与年复合增长率 CAGR",
    ru: "Калькулятор ROI и CAGR",
    hi: "ROI और CAGR वृद्धि कैलकुलेटर",
    ja: "ROI・年平均成長率 (CAGR) 計算",
    ko: "ROI·연평균 성장률(CAGR) 계산기",
  },
  "forex-profit-loss": {
    en: "Forex Trade Profit & Loss Calculator",
    ar: "حاسبة أرباح وخسائر صفقات الفوركس",
    es: "Calculadora de Ganancias y Pérdidas Forex",
    fr: "Calculateur Profit & Perte Forex",
    de: "Forex Gewinn- & Verlustrechner",
    pt: "Calculadora de Lucro e Perda Forex",
    tr: "Forex Kâr ve Zarar Hesaplayıcı",
    zh: "外汇交易盈亏与点差计算器",
    ru: "Калькулятор прибыли и убытка Форекс",
    hi: "फॉरेक्स लाभ और हानि कैलकुलेटर",
    ja: "FX 損益・スプレッド計算機",
    ko: "FX 거래 손익·스프레드 계산기",
  },
  "quadratic-solver": {
    en: "Quadratic Equation & Vertex Solver",
    ar: "حلّال المعادلة التربيعية ورأس القطع",
    es: "Solucionador de Ecuación Cuadrática",
    fr: "Résolveur d'Équation du Second Degré",
    de: "Quadratische Gleichungen & Scheitelpunkt",
    pt: "Resolvedor de Equação Quadrática",
    tr: "İkinci Dereceden Denklem Çözücü",
    zh: "一元二次方程与顶点求解器",
    ru: "Решатель квадратных уравнений",
    hi: "द्विघात समीकरण और शीर्ष सॉल्वर",
    ja: "二次方程式・頂点ソルバー",
    ko: "이차방정식 및 꼭짓점 계산기",
  },
  "fuel-efficiency": {
    en: "Fuel Cost, L/100km ↔ MPG & CO₂",
    ar: "حاسبة استهلاك الوقود والانبعاثات",
    es: "Costo de Combustible, L/100km ↔ MPG",
    fr: "Coût Carburant, L/100km ↔ MPG & CO₂",
    de: "Spritkosten, L/100km ↔ MPG & CO₂",
    pt: "Custo de Combustível e Consumo",
    tr: "Yakıt Maliyeti, L/100km ↔ MPG",
    zh: "油耗换算 (L/100km ↔ MPG) 与油费",
    ru: "Расход топлива и выбросы CO₂",
    hi: "ईंधन लागत, माइलेज और CO₂",
    ja: "燃費換算・燃料費・CO₂計算",
    ko: "연비 환산(L/100km ↔ MPG)·유류비·CO₂",
  },
  "tile-flooring": {
    en: "Tile & Flooring Pack Estimator",
    ar: "حاسبة كمية البلاط والأرضيات",
    es: "Calculadora de Baldosas y Pisos",
    fr: "Calculateur de Carrelage et Sols",
    de: "Fliesen- & Bodenbelagsrechner",
    pt: "Calculadora de Pisos e Azulejos",
    tr: "Fayans ve Parke Paket Hesaplayıcı",
    zh: "瓷砖与地板用量估算器",
    ru: "Калькулятор плитки и напольных покрытий",
    hi: "टाइल और फ्लोरिंग बॉक्स अनुमानक",
    ja: "タイル・床材パック数見積",
    ko: "타일·바닥재 소요량 계산기",
  },
  "overtime-gross-pay": {
    en: "Weekly Work & Overtime Pay Calculator",
    ar: "حاسبة ساعات العمل والأجر الإضافي",
    es: "Calculadora de Horas Extras y Salario",
    fr: "Calculateur d'Heures Supplémentaires",
    de: "Arbeitszeit- & Überstundenrechner",
    pt: "Calculadora de Horas Extras e Salário",
    tr: "Haftalık Çalışma ve Fazla Mesai",
    zh: "周工时与加班费计算器",
    ru: "Калькулятор сверхурочных и зарплаты",
    hi: "साप्ताहिक कार्य और ओवरटाइम वेतन",
    ja: "勤務時間・残業代計算機",
    ko: "주간 근무시간 및 연장근로수당 계산기",
  },
  "margin-breakeven": {
    en: "Break-Even, Gross Margin & Markup Analyzer",
    ar: "حاسبة نقطة التعادل وهامش الربح والتسعير",
    es: "Punto de Equilibrio y Margen Bruto",
    fr: "Seuil de Rentabilité et Marge Brute",
    de: "Break-Even, Bruttomarge & Aufschlag",
    pt: "Ponto de Equilíbrio e Margem Bruta",
    tr: "Başabaş Noktası ve Kâr Marjı",
    zh: "盈亏平衡点与毛利率分析器",
    ru: "Точка безубыточности и маржинальность",
    hi: "ब्रेक-ईवन और सकल मार्जिन विश्लेषक",
    ja: "損益分岐点・粗利率・値入率分析",
    ko: "손익분기점·매출총이익률·마크업 분석기",
  },
  "saas-unit-economics": {
    en: "SaaS LTV, CAC & Payback Calculator",
    ar: "حاسبة اقتصاديات الاشتراكات LTV وCAC",
    es: "Calculadora SaaS LTV, CAC y Retorno",
    fr: "Calculateur SaaS LTV, CAC et Récupération",
    de: "SaaS LTV, CAC & Payback-Rechner",
    pt: "Calculadora SaaS LTV, CAC e Payback",
    tr: "SaaS LTV, CAC ve Geri Ödeme",
    zh: "SaaS LTV、CAC 与回本周期计算器",
    ru: "Калькулятор SaaS LTV, CAC и окупаемости",
    hi: "SaaS LTV, CAC और पेबैक कैलकुलेटर",
    ja: "SaaS LTV・CAC・回収期間計算機",
    ko: "SaaS LTV·CAC·회수 기간 계산기",
  },
  "percentage-ratio": {
    en: "Percentage Change, Discount & Ratio Calculator",
    ar: "حاسبة النسبة المئوية والخصم والنسب",
    es: "Calculadora de Porcentajes y Proporciones",
    fr: "Calculateur de Pourcentage et Ratio",
    de: "Prozent-, Rabatt- & Verhältnisrechner",
    pt: "Calculadora de Porcentagem e Proporção",
    tr: "Yüzde Değişim, İndirim ve Oran",
    zh: "百分比变化、折扣与比例计算器",
    ru: "Калькулятор процентов, скидок и пропорций",
    hi: "प्रतिशत परिवर्तन, छूट और अनुपात",
    ja: "増減率・割引・比率計算機",
    ko: "백분율 변화·할인·비율 계산기",
  },
};

const CALC_DESCRIPTIONS: Record<string, Partial<Record<LocaleCode, string>>> = {
  "compound-interest": {
    ar: "احسب نمو الاستثمار مع الإيداعات الشهرية وتعديل القوة الشرائية للتضخم وجدول العوائد السنوي.",
    es: "Proyecta saldos de inversión con aportes mensuales, ajuste por inflación y tabla anual.",
    fr: "Projetez votre capital avec versements mensuels, ajustement d'inflation et tableau annuel.",
    de: "Berechnen Sie Vermögenswachstum mit Sparraten, Inflationsabzug und Jahresverlauf.",
    pt: "Projete investimentos com aportes mensais, ajuste pela inflação e cronograma anual.",
    tr: "Aylık katkılar, enflasyon düzeltmesi ve yıllık büyüme tablosuyla yatırımınızı planlayın.",
    zh: "按月定投测算复利增长、通胀购买力折算及年度收益明细表。",
    ru: "Прогнозируйте рост капитала с ежемесячными взносами, поправкой на инфляцию и графиком по годам.",
    hi: "मासिक योगदान, मुद्रास्फीति समायोजन और वार्षिक तालिका के साथ निवेश वृद्धि की गणना करें।",
    ja: "毎月の積立・インフレ調整・年次推移表を含めて複利資産成長を精密に試算します。",
    ko: "월별 적립, 인플레이션 구매력 조정, 연도별 수익 일정표를 포함해 복리 자산 성장을 계산합니다.",
  },
  "mortgage-amortization": {
    ar: "احسب القسط الشهري للتمويل العقاري وتوفير الفوائد عند السداد الإضافي مع جدول سنوي كامل.",
    es: "Calcula cuotas mensuales, ahorro en intereses por pagos extra y calendario de amortización.",
    fr: "Calculez vos mensualités, les intérêts économisés par remboursement anticipé et l'échéancier.",
    de: "Berechnen Sie Monatsraten, Zinsersparnis durch Sondertilgung und den jährlichen Tilgungsplan.",
    pt: "Calcule parcelas mensais, juros economizados com amortização extra e cronograma anual.",
    tr: "Aylık kredi taksitini, erken ödeme faiz tasarrufunu ve yıllık ödeme planını hesaplayın.",
    zh: "计算每月房贷月供、额外还款节省的利息以及完整年度摊销明细。",
    ru: "Рассчитайте ежемесячный платёж, экономию на досрочном погашении и годовой график.",
    hi: "मासिक ईएमआई, अतिरिक्त भुगतान से ब्याज बचत और वार्षिक ऋण तालिका की गणना करें।",
    ja: "毎月の住宅ローン返済額、繰上返済による利息削減額、年次償還スケジュールを計算します。",
    ko: "월 상환액, 중도상환에 따른 이자 절감액, 전체 연도별 상환 스케줄을 확인하세요.",
  },
  "npv-irr": {
    ar: "قيّم التدفقات النقدية للمشاريع عبر صافي القيمة الحالية (NPV) ومعدل العائد الداخلي (IRR) وفترة الاسترداد.",
    es: "Evalúa flujos de caja mediante VAN (NPV), TIR (IRR) y periodo de recuperación.",
    fr: "Évaluez vos flux de trésorerie avec la VAN (NPV), le TRI (IRR) et le délai de récupération.",
    de: "Bewerten Sie Projekt-Cashflows anhand von Kapitalwert (NPV), IRR und Amortisationsdauer.",
    pt: "Avalie fluxos de caixa com Valor Presente Líquido (VPL), TIR e payback.",
    tr: "Proje nakit akışlarını Net Bugünkü Değer (NPV), İç Verim Oranı (IRR) ve geri ödeme süresiyle analiz edin.",
    zh: "使用净现值 (NPV)、内部收益率 (IRR) 与回本期全面评估项目现金流。",
    ru: "Оцените денежные потоки проекта по NPV, внутренней норме доходности (IRR) и сроку окупаемости.",
    hi: "नेट प्रेजेंट वैल्यू (NPV), IRR और पेबैक अवधि से प्रोजेक्ट कैश फ्लो का विश्लेषण करें।",
    ja: "正味現在価値 (NPV)・内部収益率 (IRR)・回収期間を用いて投資キャッシュフローを評価します。",
    ko: "순현재가치(NPV), 내부수익률(IRR), 투자 회수 기간으로 프로젝트 현금흐름을 평가합니다.",
  },
  "retirement-fire": {
    ar: "احسب رأس المال المطلوب للتقاعد المبكر وفق قاعدة السحب الآمن وعدد السنوات المتبقية للوصول إليه.",
    es: "Calcula tu meta de independencia financiera con tasa segura de retiro y años restantes.",
    fr: "Calculez votre objectif d'indépendance financière selon le taux de retrait sûr et la durée restante.",
    de: "Berechnen Sie Ihr FIRE-Zielvermögen über die sichere Entnahmerate und Jahre bis zur Rente.",
    pt: "Calcule sua meta de independência financeira pela taxa segura de retirada.",
    tr: "Güvenli çekim oranına göre finansal özgürlük hedefinizi ve emeklilik sürenizi hesaplayın.",
    zh: "基于安全提取率 (SWR) 测算退休与 FIRE 财务自由目标金额及达成年限。",
    ru: "Рассчитайте целевой капитал для выхода на пенсию (FIRE) и срок достижения цели.",
    hi: "सुरक्षित निकासी दर (SWR) के साथ वित्तीय स्वतंत्रता लक्ष्य और शेष वर्षों की गणना करें।",
    ja: "安全な取り崩し率 (SWR) から老後・FIRE達成に必要な目標資産額と到達年数を計算します。",
    ko: "안전 인출률(SWR)을 기준으로 은퇴 및 FIRE 경제적 자유 목표 금액과 달성 기간을 계산합니다.",
  },
  "global-vat-gst": {
    ar: "أضف أو استخرج ضريبة القيمة المضافة أو المبيعات (VAT/GST) بدقة للفواتير والتسعير العالمي.",
    es: "Añade o extrae IVA, GST o impuestos sobre ventas para facturación internacional.",
    fr: "Ajoutez ou extrayez la TVA ou TPS (GST) pour la facturation et les devis internationaux.",
    de: "Berechnen oder extrahieren Sie MwSt., VAT oder GST für internationale Rechnungen.",
    pt: "Adicione ou extraia impostos (IVA/GST) para precificação e faturamento global.",
    tr: "Uluslararası faturalama için KDV veya GST vergisini ekleyin ya da net tutardan ayırın.",
    zh: "一键正向加税或逆向含税反算，适配全球 VAT/GST 增值税与开票场景。",
    ru: "Начисляйте или выделяйте НДС (VAT/GST) из суммы для международных счетов и прайсов.",
    hi: "अंतरराष्ट्रीय बिलिंग के लिए VAT, GST या बिक्री कर जोड़ें या कुल राशि से अलग करें।",
    ja: "国際請求書や価格設定向けに VAT・GST・消費税の加算および内税逆算を行います。",
    ko: "국제 청구서 및 가격 책정에 맞춰 VAT·GST·부가가치세를 추가하거나 역산하여 분리합니다.",
  },
  "progressive-income-tax": {
    ar: "احسب صافي الدخل بعد الضريبة، ومعدل الضريبة الفعلي، والدخل الشهري عبر الشرائح التصاعدية.",
    es: "Estima tu ingreso neto, tasa efectiva y salario mensual según tramos fiscales progresivos.",
    fr: "Estimez votre revenu net, taux effectif d'imposition et salaire mensuel par tranches.",
    de: "Ermitteln Sie Nettoeinkommen, effektiven Steuersatz und Monatsgehalt nach Steuerstufen.",
    pt: "Calcule salário líquido, alíquota efetiva e imposto mensal em faixas progressivas.",
    tr: "Kademeli gelir vergisi dilimlerine göre net maaşı ve efektif vergi oranını hesaplayın.",
    zh: "按多档累进税率估算年度税后净收入、每月到手薪资及实际税率。",
    ru: "Оцените чистый годовой доход, ежемесячную выплату и эффективную ставку по прогрессивной шкале.",
    hi: "प्रगतिशील कर स्लैब के आधार पर वार्षिक शुद्ध आय, मासिक वेतन और प्रभावी कर दर जानें।",
    ja: "累進課税区分ごとの年間手取り額、月収目安、実効税率をシミュレーションします。",
    ko: "누진세율 구간에 따른 연간 실수령액, 월 급여, 실효세율을 추정합니다.",
  },
  "currency-converter": {
    ar: "حوّل بين أكثر من 45 عملة عالمية بأسعار صرف مرجعية مباشرة مع احتساب عمولة التحويل البنكي.",
    es: "Convierte entre más de 45 divisas con tasas de referencia y cálculo claro de comisiones.",
    fr: "Convertissez plus de 45 devises avec taux de référence et impact réel des frais bancaires.",
    de: "Rechnen Sie über 45 Weltwährungen zu aktuellen Referenzkursen inklusive Bankgebühren um.",
    pt: "Converta mais de 45 moedas globais com taxas de referência e impacto de spread bancário.",
    tr: "45'ten fazla dünya para birimini güncel kurlar ve banka makas maliyetiyle dönüştürün.",
    zh: "支持 45+ 种全球货币实时参考汇率换算，透明测算银行点差与汇款手续费。",
    ru: "Конвертируйте более 45 мировых валют с учётом рыночного курса и банковской комиссии.",
    hi: "बैंक स्प्रेड शुल्क और लाइव संदर्भ दरों के साथ 45+ विश्व मुद्राओं को बदलें।",
    ja: "45以上の世界通貨を基準レートで換算し、銀行手数料・スプレッド差し引き後の受取額を計算します。",
    ko: "45개 이상의 세계 통화를 기준 환율로 환산하고 은행 수수료 및 스프레드 영향을 투명하게 계산합니다.",
  },
  "forex-pip-position": {
    ar: "احسب حجم اللوت المناسب لإدارة المخاطر وقيمة النقطة والهامش المطلوب حسب الرافعة المالية.",
    es: "Calcula el tamaño de lote óptimo, valor del pip y margen requerido según tu apalancamiento.",
    fr: "Calculez la taille de lot idéale, valeur du pip et marge requise selon l'effet de levier.",
    de: "Berechnen Sie risikokontrollierte Lot-Größen, Pip-Wert und erforderliche Broker-Margin.",
    pt: "Calcule o tamanho ideal de lote, valor do pip e margem exigida por alavancagem.",
    tr: "Risk yönetimine uygun lot büyüklüğünü, pip değerini ve kaldıraçlı teminatı hesaplayın.",
    zh: "根据账户风险比例自动计算外汇标准手数 (Lots)、每点价值及杠杆保证金。",
    ru: "Рассчитайте безопасный размер лота, стоимость пункта и требуемую маржу при заданном плече.",
    hi: "जोखिम प्रबंधन के लिए फॉरेक्स लॉट साइज, पिप मूल्य और लीवरेज मार्जिन की गणना करें।",
    ja: "許容リスクから最適なFXロット数・ピップ価値・必要証拠金を計算します。",
    ko: "허용 리스크 비율에 맞는 최적 FX 랏(Lot) 수, 핍 가치, 레버리지 증거금을 계산합니다.",
  },
  "scientific-functions": {
    ar: "احسب الدوال المثلثية والزائدية واللوغاريتمات والتوافيق بالدرجات أو الراديان بدقة عالية.",
    es: "Calcula funciones trigonométricas, hiperbólicas, logaritmos y combinatoria en grados o radianes.",
    fr: "Calculez fonctions trigonométriques, hyperboliques, logarithmes et combinaisons en degrés ou radians.",
    de: "Berechnen Sie trigonometrische, hyperbolische, logarithmische und kombinatorische Werte.",
    pt: "Calcule funções trigonométricas, hiperbólicas, logaritmos e combinações em graus ou radianos.",
    tr: "Derece veya radyan cinsinden trigonometrik, logaritmik ve kombinasyon değerlerini hesaplayın.",
    zh: "支持角度与弧度切换，精准计算三角函数、双曲函数、对数及排列组合 nCr。",
    ru: "Вычисляйте тригонометрические, гиперболические функции, логарифмы и сочетания nCr.",
    hi: "डिग्री या रेडियन में त्रिकोणमितीय, लघुगणक और क्रमचय-संचय मान की गणना करें।",
    ja: "度数法・弧度法対応の三角関数、双曲線関数、対数、組合せ (nCr) を精密計算します。",
    ko: "도(°)와 라디안 전환을 지원하며 삼각함수, 쌍곡선함수, 로그, 조합(nCr)을 정밀 계산합니다.",
  },
  "statistics-normal": {
    ar: "احسب المتوسط والوسيط والتباين والانحراف المعياري للعينة والمجتمع وقيمة Z-Score لأي مجموعة أرقام.",
    es: "Obtén media, mediana, desviación estándar muestral/poblacional y puntuación Z de cualquier serie.",
    fr: "Calculez moyenne, médiane, écart-type (échantillon/population) et score Z sur vos données.",
    de: "Berechnen Sie Mittelwert, Median, Standardabweichung und Z-Score für beliebige Datensätze.",
    pt: "Calcule média, mediana, desvio padrão amostral/populacional e escore Z.",
    tr: "Herhangi bir veri kümesi için ortalama, medyan, standart sapma ve Z-skorunu analiz edin.",
    zh: "对任意数据集计算算术平均数、中位数、样本与总体标准差及 Z-Score。",
    ru: "Вычисляйте среднее, медиану, стандартное отклонение и Z-оценку для любого набора чисел.",
    hi: "किसी भी डेटासेट का माध्य, माध्यिका, मानक विचलन और Z-स्कोर निकालें।",
    ja: "任意のデータ列から平均・中央値・標本/母標準偏差・Zスコアを即座に算出します。",
    ko: "임의의 데이터셋에 대해 평균, 중앙값, 표본/모표준편차, Z-점수를 즉시 계산합니다.",
  },
  "unit-converter": {
    ar: "حوّل وحدات الطول والكتلة والحرارة والسرعة بدقة بين النظام المتري العالمي والنظام الإمبراطوري.",
    es: "Convierte longitud, masa, temperatura y velocidad entre sistemas métrico e imperial.",
    fr: "Convertissez longueur, masse, température et vitesse entre systèmes métrique et impérial.",
    de: "Konvertieren Sie Länge, Masse, Temperatur und Geschwindigkeit zwischen Metrisch und Imperial.",
    pt: "Converta comprimento, massa, temperatura e velocidade entre métrico e imperial.",
    tr: "Uzunluk, kütle, sıcaklık ve hızı metrik ile emperyal birimler arasında dönüştürün.",
    zh: "在国际公制 (SI) 与英制单位间精准换算长度、质量、温度与速度。",
    ru: "Точный перевод длины, массы, температуры и скорости между метрической и имперской системами.",
    hi: "मीट्रिक और इंपीरियल प्रणालियों के बीच लंबाई, वजन, तापमान और गति बदलें।",
    ja: "長さ・質量・温度・速度を国際単位系 (SI) とヤード・ポンド法の間で相互変換します。",
    ko: "길이, 질량, 온도, 속도를 국제 미터법(SI)과 야드파운드법 사이에서 정확하게 변환합니다.",
  },
  "ev-trip-planner": {
    ar: "قدّر استهلاك الكهرباء لرحلات السيارات الكهربائية وتكلفة الشحن وعدد محطات الشحن السريع اللازمة.",
    es: "Estima demanda energética en kWh, costo de recarga y paradas rápidas para viajes en EV.",
    fr: "Estimez l'énergie en kWh, coût de recharge et arrêts rapides pour vos trajets en voiture électrique.",
    de: "Berechnen Sie Energiebedarf, Ladekosten und Schnellladestopps für Elektroauto-Routen.",
    pt: "Estime consumo em kWh, custo de recarga e paradas rápidas em viagens de carro elétrico.",
    tr: "Elektrikli araç yolculuğu için enerji tüketimini, şarj maliyetini ve durak sayısını planlayın.",
    zh: "规划电动车长途能耗 (kWh)、充电费用及沿途快充站点停靠次数。",
    ru: "Рассчитайте расход энергии электромобиля, стоимость зарядки и число остановок в пути.",
    hi: "इलेक्ट्रिक वाहन यात्रा की ऊर्जा मांग, चार्जिंग लागत और फास्ट-चार्ज स्टॉप का अनुमान लगाएँ।",
    ja: "EVドライブの消費電力量・充電コスト・急速充電の必要回数をルートに合わせて見積もります。",
    ko: "전기차 장거리 주행의 전력 소비량(kWh), 충전 비용, 급속 충전 정차 횟수를 예측합니다.",
  },
  "concrete-slab": {
    ar: "احسب حجم الخرسانة الصافي ومعامل الهدر وعدد أكياس الخلط الجاهز المطلوبة للموقع.",
    es: "Calcula volumen neto de hormigón, margen de desperdicio y sacos necesarios.",
    fr: "Calculez le volume net de béton, la marge de perte et le nombre de sacs de 25 kg.",
    de: "Berechnen Sie Nettobetonvolumen, Verschnittzuschlag und benötigte 25-kg-Säcke.",
    pt: "Calcule volume líquido de concreto, margem de perda e quantidade de sacos.",
    tr: "Net beton hacmini, fire payını ve gereken hazır beton torba sayısını hesaplayın.",
    zh: "测算现浇混凝土净方量、损耗备料方量及 25kg 预拌水泥袋数。",
    ru: "Рассчитайте чистый объём бетона, запас на потери и количество мешков по 25 кг.",
    hi: "कंक्रीट स्लैब का शुद्ध आयतन, अपव्यय भत्ता और आवश्यक सीमेंट बैग की गिनती करें।",
    ja: "コンクリートスラブの必要体積（ロス率込み）と25kg袋数を正確に算出します。",
    ko: "콘크리트 타설 면적의 순 부피, 손실 여유율, 25kg 포대 수량을 정확히 산정합니다.",
  },
  "solar-pv-sizing": {
    ar: "حدد قدرة منظومة الألواح الشمسية بالكيلوواط وعدد الألواح وتكلفة التركيب وفترة استرداد رأس المال.",
    es: "Dimensiona tu sistema solar fotovoltaico en kW, paneles necesarios y años de retorno.",
    fr: "Dimensionnez votre installation solaire en kW, nombre de panneaux et temps de retour.",
    de: "Dimensionieren Sie Ihre Solaranlage in kW, Modulanzahl und Amortisationszeit.",
    pt: "Dimensione seu sistema solar em kW, número de painéis e payback do investimento.",
    tr: "Aylık tüketime göre güneş paneli kapasitesini, panel adedini ve amortisman süresini hesaplayın.",
    zh: "依据月用电量与日照峰值小时数测算光伏装机容量、组件块数及回本周期。",
    ru: "Подберите мощность солнечной станции в кВт, количество панелей и срок окупаемости.",
    hi: "मासिक बिजली उपयोग के आधार पर सोलर सिस्टम क्षमता, पैनल संख्या और पेबैक अवधि निकालें।",
    ja: "月間消費電力量と日照時間から太陽光パネル容量 (kW)・枚数・投資回収年数を試算します。",
    ko: "월 전력 사용량과 일조 시간을 바탕으로 태양광 발전 용량(kW), 패널 수, 투자 회수 기간을 계산합니다.",
  },
  "bmr-tdee-macros": {
    ar: "احسب معدل الأيض الأساسي (Mifflin-St Jeor) والسعرات اليومية (TDEE) مع 5 معاملات نشاط وخيارات التنشيف (−500) أو التضخيم (+500) وتقسيم الماكروز.",
    es: "Calcula TMB (Mifflin-St Jeor), gasto TDEE con 5 niveles de actividad, opciones de déficit (−500) o superávit (+500) y macros.",
    fr: "Calculez MB (Mifflin-St Jeor), DEJ avec 5 niveaux d'activité, sèche (−500 kcal) ou prise de masse (+500 kcal) et macros.",
    de: "Berechnen Sie Grundumsatz (Mifflin-St Jeor), TDEE mit 5 Aktivitätsstufen, Defizit (−500) oder Aufbau (+500) und Makros.",
    pt: "Calcule TMB (Mifflin-St Jeor), TDEE com 5 níveis de atividade, déficit (−500) ou superávit (+500) e divisão de macros.",
    tr: "Mifflin-St Jeor BMR, 5 aktivite düzeyiyle TDEE, −500 definisyon veya +500 hacim hedeflerini ve makroları hesaplayın.",
    zh: "使用 Mifflin-St Jeor 计算基础代谢 BMR、5 档活动 TDEE、±250/500 增减重热量与营养素配比。",
    ru: "Рассчитайте BMR (Миффлина), TDEE с 5 уровнями активности, цели дефицита (−500) и набора (+500) и баланс БЖУ.",
    hi: "Mifflin-St Jeor BMR, 5 गतिविधि स्तरों संग TDEE, −500 कट / +500 बल्क विकल्प और मैक्रो वितरण निकालें।",
    ja: "Mifflin-St Jeor法BMR・5段階TDEE・減量(-500)/増量(+500)目標とPFCバランスを算出します。",
    ko: "Mifflin-St Jeor 기초대사량, 5단계 활동 TDEE, 감량(-500)/증량(+500) 목표와 탄단지 비율을 계산합니다.",
  },
  "roi-cagr": {
    ar: "قِس إجمالي العائد على الاستثمار (ROI) ومعدل النمو السنوي المركب (CAGR) ومضاعف رأس المال.",
    es: "Mide el retorno total (ROI), tasa anual compuesta (CAGR) y múltiplo de capital.",
    fr: "Mesurez le retour total (ROI), taux de croissance annuel composé (TCAC) et multiple de capital.",
    de: "Berechnen Sie Gesamtrendite (ROI), jährliche Wachstumsrate (CAGR) und Kapitalmultiplikator.",
    pt: "Meça o retorno total (ROI), crescimento anual composto (CAGR) e múltiplo de capital.",
    tr: "Toplam yatırım getirisini (ROI), yıllık bileşik büyümeyi (CAGR) ve sermaye çarpanını ölçün.",
    zh: "衡量投资总回报率 (ROI)、年复合增长率 (CAGR) 与资金倍数 (MOIC)。",
    ru: "Измерьте общую доходность (ROI), среднегодовой темп роста (CAGR) и мультипликатор капитала.",
    hi: "कुल निवेश प्रतिफल (ROI), चक्रवृद्धि वार्षिक वृद्धि दर (CAGR) और पूंजी गुणक मापें।",
    ja: "総投資収益率 (ROI)・年平均成長率 (CAGR)・投資倍率 (MOIC) を一括計算します。",
    ko: "총 투자수익률(ROI), 연평균 복합성장률(CAGR), 원금 배수(MOIC)를 한눈에 측정합니다.",
  },
  "forex-profit-loss": {
    ar: "احسب النقاط المكتسبة وتكلفة السبريد وصافي الربح أو الخسارة لصفقات الشراء والبيع في الفوركس.",
    es: "Calcula pips brutos, costo del spread y beneficio o pérdida neta en operaciones largas o cortas.",
    fr: "Calculez les pips bruts, le coût du spread et le gain ou perte net sur vos positions Forex.",
    de: "Berechnen Sie Brutto-Pips, Spread-Kosten und Netto-Gewinn/Verlust für Long- und Short-Trades.",
    pt: "Calcule pips brutos, custo do spread e lucro ou prejuízo líquido em compras e vendas.",
    tr: "Alış ve satış Forex işlemlerinde brüt pip farkını, makas maliyetini ve net kâr/zararı hesaplayın.",
    zh: "计算外汇多头或空头交易的点数波动、点差成本及最终净盈亏金额。",
    ru: "Рассчитайте пункты, стоимость спреда и чистую прибыль или убыток по сделке Форекс.",
    hi: "लॉन्ग और शॉर्ट फॉरेक्स ट्रेड के लिए कुल पिप्स, स्प्रेड लागत और शुद्ध लाभ/हानि निकालें।",
    ja: "FXの買い・売りポジションにおける獲得ピップス、スプレッド費用、純損益を計算します。",
    ko: "FX 매수·매도 포지션의 총 핍 변동, 스프레드 비용, 순손익을 계산합니다.",
  },
  "quadratic-solver": {
    ar: "حل المعادلة التربيعية لإيجاد الجذور الحقيقية أو المركبة والمميز ومعادلة محور التماثل والرأس.",
    es: "Resuelve ax² + bx + c = 0 para raíces reales o complejas, discriminante y vértice.",
    fr: "Résolvez ax² + bx + c = 0 pour racines réelles ou complexes, discriminant et sommet.",
    de: "Lösen Sie ax² + bx + c = 0 nach reellen/komplexen Nullstellen, Diskriminante und Scheitelpunkt.",
    pt: "Resolva ax² + bx + c = 0 para raízes reais ou complexas, discriminante e vértice.",
    tr: "ax² + bx + c = 0 denkleminin reel/karmaşık köklerini, diskriminantını ve tepe noktasını bulun.",
    zh: "求解二次方程 ax²+bx+c=0 的实根或复根、判别式 Δ、对称轴与顶点坐标。",
    ru: "Решите ax² + bx + c = 0: действительные и комплексные корни, дискриминант и вершина параболы.",
    hi: "ax² + bx + c = 0 के वास्तविक या काल्पनिक मूल, विविक्तकर और शीर्ष ज्ञात करें।",
    ja: "二次方程式 ax²+bx+c=0 の実数解・複素数解、判別式、放物線の頂点座標を求めます。",
    ko: "이차방정식 ax² + bx + c = 0의 실근·허근, 판별식, 대칭축 및 꼭짓점을 구합니다.",
  },
  "fuel-efficiency": {
    ar: "حوّل استهلاك الوقود بين لتر/100كم وMPG، واحسب تكلفة الوقود للرحلة وانبعاثات ثاني أكسيد الكربون.",
    es: "Convierte entre L/100km y MPG, calcula el gasto de combustible del viaje y emisiones de CO₂.",
    fr: "Convertissez L/100km et MPG, estimez le coût de carburant et les émissions de CO₂ du trajet.",
    de: "Rechnen Sie L/100km in MPG um und berechnen Sie Spritkosten sowie CO₂-Ausstoß.",
    pt: "Converta L/100km e MPG, estime gasto com combustível e emissões de CO₂ da viagem.",
    tr: "Yakıt tüketimini L/100km ve MPG arasında çevirin, yol yakıt tutarını ve CO₂ salımını ölçün.",
    zh: "在百公里油耗与 MPG 间换算，估算行程油费支出与碳排放量。",
    ru: "Переведите расход между л/100 км и MPG, рассчитайте стоимость поездки и выбросы CO₂.",
    hi: "ईंधन खपत को L/100km और MPG में बदलें तथा यात्रा ईंधन खर्च और CO₂ उत्सर्जन जानें।",
    ja: "燃費 (L/100km ↔ MPG) を相互変換し、ドライブ燃料費とCO₂排出量を算出します。",
    ko: "연비(L/100km ↔ MPG)를 변환하고 주행 유류비와 이산화탄소(CO₂) 배출량을 계산합니다.",
  },
  "tile-flooring": {
    ar: "احسب المساحة الكلية وعدد البلاط المطلوب مع نسبة الهدر وعدد الصناديق اللازمة للتنفيذ.",
    es: "Calcula superficie total, número de baldosas con margen de corte y cajas requeridas.",
    fr: "Calculez la surface, le nombre de carreaux avec marge de coupe et les paquets nécessaires.",
    de: "Berechnen Sie Bodenfläche, Fliesenanzahl mit Verschnitt und benötigte Verpackungseinheiten.",
    pt: "Calcule área total, quantidade de peças com perda de corte e caixas necessárias.",
    tr: "Toplam zemin alanını, kesim firesiyle gereken fayans adedini ve kutu sayısını hesaplayın.",
    zh: "根据房间长宽、砖块尺寸与损耗比例自动计算所需瓷砖总块数及包装箱数。",
    ru: "Рассчитайте площадь пола, количество плиток с запасом на подрезку и число упаковок.",
    hi: "कमरे का क्षेत्रफल, कटिंग वेस्टेज सहित टाइल्स की संख्या और आवश्यक बॉक्स गिनें।",
    ja: "部屋の面積、施工ロス率を考慮した必要タイル枚数、梱包箱数を算出します。",
    ko: "바닥 면적, 절단 로스율, 박스당 수량을 반영해 필요한 타일 매수와 박스 수를 계산합니다.",
  },
  "overtime-gross-pay": {
    ar: "احسب الأجر الأساسي وساعات العمل الإضافي وإجمالي الراتب الأسبوعي والشهري وفق معامل الإضافي.",
    es: "Calcula ingresos regulares, horas extras y salario bruto semanal o mensual.",
    fr: "Calculez salaire de base, heures supplémentaires majorées et rémunération brute.",
    de: "Berechnen Sie regulären Lohn, Überstundenzuschlag und Gesamtbrutto pro Woche/Monat.",
    pt: "Calcule salário base, horas extras com adicional e remuneração bruta semanal/mensal.",
    tr: "Normal çalışma ücretini, fazla mesai kazancını ve haftalık/aylık brüt maaşı hesaplayın.",
    zh: "按标准工时阈值与加班倍率计算正常薪资、加班费及周/月税前总收入。",
    ru: "Рассчитайте базовую оплату, сверхурочные по коэффициенту и совокупный доход.",
    hi: "मानक घंटे, ओवरटाइम गुणक और साप्ताहिक/मासिक कुल सकल वेतन की गणना करें।",
    ja: "標準労働時間と残業割増率から通常給与・残業代・週間/月間総支給額を計算します。",
    ko: "기준 근무시간과 연장근로 가산율에 따라 기본급, 연장수당, 주간/월간 세전 총급여를 계산합니다.",
  },
  "margin-breakeven": {
    ar: "احسب نقطة التعادل بالوحدات، وهامش الربح الإجمالي، ونسبة الزيادة السعرية، وصافي الربح.",
    es: "Calcula margen bruto, porcentaje de recargo, volumen de equilibrio y beneficio neto.",
    fr: "Déterminez marge brute, taux de majoration, seuil de rentabilité en unités et résultat net.",
    de: "Berechnen Sie Deckungsbeitrag, Bruttomarge, Aufschlag, Break-Even-Menge und Nettogewinn.",
    pt: "Calcule margem bruta, markup, volume de ponto de equilíbrio e lucro líquido.",
    tr: "Birim katkı payını, kâr marjını, başabaş satış adedini ve net kârı analiz edin.",
    zh: "测算单位边际贡献、毛利率与加价率、盈亏平衡销量及预计净利润。",
    ru: "Определите валовую маржу, наценку, точку безубыточности в единицах и чистую прибыль.",
    hi: "ब्रेक-ईवन बिक्री मात्रा, सकल मार्जिन बनाम मार्कअप प्रतिशत और शुद्ध लाभ निकालें।",
    ja: "限界利益・粗利率・値入率・損益分岐点販売数・純利益を明快に算出します。",
    ko: "단위 공헌이익, 매출총이익률, 마크업, 손익분기점 수량, 순이익을 분석합니다.",
  },
  "saas-unit-economics": {
    ar: "قيّم كفاءة نموذج الاشتراكات عبر حساب القيمة الدائمة للعميل (LTV) ونسبة LTV:CAC وفترة الاسترداد.",
    es: "Evalúa la economía unitaria de suscripciones: LTV, ratio LTV:CAC y meses de recuperación.",
    fr: "Analysez votre modèle SaaS : valeur vie client (LTV), ratio LTV:CAC et délai de récupération.",
    de: "Bewerten Sie Abo-Kennzahlen mit Customer Lifetime Value (LTV), LTV:CAC und Payback-Dauer.",
    pt: "Avalie economia unitária SaaS com LTV, razão LTV:CAC e prazo de retorno do CAC.",
    tr: "Abonelik ekonomisini müşteri yaşam boyu değeri (LTV), LTV:CAC oranı ve geri ödeme süresiyle ölçün.",
    zh: "结合客单价 ARPU、毛利率、月流失率与获客成本 CAC 评估 SaaS 单位经济效益。",
    ru: "Оцените юнит-экономику подписки: пожизненную ценность клиента (LTV), LTV:CAC и срок окупаемости.",
    hi: "ARPU, सकल मार्जिन, मासिक चर्न और CAC के आधार पर SaaS LTV और पेबैक की गणना करें।",
    ja: "ARPU・粗利率・月次チャーン率・CACからSaaSのLTV・LTV:CAC比率・回収期間を評価します。",
    ko: "ARPU, 매출총이익률, 월 이탈률, CAC를 활용해 SaaS LTV, LTV:CAC 비율, 회수 기간을 평가합니다.",
  },
  "percentage-ratio": {
    ar: "احسب نسبة الزيادة أو النقصان، وقيمة النسبة من رقم، والسعر بعد الخصم، والنسبة المبسطة بين عددين.",
    es: "Calcula variación porcentual, porcentaje de un número, descuento y proporción simplificada.",
    fr: "Calculez variation en pourcentage, fraction d'un nombre, remise et ratio simplifié.",
    de: "Berechnen Sie prozentuale Änderung, Anteilswert, Rabatt und gekürztes Zahlenverhältnis.",
    pt: "Calcule variação percentual, fração de um número, desconto e razão simplificada.",
    tr: "Yüzde değişimi, bir sayının yüzdesini, indirim tutarını ve sadeleştirilmiş oranı hesaplayın.",
    zh: "一键计算涨跌幅百分比、折扣后价格、某数的百分比占比以及最简整数比。",
    ru: "Рассчитайте процентное изменение, долю от числа, скидку и сокращённое соотношение.",
    hi: "प्रतिशत वृद्धि या कमी, छूट बचत और दो संख्याओं का सरल अनुपात ज्ञात करें।",
    ja: "増減率（％）、割引後金額、基準値の割合、最も簡単な整数比を一括計算します。",
    ko: "증감률(%), 할인 후 가격, 기준 값의 백분율, 가장 간단한 정수비를 한 번에 계산합니다.",
  },
};

const FIELD_LABELS_AR: Record<string, string> = {
  principal: "رأس المال الابتدائي",
  monthly: "الإيداع / الادخار الشهري",
  rate: "المعدل / السعر (%)",
  inflation: "معدل التضخم المتوقع (%)",
  years: "المدة (بالسنوات)",
  loan: "مبلغ القرض",
  apr: "معدل الفائدة السنوي (%)",
  extra: "السداد الإضافي الشهري",
  discount: "معدل الخصم / WACC (%)",
  cashflows: "التدفقات النقدية (مفصولة بفاصلة)",
  expenses: "المصاريف السنوية عند التقاعد",
  swr: "معدل السحب الآمن (%)",
  current: "الأصول المستثمرة حاليًا",
  returnPct: "العائد الحقيقي السنوي (%)",
  amount: "المبلغ",
  mode: "طريقة الحساب",
  income: "الدخل السنوي الإجمالي",
  deduction: "الإعفاء / الخصم القياسي",
  lowRate: "ضريبة الشريحة 1 (%)",
  midRate: "ضريبة الشريحة 2 (%)",
  topRate: "ضريبة الشريحة العليا (%)",
  from: "من عملة",
  to: "إلى عملة",
  spreadPct: "عمولة التحويل / السبريد (%)",
  balance: "رصيد الحساب",
  riskPct: "نسبة المخاطرة بالصفقة (%)",
  stopLoss: "وقف الخسارة (نقاط/بيب)",
  leverage: "الرافعة المالية (مثل 30 لـ 1:30)",
  x: "القيمة الأساسية (x)",
  r: "المعامل الثاني (r)",
  angleUnit: "وحدة الزاوية",
  dataset: "البيانات الرقمية (مفصولة بفاصلة)",
  probe: "القيمة لحساب Z-Score",
  value: "القيمة المدخلة",
  dimension: "نوع القياس",
  distance: "المسافة (كم)",
  consumption: "الاستهلاك (kWh / 100 كم)",
  battery: "سعة البطارية المتاحة (kWh)",
  length: "الطول (م)",
  width: "العرض (م)",
  depthCm: "السُمك (سم)",
  waste: "نسبة الهدر (%)",
  monthlyKwh: "الاستهلاك الشهري (kWh)",
  sunHours: "ساعات الذروة الشمسية / يوم",
  tariff: "تعرفة الكهرباء (/kWh)",
  costPerKw: "تكلفة التركيب (/kW)",
  weight: "الوزن (كجم)",
  height: "الطول (سم)",
  age: "العمر (سنوات)",
  sex: "الجنس",
  activity: "مستوى النشاط",
  initial: "الاستثمار المبدئي",
  final: "القيمة النهائية",
  direction: "اتجاه الصفقة",
  entry: "سعر الدخول",
  exit: "سعر الخروج",
  lots: "حجم العقد (لوت)",
  spreadPips: "السبريد (نقاط)",
  a: "المعامل a (x²)",
  b: "المعامل b (x)",
  c: "الحد الثابت c",
  distanceKm: "مسافة الرحلة (كم)",
  lPer100: "الاستهلاك (لتر / 100 كم)",
  fuelPrice: "سعر اللتر",
  roomLength: "طول الغرفة (م)",
  roomWidth: "عرض الغرفة (م)",
  tileCm: "مقاس البلاطة المربعة (سم)",
  tilesPerBox: "عدد البلاط بالصندوق",
  totalHours: "إجمالي ساعات الأسبوع",
  stdHours: "ساعات العمل القياسية",
  hourlyRate: "الأجر بالساعة",
  multiplier: "معامل الإضافي",
  fixedCosts: "التكاليف الثابتة",
  unitCost: "التكلفة المتغيرة للوحدة",
  unitPrice: "سعر بيع الوحدة",
  unitsSold: "عدد الوحدات المتوقع بيعها",
  arpu: "متوسط العائد الشهري للعميل (ARPU)",
  grossMargin: "هامش الربح الإجمالي (%)",
  churnPct: "معدل الإلغاء الشهري (%)",
  cac: "تكلفة استحواذ العميل (CAC)",
  baseVal: "القيمة الأساسية (A)",
  newVal: "قيمة المقارنة (B)",
  pctRate: "نسبة الخصم / الحصة (%)",
};

const METRIC_LABELS_AR: Record<string, string> = {
  "Nominal Balance": "الرصيد الاسمي",
  "Inflation-Adjusted Value": "القيمة الحقيقية بعد التضخم",
  "Total Contributed": "إجمالي المبالغ المودعة",
  "Compound Interest": "الأرباح المركبة",
  "Base Monthly Payment": "القسط الشهري الأساسي",
  "Payoff Time": "مدة السداد الفعلية",
  "Total Interest": "إجمالي الفوائد",
  "Interest Saved": "الفوائد التي تم توفيرها",
  "Net Present Value (NPV)": "صافي القيمة الحالية (NPV)",
  "Internal Rate of Return (IRR)": "معدل العائد الداخلي (IRR)",
  "Undiscounted Payback": "فترة الاسترداد البسيطة",
  "Net Cash Surplus": "صافي الفائض النقدي",
  "FIRE Target Corpus": "رأس المال المستهدف لـ FIRE",
  "Years to FIRE": "السنوات للوصول إلى التقاعد المبكر",
  "Current Progress": "نسبة الإنجاز الحالية",
  "Monthly Safe Income": "الدخل الشهري الآمن",
  "Gross Total": "الإجمالي شامل الضريبة",
  "Net Price (Excl. Tax)": "السعر الصافي (قبل الضريبة)",
  "Tax Amount": "قيمة الضريبة",
  "Annual Net Income": "صافي الدخل السنوي",
  "Monthly Take-Home": "صافي الدخل الشهري",
  "Estimated Tax": "الضريبة المقدرة",
  "Effective Tax Rate": "معدل الضريبة الفعلي",
  "Mid-Market Rate": "سعر الصرف المرجعي",
  "Recommended Lot Size": "حجم اللوت الموصى به",
  "Contract Units": "وحدات العقد",
  "Max Risk Amount": "أقصى مبلغ للمخاطرة",
  "Margin Required (1:N)": "الهامش المطلوب",
  "Mean (Average)": "المتوسط الحسابي",
  "Median": "الوسيط",
  "Std Dev (Sample / Pop)": "الانحراف المعياري (عينة / مجتمع)",
  "Min / Max / Count": "الأدنى / الأعلى / العدد",
  "Z-Score of Probe": "قيمة Z-Score",
  "Total Energy Needed": "إجمالي الطاقة المطلوبة",
  "Estimated Charging Cost": "تكلفة الشحن المقدرة",
  "Full-Charge Range": "مدى الشحنة الكاملة",
  "Recommended Fast Stops": "محطات الشحن السريع المقترحة",
  "Order Volume (with Waste)": "الحجم المطلوب للطلب (مع الهدر)",
  "Net Slab Volume": "الحجم الصافي للخرسانة",
  "Estimated 25 kg Bags": "عدد الأكياس المقدّر (25 كجم)",
  "Recommended Solar Size": "قدرة المنظومة الشمسية المقترحة",
  "450W Panels Needed": "عدد الألواح (450 واط)",
  "Estimated System Cost": "التكلفة التقديرية للمنظومة",
  "Simple Payback Period": "فترة استرداد التكلفة",
  "Maintenance Calories (TDEE)": "سعرات الثبات اليومية (TDEE)",
  "Resting BMR": "معدل الأيض الأساسي (BMR)",
  "Fat-Loss Target (-500 kcal)": "سعرات خسارة الوزن (-500)",
  "Macros (P / C / F)": "المغذيات (بروتين / كربوهيدرات / دهون)",
  "Annualized CAGR": "معدل النمو السنوي المركب (CAGR)",
  "Total ROI": "إجمالي العائد (ROI)",
  "Net Gain / Loss": "صافي الربح / الخسارة",
  "Capital Multiple (MOIC)": "مضاعف رأس المال",
  "Net Profit / Loss": "صافي الربح / الخسارة",
  "Gross Pip Movement": "حركة النقاط الإجمالية",
  "Spread Cost": "تكلفة السبريد",
  "Value per Pip": "قيمة النقطة الواحدة",
  "Roots (x₁, x₂)": "الجذور (x₁, x₂)",
  "Discriminant (Δ)": "المميز (Δ)",
  "Vertex (h, k)": "رأس القطع (h, k)",
  "Axis of Symmetry": "محور التماثل",
  "Estimated Fuel Cost": "تكلفة الوقود المقدرة",
  "Fuel Required": "الوقود المطلوب",
  "US MPG Equivalent": "المكافئ بوحدة MPG",
  "Est. CO₂ Emissions": "انبعاثات CO₂ المقدرة",
  "Boxes to Order": "عدد الصناديق للطلب",
  "Total Tiles (incl. Waste)": "إجمالي البلاط (شامل الهدر)",
  "Net Room Area": "المساحة الصافية للغرفة",
  "Area with Waste": "المساحة مع نسبة الهدر",
  "Weekly Gross Pay": "الأجر الأسبوعي الإجمالي",
  "Monthly Equivalent (×4.33)": "المكافئ الشهري",
  "Regular Pay": "الأجر الأساسي",
  "Overtime Pay": "أجر الساعات الإضافية",
  "Break-Even Volume": "حجم نقطة التعادل",
  "Gross Margin / Markup": "هامش الربح / الزيادة",
  "Total Revenue": "إجمالي الإيرادات",
  "Customer Lifetime Value (LTV)": "القيمة الدائمة للعميل (LTV)",
  "LTV : CAC Ratio": "نسبة LTV إلى CAC",
  "CAC Payback Period": "فترة استرداد تكلفة الاستحواذ",
  "Avg. Customer Lifespan": "متوسط عمر العميل",
  "Percentage Change (A → B)": "نسبة التغير (A ← B)",
  "Simplified Ratio (A : B)": "النسبة المبسطة (A : B)",
};

const FIELD_LABELS_EXTRA: Partial<Record<LocaleCode, Record<string, string>>> = {
  es: {
    principal: "Capital inicial",
    monthly: "Aporte mensual",
    rate: "Tasa / Tarifa (%)",
    inflation: "Inflación esperada (%)",
    years: "Plazo (años)",
    loan: "Monto del préstamo",
    apr: "Interés anual (%)",
    extra: "Pago extra mensual",
    discount: "Tasa de descuento (%)",
    cashflows: "Flujos de caja (separados por coma)",
    expenses: "Gastos anuales de retiro",
    swr: "Tasa segura de retiro (%)",
    current: "Capital invertido actual",
    returnPct: "Retorno real anual (%)",
    amount: "Monto",
    mode: "Modo de cálculo",
    income: "Ingreso bruto anual",
    deduction: "Deducción estándar",
    from: "De divisa",
    to: "A divisa",
    spreadPct: "Comisión / Spread (%)",
    fixedCosts: "Costos fijos",
    unitCost: "Costo variable por unidad",
    unitPrice: "Precio de venta por unidad",
    unitsSold: "Unidades proyectadas",
  },
  fr: {
    principal: "Capital initial",
    monthly: "Versement mensuel",
    rate: "Taux / Tarif (%)",
    inflation: "Inflation attendue (%)",
    years: "Durée (années)",
    loan: "Montant du prêt",
    apr: "Taux annuel (%)",
    extra: "Remboursement mensuel extra",
    discount: "Taux d'actualisation (%)",
    cashflows: "Flux de trésorerie (séparés par virgule)",
    expenses: "Dépenses annuelles retraite",
    swr: "Taux de retrait sûr (%)",
    current: "Actifs investis actuels",
    returnPct: "Rendement réel annuel (%)",
    amount: "Montant",
    mode: "Mode de calcul",
    income: "Revenu brut annuel",
    deduction: "Déduction forfaitaire",
    from: "Devise source",
    to: "Devise cible",
    spreadPct: "Frais / Spread (%)",
    fixedCosts: "Coûts fixes",
    unitCost: "Coût variable unitaire",
    unitPrice: "Prix de vente unitaire",
    unitsSold: "Unités prévues",
  },
  de: {
    principal: "Anfangskapital",
    monthly: "Monatliche Sparrate",
    rate: "Zinssatz / Satz (%)",
    inflation: "Erwartete Inflation (%)",
    years: "Laufzeit (Jahre)",
    loan: "Darlehensbetrag",
    apr: "Jahreszins (%)",
    extra: "Monatliche Sondertilgung",
    discount: "Abzinsungssatz (%)",
    cashflows: "Cashflows (kommagetrennt)",
    expenses: "Jährliche Ausgaben im Ruhestand",
    swr: "Sichere Entnahmerate (%)",
    current: "Aktuell investiertes Kapital",
    returnPct: "Reale Jahresrendite (%)",
    amount: "Betrag",
    mode: "Berechnungsart",
    income: "Bruttojahreseinkommen",
    deduction: "Grundfreibetrag",
    from: "Ausgangswährung",
    to: "Zielwährung",
    spreadPct: "Bankgebühr / Spread (%)",
    fixedCosts: "Fixkosten",
    unitCost: "Variable Stückkosten",
    unitPrice: "Verkaufspreis pro Stück",
    unitsSold: "Erwartete Stückzahl",
  },
  pt: {
    principal: "Capital inicial",
    monthly: "Aporte mensal",
    rate: "Taxa (%)",
    inflation: "Inflação esperada (%)",
    years: "Prazo (anos)",
    loan: "Valor do financiamento",
    apr: "Juros anuais (%)",
    extra: "Amortização extra mensal",
    amount: "Valor",
    from: "Da moeda",
    to: "Para moeda",
    spreadPct: "Taxa / Spread (%)",
    fixedCosts: "Custos fixos",
    unitCost: "Custo variável unitário",
    unitPrice: "Preço de venda unitário",
    unitsSold: "Unidades projetadas",
  },
  tr: {
    principal: "Başlangıç Sermayesi",
    monthly: "Aylık Katkı",
    rate: "Oran (%)",
    inflation: "Beklenen Enflasyon (%)",
    years: "Süre (Yıl)",
    loan: "Kredi Tutarı",
    apr: "Yıllık Faiz (%)",
    extra: "Aylık Ek Ödeme",
    amount: "Tutar",
    from: "Kaynak Para Birimi",
    to: "Hedef Para Birimi",
    spreadPct: "Banka Makası / Ücret (%)",
    fixedCosts: "Sabit Giderler",
    unitCost: "Birim Değişken Maliyet",
    unitPrice: "Birim Satış Fiyatı",
    unitsSold: "Hedeflenen Satış Adedi",
  },
  zh: {
    principal: "初始本金",
    monthly: "每月投入",
    rate: "年化收益率 / 税率 (%)",
    inflation: "预期通胀率 (%)",
    years: "期限（年）",
    loan: "贷款总额",
    apr: "年利率 (%)",
    extra: "每月提前还款",
    amount: "金额",
    from: "源货币",
    to: "目标货币",
    spreadPct: "银行点差 / 手续费 (%)",
    fixedCosts: "固定成本",
    unitCost: "单位变动成本",
    unitPrice: "单位售价",
    unitsSold: "预计销量",
  },
  ru: {
    principal: "Начальный капитал",
    monthly: "Ежемесячный взнос",
    rate: "Ставка (%)",
    inflation: "Ожидаемая инфляция (%)",
    years: "Срок (лет)",
    loan: "Сумма кредита",
    apr: "Годовая ставка (%)",
    extra: "Досрочный платёж в месяц",
    amount: "Сумма",
    from: "Исходная валюта",
    to: "Целевая валюта",
    spreadPct: "Спред / Комиссия (%)",
    fixedCosts: "Постоянные издержки",
    unitCost: "Переменные затраты на ед.",
    unitPrice: "Цена продажи за ед.",
    unitsSold: "Планируемый объём продаж",
  },
  hi: {
    principal: "प्रारंभिक मूलधन",
    monthly: "मासिक योगदान",
    rate: "वार्षिक दर (%)",
    inflation: "अपेक्षित मुद्रास्फीति (%)",
    years: "अवधि (वर्ष)",
    loan: "ऋण राशि",
    apr: "वार्षिक ब्याज (%)",
    extra: "अतिरिक्त मासिक भुगतान",
    amount: "राशि",
    from: "मूल मुद्रा",
    to: "लक्ष्य मुद्रा",
    spreadPct: "बैंक स्प्रेड / शुल्क (%)",
    fixedCosts: "निश्चित लागत",
    unitCost: "प्रति इकाई परिवर्तनीय लागत",
    unitPrice: "प्रति इकाई विक्रय मूल्य",
    unitsSold: "अनुमानित बिक्री इकाइयाँ",
  },
  ja: {
    principal: "初期投資額",
    monthly: "毎月の積立額",
    rate: "年率 / 税率 (%)",
    inflation: "予想インフレ率 (%)",
    years: "期間（年）",
    loan: "借入金額",
    apr: "年利 (%)",
    extra: "毎月の繰上返済額",
    amount: "金額",
    from: "元の通貨",
    to: "変換先の通貨",
    spreadPct: "為替スプレッド・手数料 (%)",
    fixedCosts: "固定費",
    unitCost: "単位あたり変動費",
    unitPrice: "販売単価",
    unitsSold: "予定販売数量",
  },
  ko: {
    principal: "초기 투자금",
    monthly: "월 적립액",
    rate: "금리 / 비율 (%)",
    inflation: "예상 물가상승률 (%)",
    years: "기간 (년)",
    loan: "대출 금액",
    apr: "연 금리 (%)",
    extra: "월 중도상환액",
    discount: "할인율 (%)",
    cashflows: "현금흐름 (쉼표로 구분)",
    expenses: "연간 은퇴 생활비",
    swr: "안전 인출률 (%)",
    current: "현재 투자 자산",
    returnPct: "연 실질 수익률 (%)",
    amount: "금액",
    mode: "계산 모드",
    income: "연 세전 소득",
    deduction: "표준 공제액",
    from: "기준 통화",
    to: "대상 통화",
    spreadPct: "환전 수수료 / 스프레드 (%)",
    fixedCosts: "고정비",
    unitCost: "단위당 변동비",
    unitPrice: "단위 판매가",
    unitsSold: "예상 판매 수량",
  },
};

const OPTION_LABELS_AR: Record<string, string> = {
  "Add Tax (Net → Gross)": "إضافة الضريبة (الصافي ← الإجمالي)",
  "Extract Tax (Gross → Net)": "استخراج الضريبة (الإجمالي ← الصافي)",
  "Buy (Long)": "شراء (Long)",
  "Sell (Short)": "بيع (Short)",
  "Degrees (°)": "درجات (°)",
  "Radians (rad)": "راديان (rad)",
  Male: "ذكر",
  Female: "أنثى",
  "Sedentary (1.2×)": "خامل (1.2×)",
  "Light (1.375×)": "نشاط خفيف (1.375×)",
  "Moderate (1.55×)": "نشاط متوسط (1.55×)",
  "Active (1.725×)": "نشاط عالٍ (1.725×)",
  "Length (km ↔ miles / m ↔ ft)": "الطول (كم ↔ ميل / م ↔ قدم)",
  "Mass (kg ↔ lbs)": "الكتلة (كجم ↔ رطل)",
  "Temperature (°C ↔ °F ↔ K)": "الحرارة (°C ↔ °F ↔ K)",
  "Speed (km/h ↔ mph)": "السرعة (كم/س ↔ ميل/س)",
};

const SCHEDULE_HEADERS_AR: Record<string, string> = {
  Year: "السنة",
  Contributed: "المودَع",
  Interest: "الفائدة",
  Balance: "الرصيد",
  "Real Value": "القيمة الحقيقية",
  "Principal Paid": "الأصل المسدّد",
  "Interest Paid": "الفائدة المسدّدة",
  "Remaining Balance": "الرصيد المتبقي",
  Period: "الفترة",
  "Cash Flow": "التدفق النقدي",
  "Present Value": "القيمة الحالية",
  "Cumulative Cash": "التدفق التراكمي",
};

const BREAKDOWN_LABELS_AR: Record<string, string> = {
  "Initial Principal": "رأس المال الأولي",
  Contributions: "الإيداعات الدورية",
  "Interest Earned": "الفوائد المكتسبة",
  "Loan Principal": "أصل القرض",
  "Interest Paid": "الفوائد المدفوعة",
  "Initial Outlay": "الاستثمار الأولي",
  "Total Inflows": "إجمالي التدفقات الداخلة",
  "Funded Today": "المغطى حاليًا",
  "Remaining Gap": "الفجوة المتبقية",
  "Net Value": "القيمة الصافية",
  "VAT / GST": "الضريبة",
  "Net Take-Home": "صافي الدخل",
  "Total Tax": "إجمالي الضريبة",
  "Protein (30%)": "بروتين (30%)",
  "Carbs (40%)": "كربوهيدرات (40%)",
  "Fats (30%)": "دهون (30%)",
  "Cost Basis": "رأس المال الأصلي",
  "Net Gain": "صافي الربح",
  "Regular Earnings": "الأجر الأساسي",
  "Overtime Earnings": "الأجر الإضافي",
  "Variable Costs": "التكاليف المتغيرة",
  "Fixed Costs": "التكاليف الثابتة",
  "Net Profit": "صافي الربح",
  "Acquisition Cost (CAC)": "تكلفة الاستحواذ (CAC)",
  "Net Lifetime Profit": "صافي الربح الدائم",
};

const THEME_LABELS: Record<LocaleCode, { light: string; dark: string }> = {
  en: { light: "Light Mode", dark: "Dark Mode" },
  ar: { light: "الوضع الفاتح", dark: "الوضع الداكن" },
  es: { light: "Modo claro", dark: "Modo oscuro" },
  fr: { light: "Mode clair", dark: "Mode sombre" },
  de: { light: "Heller Modus", dark: "Dunkelmodus" },
  pt: { light: "Modo claro", dark: "Modo escuro" },
  tr: { light: "Açık Tema", dark: "Koyu Tema" },
  zh: { light: "浅色模式", dark: "深色模式" },
  ru: { light: "Светлая тема", dark: "Тёмная тема" },
  hi: { light: "लाइट मोड", dark: "डार्क मोड" },
  ja: { light: "ライトモード", dark: "ダークモード" },
  ko: { light: "라이트 모드", dark: "다크 모드" },
  it: { light: "Modalità chiara", dark: "Modalità scura" },
  bn: { light: "হালকা মোড", dark: "গাঢ় মোড" },
  id: { light: "Mode terang", dark: "Mode gelap" },
  ur: { light: "لائٹ موڈ", dark: "ڈارک موڈ" },
};

export function getLocalizedCalcName(
  slug: string,
  locale: LocaleCode,
  fallback: string,
  nameAr?: string
): string {
  if (slug === "creator-earnings-calculator") return getExpansionPhase1Bundle(locale).creatorEarnings.navName;
  if (slug === "ai-token-cost") return getExpansionPhase1Bundle(locale).aiTokenCost.navName;
  if (slug === "api-rate-limit-capacity") return getExpansionPhase1Bundle(locale).apiRateLimit.navName;
  if (slug === "freelance-rate") return getExpansionPhase2Bundle(locale).freelanceRate.navName;
  if (slug === "payment-processing-fee") return getExpansionPhase2Bundle(locale).paymentFees.navName;
  if (slug === "invoice-late-fee-calculator") return getExpansionPhase2Bundle(locale).invoiceLateFee.navName;
  if (slug === "chargeback-dispute-ratio") return getExpansionPhase2Bundle(locale).chargebackRatio.navName;
  if (slug === "rent-vs-buy") return getExpansionPhase3Bundle(locale).rentVsBuy.navName;
  if (slug === "debt-to-income") return getExpansionPhase3Bundle(locale).dti.navName;
  if (slug === "net-worth-calculator") return getExpansionPhase3Bundle(locale).netWorth.navName;
  if (slug === "student-loan-payoff") return getExpansionPhase3Bundle(locale).studentLoanPayoff.navName;
  if (slug === "credit-card-payoff") return getExpansionPhase4Bundle(locale).cardPayoff.navName;
  if (slug === "car-ownership-cost") return getExpansionPhase4Bundle(locale).carOwnership.navName;
  if (slug === "loan-comparison-calculator") return getExpansionPhase4Bundle(locale).loanComparison.navName;
  if (slug === "road-trip-cost-split") return getExpansionPhase4Bundle(locale).roadTripCostSplit.navName;
  if (slug === "caffeine-intake-half-life-calculator") return getExpansionPhase6Bundle(locale).caffeineIntake.navName;
  if (slug === "steps-to-calories-distance-calculator") return getExpansionPhase6Bundle(locale).stepsCalories.navName;
  if (slug === "file-download-upload-time-calculator") return getExpansionPhase7Bundle(locale).fileTransfer.navName;
  if (slug === "3d-printing-filament-electricity-cost-calculator") return getExpansionPhase7Bundle(locale).print3d.navName;
  if (slug === "btu-room-air-conditioner-sizing-calculator") return getExpansionPhase8Bundle(locale).btuAc.navName;
  if (slug === "battery-bank-capacity-backup-runtime-calculator") return getExpansionPhase8Bundle(locale).batteryBank.navName;
  if (slug === "roommate-rent-utility-split-calculator") return getExpansionPhase9Bundle(locale).roommateSplit.navName;
  if (slug === "pet-ownership-monthly-lifetime-cost-calculator") return getExpansionPhase9Bundle(locale).petCost.navName;
  if (slug === "group-trip-expense-debt-settler-calculator") return getExpansionPhase10Bundle(locale).tripSettler.navName;
  if (slug === "personal-carbon-footprint-offset-calculator") return getExpansionPhase10Bundle(locale).carbonFootprint.navName;
  if (locale === "it" && IT_CALCS_ALL[slug]?.[0]) return IT_CALCS_ALL[slug][0];
  if (locale === "bn" && BN_CALCS_ALL[slug]?.[0]) return BN_CALCS_ALL[slug][0];
  if (locale === "id" && ID_CALCS_ALL[slug]?.[0]) return ID_CALCS_ALL[slug][0];
  if (locale === "ur" && UR_CALCS_ALL[slug]?.[0]) return UR_CALCS_ALL[slug][0];
  if (CALC_NAMES[slug]?.[locale]) return CALC_NAMES[slug][locale];
  if (TECH_CALC_NAMES[slug]?.[locale]) return TECH_CALC_NAMES[slug][locale];
  if (EDU_CALC_NAMES[slug]?.[locale]) return EDU_CALC_NAMES[slug][locale];
  if (DT_CALC_NAMES[slug]?.[locale]) return DT_CALC_NAMES[slug][locale];
  if (locale === "ar" && nameAr) return nameAr;
  if (locale !== "en" && locale !== "ar") {
    const pair =
      CALC_EXTRA_A[slug]?.[locale] ||
      CALC_EXTRA_B[slug]?.[locale] ||
      ECOM_CALC_EXTRA[slug]?.[locale] ||
      TRENDING_CALC_EXTRA[slug]?.[locale] ||
      WORLD_TOP_CALC_EXTRA[slug]?.[locale] ||
      CONSTRUCTION_EXTRA_CALC[slug]?.[locale] ||
      HEALTH_EXTRA_CALC[slug]?.[locale] ||
      HEALTH_STAGE1_CALC[slug]?.[locale] ||
      HEALTH_STAGE2_CALC[slug]?.[locale] ||
      HEALTH_STAGE3_CALC[slug]?.[locale] ||
      HEALTH_STAGE4_CALC[slug]?.[locale] ||
      HEALTH_STAGE5_CALC[slug]?.[locale] ||
      HEALTH_STAGE6_CALC[slug]?.[locale] ||
      HEALTH_STAGE7_CALC[slug]?.[locale] ||
      HEALTH_STAGE8_CALC[slug]?.[locale] ||
      HEALTH_STAGE9_CALC[slug]?.[locale] ||
      HEALTH_STAGE10_CALC[slug]?.[locale] ||
      HEALTH_STAGE11_CALC[slug]?.[locale] ||
      HEALTH_STAGE12_CALC[slug]?.[locale] ||
      HEALTH_STAGE13_CALC[slug]?.[locale] ||
      TECH_EXTRA_CALC[slug]?.[locale] ||
      CURRENCY_EXTRA_CALC[slug]?.[locale] ||
      PHASE5_EXTRA_CALC[slug]?.[locale] ||
      TRAVEL_TECH_EXTRA_CALC[slug]?.[locale] ||
      FINAL_EXTRA_CALC[slug]?.[locale] ||
      PHASE2_EXTRA_CALC[slug]?.[locale] ||
      GLOBAL_DEMAND_EXTRA_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH2_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH3_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH4_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH5_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH6_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH7_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH8_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH9_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH10_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH11_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH12_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH13_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH14_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH15_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH16_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH17_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH18_CALC[slug]?.[locale];
    if (pair?.[0]) return pair[0];
  }
  return fallback;
}

export function getLocalizedCalcDescription(
  slug: string,
  locale: LocaleCode,
  fallback: string,
  descriptionAr?: string
): string {
  if (slug === "creator-earnings-calculator") return getExpansionPhase1Bundle(locale).creatorEarnings.shortDesc;
  if (slug === "ai-token-cost") return getExpansionPhase1Bundle(locale).aiTokenCost.shortDesc;
  if (slug === "api-rate-limit-capacity") return getExpansionPhase1Bundle(locale).apiRateLimit.shortDesc;
  if (slug === "freelance-rate") return getExpansionPhase2Bundle(locale).freelanceRate.shortDesc;
  if (slug === "payment-processing-fee") return getExpansionPhase2Bundle(locale).paymentFees.shortDesc;
  if (slug === "invoice-late-fee-calculator") return getExpansionPhase2Bundle(locale).invoiceLateFee.shortDesc;
  if (slug === "chargeback-dispute-ratio") return getExpansionPhase2Bundle(locale).chargebackRatio.shortDesc;
  if (slug === "rent-vs-buy") return getExpansionPhase3Bundle(locale).rentVsBuy.shortDesc;
  if (slug === "debt-to-income") return getExpansionPhase3Bundle(locale).dti.shortDesc;
  if (slug === "net-worth-calculator") return getExpansionPhase3Bundle(locale).netWorth.shortDesc;
  if (slug === "student-loan-payoff") return getExpansionPhase3Bundle(locale).studentLoanPayoff.shortDesc;
  if (slug === "credit-card-payoff") return getExpansionPhase4Bundle(locale).cardPayoff.shortDesc;
  if (slug === "car-ownership-cost") return getExpansionPhase4Bundle(locale).carOwnership.shortDesc;
  if (slug === "loan-comparison-calculator") return getExpansionPhase4Bundle(locale).loanComparison.shortDesc;
  if (slug === "road-trip-cost-split") return getExpansionPhase4Bundle(locale).roadTripCostSplit.shortDesc;
  if (slug === "caffeine-intake-half-life-calculator") return getExpansionPhase6Bundle(locale).caffeineIntake.shortDesc;
  if (slug === "steps-to-calories-distance-calculator") return getExpansionPhase6Bundle(locale).stepsCalories.shortDesc;
  if (slug === "file-download-upload-time-calculator") return getExpansionPhase7Bundle(locale).fileTransfer.shortDesc;
  if (slug === "3d-printing-filament-electricity-cost-calculator") return getExpansionPhase7Bundle(locale).print3d.shortDesc;
  if (slug === "btu-room-air-conditioner-sizing-calculator") return getExpansionPhase8Bundle(locale).btuAc.shortDesc;
  if (slug === "battery-bank-capacity-backup-runtime-calculator") return getExpansionPhase8Bundle(locale).batteryBank.shortDesc;
  if (slug === "roommate-rent-utility-split-calculator") return getExpansionPhase9Bundle(locale).roommateSplit.shortDesc;
  if (slug === "pet-ownership-monthly-lifetime-cost-calculator") return getExpansionPhase9Bundle(locale).petCost.shortDesc;
  if (slug === "group-trip-expense-debt-settler-calculator") return getExpansionPhase10Bundle(locale).tripSettler.shortDesc;
  if (slug === "personal-carbon-footprint-offset-calculator") return getExpansionPhase10Bundle(locale).carbonFootprint.shortDesc;
  if (locale === "it" && IT_CALCS_ALL[slug]?.[1]) return IT_CALCS_ALL[slug][1];
  if (locale === "bn" && BN_CALCS_ALL[slug]?.[1]) return BN_CALCS_ALL[slug][1];
  if (locale === "id" && ID_CALCS_ALL[slug]?.[1]) return ID_CALCS_ALL[slug][1];
  if (locale === "ur" && UR_CALCS_ALL[slug]?.[1]) return UR_CALCS_ALL[slug][1];
  if (CALC_DESCRIPTIONS[slug]?.[locale]) return CALC_DESCRIPTIONS[slug][locale];
  if (TECH_CALC_DESCRIPTIONS[slug]?.[locale]) return TECH_CALC_DESCRIPTIONS[slug][locale];
  if (EDU_CALC_DESCRIPTIONS[slug]?.[locale]) return EDU_CALC_DESCRIPTIONS[slug][locale];
  if (DT_CALC_DESCRIPTIONS[slug]?.[locale]) return DT_CALC_DESCRIPTIONS[slug][locale];
  if (locale === "ar" && descriptionAr) return descriptionAr;
  if (locale !== "en" && locale !== "ar") {
    const pair =
      CALC_EXTRA_A[slug]?.[locale] ||
      CALC_EXTRA_B[slug]?.[locale] ||
      ECOM_CALC_EXTRA[slug]?.[locale] ||
      TRENDING_CALC_EXTRA[slug]?.[locale] ||
      WORLD_TOP_CALC_EXTRA[slug]?.[locale] ||
      CONSTRUCTION_EXTRA_CALC[slug]?.[locale] ||
      HEALTH_EXTRA_CALC[slug]?.[locale] ||
      HEALTH_STAGE1_CALC[slug]?.[locale] ||
      HEALTH_STAGE2_CALC[slug]?.[locale] ||
      HEALTH_STAGE3_CALC[slug]?.[locale] ||
      HEALTH_STAGE4_CALC[slug]?.[locale] ||
      HEALTH_STAGE5_CALC[slug]?.[locale] ||
      HEALTH_STAGE6_CALC[slug]?.[locale] ||
      HEALTH_STAGE7_CALC[slug]?.[locale] ||
      HEALTH_STAGE8_CALC[slug]?.[locale] ||
      HEALTH_STAGE9_CALC[slug]?.[locale] ||
      HEALTH_STAGE10_CALC[slug]?.[locale] ||
      HEALTH_STAGE11_CALC[slug]?.[locale] ||
      HEALTH_STAGE12_CALC[slug]?.[locale] ||
      HEALTH_STAGE13_CALC[slug]?.[locale] ||
      TECH_EXTRA_CALC[slug]?.[locale] ||
      CURRENCY_EXTRA_CALC[slug]?.[locale] ||
      PHASE5_EXTRA_CALC[slug]?.[locale] ||
      TRAVEL_TECH_EXTRA_CALC[slug]?.[locale] ||
      FINAL_EXTRA_CALC[slug]?.[locale] ||
      PHASE2_EXTRA_CALC[slug]?.[locale] ||
      GLOBAL_DEMAND_EXTRA_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH2_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH3_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH4_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH5_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH6_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH7_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH8_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH9_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH10_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH11_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH12_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH13_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH14_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH15_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH16_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH17_CALC[slug]?.[locale] ||
      TOP_DEMAND_BATCH18_CALC[slug]?.[locale];
    if (pair?.[1]) return pair[1];
  }
  return fallback;
}

export function getLocalizedFieldLabel(
  fieldKey: string,
  locale: LocaleCode,
  fallback: string,
  labelAr?: string
): string {
  if (locale === "it") {
    return translateCalcLabelToItalian(fallback);
  }
  if (locale === "bn") {
    return translateCalcLabelToBengali(fallback);
  }
  if (locale === "id") {
    return translateCalcLabelToIndonesian(fallback);
  }
  if (locale === "ur") {
    return translateCalcLabelToUrdu(fallback);
  }
  if (locale === "ru") {
    return translateCalcLabelToRussian(fallback);
  }
  if (locale === "ar") {
    return labelAr || FIELD_LABELS_AR[fieldKey] || fallback;
  }
  return (
    FIELD_LABELS_EXTRA[locale]?.[fieldKey] ||
    TECH_FIELD_LABELS_EXTRA[locale]?.[fieldKey] ||
    EDU_FIELD_LABELS_EXTRA[locale]?.[fieldKey] ||
    DT_FIELD_LABELS_EXTRA[locale]?.[fieldKey] ||
    (locale !== "en" ? ECOM_FIELD_LABELS_EXTRA[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TRENDING_FIELD_LABELS_EXTRA[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? WORLD_TOP_FIELD_LABELS_EXTRA[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? CONSTRUCTION_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE1_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE2_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE3_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE4_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE5_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE6_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE7_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE8_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE9_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE10_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE11_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE12_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? HEALTH_STAGE13_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TECH_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? CURRENCY_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? PHASE5_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TRAVEL_TECH_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? FINAL_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? PHASE2_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? GLOBAL_DEMAND_EXTRA_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH2_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH3_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH4_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH5_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH6_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH7_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH8_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH9_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH10_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH11_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH12_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH13_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH14_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH15_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH16_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH17_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    (locale !== "en" ? TOP_DEMAND_BATCH18_FIELD_LABELS[locale]?.[fieldKey] : undefined) ||
    fallback
  );
}

export function getLocalizedMetricLabel(label: string, locale: LocaleCode): string {
  if (locale === "it") {
    return translateCalcLabelToItalian(label);
  }
  if (locale === "bn") {
    return translateCalcLabelToBengali(label);
  }
  if (locale === "id") {
    return translateCalcLabelToIndonesian(label);
  }
  if (locale === "ur") {
    return translateCalcLabelToUrdu(label);
  }
  if (locale === "ru") {
    return translateCalcLabelToRussian(label);
  }
  if (locale === "ar") {
    const direct =
      METRIC_LABELS_AR[label] ||
      MISSING_LABELS_AR[label] ||
      METRICS_AR_EXTRA[label] ||
      TECH_METRIC_LABELS_AR[label] ||
      EDU_METRIC_LABELS_AR[label] ||
      DT_METRIC_LABELS_AR[label] ||
      ECOM_METRICS_AR[label] ||
      TRENDING_METRICS_AR[label] ||
      WORLD_TOP_METRICS_AR[label] ||
      HEALTH_STAGE1_METRICS_AR[label] ||
      HEALTH_STAGE2_METRICS_AR[label] ||
      HEALTH_STAGE3_METRICS_AR[label] ||
      HEALTH_STAGE4_METRICS_AR[label] ||
      HEALTH_STAGE5_METRICS_AR[label] ||
      HEALTH_STAGE6_METRICS_AR[label] ||
      HEALTH_STAGE7_METRICS_AR[label] ||
      HEALTH_STAGE8_METRICS_AR[label] ||
      HEALTH_STAGE9_METRICS_AR[label] ||
      HEALTH_STAGE10_METRICS_AR[label] ||
      HEALTH_STAGE11_METRICS_AR[label] ||
      HEALTH_STAGE12_METRICS_AR[label] ||
      HEALTH_STAGE13_METRICS_AR[label] ||
      BREAKDOWN_LABELS_AR[label] ||
      SCHEDULE_HEADERS_AR[label];
    if (direct) return direct;
    const fromBreakdown = getLocalizedBreakdownLabel(label, "ar");
    if (fromBreakdown !== label) return fromBreakdown;
    return getLocalizedScheduleHeader(label, "ar");
  }
  if (locale !== "en") {
    const direct =
      MISSING_LABELS_EXTRA[label]?.[locale] ||
      METRICS_ALL_A[label]?.[locale] ||
      METRICS_ALL_B[label]?.[locale] ||
      METRICS_ALL_C[label]?.[locale] ||
      HEALTH_STAGE13_METRICS_EXTRA[label]?.[locale];
    if (direct) return direct;
    const fromBreakdown = getLocalizedBreakdownLabel(label, locale);
    if (fromBreakdown !== label) return fromBreakdown;
    return getLocalizedScheduleHeader(label, locale);
  }
  return label;
}

export function getLocalizedOptionLabel(
  label: string,
  locale: LocaleCode,
  labelAr?: string
): string {
  if (locale === "it") {
    return translateCalcLabelToItalian(label);
  }
  if (locale === "bn") {
    return translateCalcLabelToBengali(label);
  }
  if (locale === "id") {
    return translateCalcLabelToIndonesian(label);
  }
  if (locale === "ur") {
    return translateCalcLabelToUrdu(label);
  }
  if (locale === "ru") {
    return translateCalcLabelToRussian(label);
  }
  if (locale === "ar") {
    return labelAr || OPTION_LABELS_AR[label] || OPTIONS_CORE_ALL[label]?.ar || HEALTH_STAGE13_OPTIONS_AR[label] || label;
  }
  if (locale !== "en") {
    return OPTIONS_CORE_ALL[label]?.[locale] || HEALTH_STAGE13_OPTIONS_EXTRA[label]?.[locale] || label;
  }
  return label;
}

export function getLocalizedScheduleHeader(header: string, locale: LocaleCode): string {
  if (locale === "it") {
    return translateCalcLabelToItalian(header);
  }
  if (locale === "bn") {
    return translateCalcLabelToBengali(header);
  }
  if (locale === "id") {
    return translateCalcLabelToIndonesian(header);
  }
  if (locale === "ur") {
    return translateCalcLabelToUrdu(header);
  }
  if (locale === "ru") {
    return translateCalcLabelToRussian(header);
  }
  if (locale === "ar") {
    return (
      SCHEDULE_HEADERS_AR[header] ||
      MISSING_LABELS_AR[header] ||
      TECH_SCHEDULE_HEADERS_AR[header] ||
      EDU_SCHEDULE_HEADERS_AR[header] ||
      DT_SCHEDULE_HEADERS_AR[header] ||
      ECOM_SCHEDULE_AR[header] ||
      TRENDING_SCHEDULE_AR[header] ||
      WORLD_TOP_SCHEDULE_AR[header] ||
      CONSTRUCTION_EXTRA_SCHEDULE_AR[header] ||
      HEALTH_EXTRA_SCHEDULE_AR[header] ||
      HEALTH_STAGE1_SCHEDULE_AR[header] ||
      HEALTH_STAGE2_SCHEDULE_AR[header] ||
      HEALTH_STAGE3_SCHEDULE_AR[header] ||
      HEALTH_STAGE4_SCHEDULE_AR[header] ||
      HEALTH_STAGE5_SCHEDULE_AR[header] ||
      HEALTH_STAGE6_SCHEDULE_AR[header] ||
      HEALTH_STAGE7_SCHEDULE_AR[header] ||
      HEALTH_STAGE8_SCHEDULE_AR[header] ||
      HEALTH_STAGE9_SCHEDULE_AR[header] ||
      HEALTH_STAGE10_SCHEDULE_AR[header] ||
      HEALTH_STAGE11_SCHEDULE_AR[header] ||
      HEALTH_STAGE12_SCHEDULE_AR[header] ||
      HEALTH_STAGE13_SCHEDULE_AR[header] ||
      TECH_EXTRA_SCHEDULE_AR[header] ||
      CURRENCY_EXTRA_SCHEDULE_AR[header] ||
      PHASE5_EXTRA_SCHEDULE_AR[header] ||
      TRAVEL_TECH_EXTRA_SCHEDULE_AR[header] ||
      FINAL_EXTRA_SCHEDULE_AR[header] ||
      PHASE2_EXTRA_SCHEDULE_AR[header] ||
      GLOBAL_DEMAND_EXTRA_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH2_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH3_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH4_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH5_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH6_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH7_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH8_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH9_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH10_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH11_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH12_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH13_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH14_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH15_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH16_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH17_SCHEDULE_AR[header] ||
      TOP_DEMAND_BATCH18_SCHEDULE_AR[header] ||
      header
    );
  }
  if (locale !== "en") {
    return (
      MISSING_LABELS_EXTRA[header]?.[locale] ||
      SCHEDULE_HEADERS_EXTRA[header]?.[locale] ||
      TRENDING_SCHEDULE_EXTRA[header]?.[locale] ||
      WORLD_TOP_SCHEDULE_EXTRA[header]?.[locale] ||
      CONSTRUCTION_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE1_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE2_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE3_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE4_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE5_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE6_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE7_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE8_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE9_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE10_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE11_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE12_SCHEDULE_EXTRA[header]?.[locale] ||
      HEALTH_STAGE13_SCHEDULE_EXTRA[header]?.[locale] ||
      TECH_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      CURRENCY_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      PHASE5_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      TRAVEL_TECH_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      FINAL_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      PHASE2_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      GLOBAL_DEMAND_EXTRA_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH2_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH3_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH4_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH5_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH6_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH7_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH8_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH9_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH10_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH11_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH12_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH13_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH14_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH15_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH16_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH17_SCHEDULE_EXTRA[header]?.[locale] ||
      TOP_DEMAND_BATCH18_SCHEDULE_EXTRA[header]?.[locale] ||
      header
    );
  }
  return header;
}

export function getLocalizedBreakdownLabel(label: string, locale: LocaleCode): string {
  if (locale === "it") {
    return translateCalcLabelToItalian(label);
  }
  if (locale === "bn") {
    return translateCalcLabelToBengali(label);
  }
  if (locale === "id") {
    return translateCalcLabelToIndonesian(label);
  }
  if (locale === "ur") {
    return translateCalcLabelToUrdu(label);
  }
  if (locale === "ru") {
    return translateCalcLabelToRussian(label);
  }
  if (locale === "ar") {
    return (
      BREAKDOWN_LABELS_AR[label] ||
      MISSING_LABELS_AR[label] ||
      TECH_BREAKDOWN_LABELS_AR[label] ||
      EDU_BREAKDOWN_LABELS_AR[label] ||
      DT_BREAKDOWN_LABELS_AR[label] ||
      ECOM_BREAKDOWN_AR[label] ||
      TRENDING_BREAKDOWN_AR[label] ||
      WORLD_TOP_BREAKDOWN_AR[label] ||
      CONSTRUCTION_EXTRA_BREAKDOWN_AR[label] ||
      HEALTH_EXTRA_BREAKDOWN_AR[label] ||
      HEALTH_STAGE1_BREAKDOWN_AR[label] ||
      HEALTH_STAGE2_BREAKDOWN_AR[label] ||
      HEALTH_STAGE3_BREAKDOWN_AR[label] ||
      HEALTH_STAGE4_BREAKDOWN_AR[label] ||
      HEALTH_STAGE5_BREAKDOWN_AR[label] ||
      HEALTH_STAGE6_BREAKDOWN_AR[label] ||
      HEALTH_STAGE7_BREAKDOWN_AR[label] ||
      HEALTH_STAGE8_BREAKDOWN_AR[label] ||
      HEALTH_STAGE9_BREAKDOWN_AR[label] ||
      HEALTH_STAGE10_BREAKDOWN_AR[label] ||
      HEALTH_STAGE11_BREAKDOWN_AR[label] ||
      HEALTH_STAGE12_BREAKDOWN_AR[label] ||
      HEALTH_STAGE13_BREAKDOWN_AR[label] ||
      TECH_EXTRA_BREAKDOWN_AR[label] ||
      CURRENCY_EXTRA_BREAKDOWN_AR[label] ||
      PHASE5_EXTRA_BREAKDOWN_AR[label] ||
      TRAVEL_TECH_EXTRA_BREAKDOWN_AR[label] ||
      FINAL_EXTRA_BREAKDOWN_AR[label] ||
      PHASE2_EXTRA_BREAKDOWN_AR[label] ||
      GLOBAL_DEMAND_EXTRA_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH2_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH3_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH4_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH5_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH6_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH7_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH8_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH9_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH10_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH11_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH12_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH13_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH14_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH15_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH16_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH17_BREAKDOWN_AR[label] ||
      TOP_DEMAND_BATCH18_BREAKDOWN_AR[label] ||
      label
    );
  }
  if (locale !== "en") {
    return (
      MISSING_LABELS_EXTRA[label]?.[locale] ||
      BREAKDOWN_LABELS_EXTRA[label]?.[locale] ||
      TRENDING_BREAKDOWN_EXTRA[label]?.[locale] ||
      WORLD_TOP_BREAKDOWN_EXTRA[label]?.[locale] ||
      CONSTRUCTION_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE1_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE2_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE3_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE4_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE5_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE6_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE7_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE8_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE9_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE10_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE11_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE12_BREAKDOWN_EXTRA[label]?.[locale] ||
      HEALTH_STAGE13_BREAKDOWN_EXTRA[label]?.[locale] ||
      TECH_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      CURRENCY_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      PHASE5_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      TRAVEL_TECH_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      FINAL_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      PHASE2_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      GLOBAL_DEMAND_EXTRA_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH2_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH3_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH4_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH5_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH6_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH7_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH8_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH9_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH10_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH11_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH12_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH13_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH14_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH15_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH16_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH17_BREAKDOWN_EXTRA[label]?.[locale] ||
      TOP_DEMAND_BATCH18_BREAKDOWN_EXTRA[label]?.[locale] ||
      label
    );
  }
  return label;
}

export function getLocalizedThemeLabel(darkMode: boolean, locale: LocaleCode): string {
  const pair = THEME_LABELS[locale] || THEME_LABELS.en;
  return darkMode ? pair.light : pair.dark;
}

