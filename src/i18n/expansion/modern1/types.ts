import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type {
  BmiCategoryId,
  BmiStandardId,
  ScreeningFlagStatus,
  SexOption,
  UnitSystem,
} from "@/lib/expansion/bmiScreeningConfig";
import type { VatMode, VatRoundingMode } from "@/lib/expansion/vatWorkbenchConfig";

export interface BmiModernCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
  ];
  disclaimerNote: string;
  minorNotice: string;
  categories: Record<BmiCategoryId, string>;
  standards: Record<BmiStandardId, string>;
  sexOptions: Record<SexOption, string>;
  units: Record<UnitSystem, string>;
  screeningLabels: Record<ScreeningFlagStatus, string>;
  labels: {
    singleMode: string;
    compareMode: string;
    unitSystem: string;
    heightCm: string;
    heightFt: string;
    heightIn: string;
    weightKg: string;
    weightLb: string;
    age: string;
    sex: string;
    standard: string;
    standardTip: string;
    waistCm: string;
    waistIn: string;
    hipCm: string;
    hipIn: string;
    optionalHeading: string;
    bodyFatPct: string;
    bodyFatHint: string;
    trefethenTip: string;
    whtrTip: string;
    whrTip: string;
    waistTip: string;
    copyLink: string;
    copied: string;
  };
  outputs: {
    bmiClassic: string;
    bmiTrefethen: string;
    trefethenDelta: string;
    category: string;
    healthyRange: string;
    weightToLose: string;
    weightToGain: string;
    inHealthyRange: string;
    whtr: string;
    whtrFlagOk: string;
    whtrFlagHigh: string;
    waistFlagOk: string;
    waistFlagHigh: string;
    whr: string;
    whrFlagOk: string;
    whrFlagHigh: string;
    screeningTitle: string;
    flaggedCountLabel: string;
    bodyFatLabel: string;
    notProvided: string;
  };
  charts: {
    gaugeTitle: string;
    gaugeAria: string;
    donutTitle: string;
    donutAria: string;
    donutCenter: string;
    curveTitle: string;
    curveAria: string;
    curveX: string;
    curveY: string;
    healthyThreshold: string;
    overweightThreshold: string;
    currentPoint: string;
    emptyChart: string;
  };
  warnings: {
    extremeHeight: string;
    extremeWeight: string;
  };
  errors: {
    invalidHeight: string;
    invalidWeight: string;
    invalidAge: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionThresholds: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface VatModernCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
    ExpansionFaqItem,
  ];
  disclaimerNote: string;
  modes: Record<VatMode, string>;
  roundingModes: Record<VatRoundingMode, string>;
  labels: {
    singleMode: string;
    compareMode: string;
    country: string;
    currency: string;
    amountNet: string;
    amountGross: string;
    vatRatePct: string;
    roundingMode: string;
    roundingTip: string;
    discountPct: string;
    shippingAmount: string;
    shippingRatePct: string;
    reverseCharge: string;
    reverseChargeHint: string;
    allowCreditNotes: string;
    linesHeading: string;
    addLine: string;
    removeLine: string;
    colDescription: string;
    colAmount: string;
    colQty: string;
    colRate: string;
    colExempt: string;
    verifiedLabel: string;
    thresholdHeading: string;
    annualTurnover: string;
    marginHeading: string;
    costPrice: string;
    targetMarginPct: string;
  };
  outputs: {
    netTotal: string;
    vatTotal: string;
    grossTotal: string;
    effectiveShare: string;
    perLineGross: string;
    onTotalGross: string;
    roundingDiff: string;
    bandsTitle: string;
    thresholdLabel: string;
    thresholdHeadroom: string;
    thresholdExceeded: string;
    thresholdNoData: string;
    euCrossBorderNote: string;
    marginNetPrice: string;
    marginGrossPrice: string;
    colNet: string;
    colVat: string;
    colGross: string;
    exemptBadge: string;
  };
  charts: {
    donutTitle: string;
    donutAria: string;
    donutCenter: string;
    barTitle: string;
    barAria: string;
    barBandTitle: string;
    barBandAria: string;
    curveTitle: string;
    curveAria: string;
    curveX: string;
    curveY: string;
    emptyChart: string;
  };
  errors: {
    negativeNotAllowed: string;
    invalidRate: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionLines: string;
    sectionBands: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ModernPhase1Bundle {
  bmi: BmiModernCopy;
  vat: VatModernCopy;
}
