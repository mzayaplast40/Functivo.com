import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type { AdCostMode, SalesChannelPreset } from "@/lib/expansion/profitLossConfig";
import type { UnitCategoryId } from "@/lib/expansion/unitConverterConfig";

export interface ProfitLossModernCopy {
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
  feePresetNote: string;
  lossAlert: string;
  notReachable: string;
  channels: Record<SalesChannelPreset, string>;
  adModes: Record<AdCostMode, string>;
  labels: {
    singleMode: string;
    compareMode: string;
    currency: string;
    channelPreset: string;
    sellingPrice: string;
    taxInclusive: string;
    taxRatePct: string;
    discountPct: string;
    cogsPerUnit: string;
    inboundShipping: string;
    packaging: string;
    referralFeePct: string;
    fulfillmentFee: string;
    storagePerUnit: string;
    paymentFeePct: string;
    paymentFixed: string;
    shippingCharged: string;
    shippingPaid: string;
    unitsPerOrder: string;
    returnRatePct: string;
    fullRefund: string;
    processingFeeLost: string;
    resalablePct: string;
    returnShipping: string;
    restocking: string;
    adMode: string;
    cpaPerOrder: string;
    monthlyAdSpend: string;
    acosTargetPct: string;
    monthlyUnits: string;
    fixedOverhead: string;
    launchCost: string;
    incomeTaxPct: string;
    targetMarginPct: string;
    showSensitivity: string;
    hideSensitivity: string;
    showMonthlyPnl: string;
    hideMonthlyPnl: string;
  };
  outputs: {
    netRevenue: string;
    cogs: string;
    inboundPack: string;
    shippingPaid: string;
    channelFees: string;
    returnsCost: string;
    cmPreAd: string;
    adCost: string;
    profitPerUnit: string;
    marginPct: string;
    markupPct: string;
    roiPct: string;
    breakEvenRoas: string;
    maxCpa: string;
    targetRoas: string;
    breakEvenUnits: string;
    requiredPrice: string;
    monthlyRevenue: string;
    monthlyOperating: string;
    monthlyTax: string;
    monthlyNet: string;
    paybackMonths: string;
    waterfallTitle: string;
    waterfallStep: string;
    waterfallAmount: string;
    sensitivityTitle: string;
    returnRateCol: string;
    lossTag: string;
  };
  charts: {
    barTitle: string;
    barAria: string;
    lineTitle: string;
    lineAria: string;
    lineX: string;
    lineY: string;
    lineProfit: string;
    donutTitle: string;
    donutAria: string;
    donutCenter: string;
    emptyChart: string;
  };
  errors: {
    invalidPrice: string;
    invalidCost: string;
    invalidUnitsPerOrder: string;
    invalidVolume: string;
    invalidReturnRate: string;
    invalidResalable: string;
    invalidDiscount: string;
    invalidTax: string;
    invalidTargetMargin: string;
  };
  csv: {
    sectionMeta: string;
    sectionWaterfall: string;
    sectionSummary: string;
    sectionMonthly: string;
    sectionSensitivity: string;
    sectionCurve: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface UnitConverterModernCopy {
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
  nistNote: string;
  exactBadge: string;
  approxBadge: string;
  legacySurveyFtNote: string;
  binaryPrefixNote: string;
  decimalPrefixNote: string;
  imperialGalNote: string;
  usGalNote: string;
  hpMechNote: string;
  hpMetricNote: string;
  categories: Record<UnitCategoryId, string>;
  units: {
    m: string; km: string; cm: string; mm: string; um: string;
    in: string; ft: string; yd: string; mi: string; nmi: string; usSurveyFt: string;
    kg: string; g: string; mg: string; t: string; lb: string; oz: string; st: string; shortTon: string; longTon: string;
    L: string; mL: string; m3: string; cm3: string;
    usGal: string; usQt: string; usPt: string; usFlOz: string;
    ukGal: string; ukQt: string; ukPt: string; ukFlOz: string;
    m2: string; km2: string; cm2: string; ha: string; ac: string; sqFt: string; sqIn: string; sqYd: string; sqMi: string;
    C: string; F: string; K: string; R: string;
    mps: string; kmh: string; mph: string; knot: string; fps: string;
    s: string; ms: string; min: string; h: string; day: string; week: string;
    Pa: string; kPa: string; bar: string; atm: string; psi: string; mmHg: string; torr: string;
    J: string; kJ: string; cal: string; kcal: string; Wh: string; kWh: string; BTU: string; eV: string;
    W: string; kW: string; MW: string; hpMech: string; hpMetric: string; btuPerHr: string;
    N: string; kN: string; lbf: string; kgf: string; dyn: string;
    Nm: string; lbFt: string; lbIn: string; kgfm: string;
    bit: string; B: string; KB: string; MB: string; GB: string; TB: string; KiB: string; MiB: string; GiB: string; TiB: string;
    bps: string; kbps: string; Mbps: string; Gbps: string; Bps: string; KBps: string; MBps: string; MiBps: string;
    kmPerL: string; mpgUS: string; mpgUK: string; LPer100km: string;
    deg: string; rad: string; grad: string; turn: string;
    Hz: string; kHz: string; MHz: string; GHz: string; rpm: string;
    usTsp: string; usTbsp: string; usCup: string; metricCup: string; ukCup: string; ukTbsp: string; ukTsp: string;
  };
  labels: {
    singleMode: string;
    compareMode: string;
    category: string;
    searchUnit: string;
    value: string;
    fromUnit: string;
    toUnit: string;
    swap: string;
    copyResult: string;
    copied: string;
    sigDigits: string;
    fullPrecision: string;
    logScale: string;
    quickPairs: string;
    addFavorite: string;
    favorites: string;
    batchTitle: string;
    batchPlaceholder: string;
    batchRows: string;
    showAllUnits: string;
    hideAllUnits: string;
    showBatch: string;
    hideBatch: string;
  };
  outputs: {
    result: string;
    factorUsed: string;
    allUnitsTitle: string;
    colUnit: string;
    colSymbol: string;
    colValue: string;
    colPrecision: string;
    colInput: string;
    colOutput: string;
  };
  charts: {
    barTitle: string;
    barAria: string;
    lineTitle: string;
    lineAria: string;
    lineX: string;
    lineY: string;
    emptyChart: string;
  };
  errors: {
    invalidNumber: string;
    mustBePositive: string;
    invalidUnit: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionAllUnits: string;
    sectionBatch: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ModernPhase4Bundle {
  profitLoss: ProfitLossModernCopy;
  unitConverter: UnitConverterModernCopy;
}
