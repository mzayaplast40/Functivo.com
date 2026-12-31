import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { ScenarioSharedCopy } from "@/i18n/expansion/phase6/types";
import type {
  ClimateZoneLevel,
  GlazingType,
  InsulationLevel,
  SunExposureLevel,
} from "@/lib/expansion/btuAcConfig";
import type {
  AppliancePresetId,
  BatteryChemistryId,
} from "@/lib/expansion/batteryBankConfig";

export interface BtuAcCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  keywords: [string, string, string, string];
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  estimateNote: string;
  formulaNote: string;
  professionalCalcWarning: string;
  insulationOptions: Record<InsulationLevel, string>;
  sunOptions: Record<SunExposureLevel, string>;
  climateOptions: Record<ClimateZoneLevel, string>;
  glazingOptions: Record<GlazingType, string>;
  sizingStatus: {
    optimal: string;
    oversized: string;
    undersized: string;
    professionalRequired: string;
  };
  waterfallLabels: {
    base: string;
    ceiling: string;
    sun: string;
    insulation: string;
    climate: string;
    window: string;
    occupants: string;
    kitchen: string;
    equipment: string;
  };
  labels: {
    unitImperial: string;
    unitMetric: string;
    areaDirect: string;
    areaDimensions: string;
    floorArea: string;
    roomLength: string;
    roomWidth: string;
    ceilingHeight: string;
    insulation: string;
    sunExposure: string;
    climateZone: string;
    windowAreaPct: string;
    glazingType: string;
    occupants: string;
    hasKitchen: string;
    equipmentWatts: string;
    eer: string;
    electricityPrice: string;
    hoursPerDay: string;
    singleMode: string;
    compareMode: string;
  };
  outputs: {
    requiredBtu: string;
    recommendedSize: string;
    coolingPowerKw: string;
    coolingTons: string;
    sizeVariance: string;
    dailyKwh: string;
    dailyCost: string;
    monthlyCost: string;
    kwPerHour: string;
    areaSummary: string;
  };
  charts: {
    waterfallTitle: string;
    waterfallAria: string;
    areaTitle: string;
    areaAria: string;
    areaX: string;
    areaY: string;
    emptyChart: string;
  };
  errors: {
    invalidArea: string;
    invalidDim: string;
    invalidCeiling: string;
    invalidWindowPct: string;
    invalidOccupants: string;
    invalidWatts: string;
    invalidEer: string;
    invalidPrice: string;
    invalidHours: string;
  };
  csv: {
    sectionMeta: string;
    sectionInputs: string;
    sectionSummary: string;
    sectionWaterfall: string;
    sectionAreaSeries: string;
    colField: string;
    colFactor: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colArea: string;
    colBtuA: string;
    colBtuB: string;
  };
  shared: ScenarioSharedCopy;
}

export interface BatteryBankCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  keywords: [string, string, string, string];
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  estimateNote: string;
  peukertNote: string;
  cRateWarning: string;
  chemistries: Record<BatteryChemistryId, string>;
  appliancePresets: Record<AppliancePresetId, string>;
  labels: {
    modeRuntime: string;
    modeCapacity: string;
    chemistry: string;
    dodPct: string;
    peukert: string;
    nominalVoltage: string;
    capacityUnit: string;
    capacityPerBattery: string;
    seriesCount: string;
    parallelCount: string;
    loadWattsMode: string;
    loadAppliancesMode: string;
    totalLoadWatts: string;
    addPresetHeading: string;
    applianceName: string;
    applianceWatts: string;
    applianceQty: string;
    applianceHours: string;
    applianceSurge: string;
    removeItem: string;
    inverterEff: string;
    standbyWatts: string;
    agingDerating: string;
    targetHours: string;
    autonomyDays: string;
    safetyMargin: string;
    solarWatts: string;
    sunHours: string;
    singleMode: string;
    compareMode: string;
  };
  outputs: {
    estimatedRuntime: string;
    usableEnergy: string;
    nominalEnergy: string;
    bankConfig: string;
    currentDraw: string;
    cRateLabel: string;
    surgePeak: string;
    requiredEnergy: string;
    requiredAh: string;
    batteriesNeeded: string;
    dailyLoad: string;
    solarDaily: string;
    netBalance: string;
    autonomyActual: string;
  };
  charts: {
    socTitle: string;
    socAria: string;
    socX: string;
    socY: string;
    dodLimitLabel: string;
    chemTitle: string;
    chemAria: string;
    reqTitle: string;
    reqAria: string;
    reqX: string;
    reqY: string;
    emptyChart: string;
  };
  errors: {
    invalidVoltage: string;
    invalidCapacity: string;
    invalidCount: string;
    invalidDod: string;
    invalidPeukert: string;
    invalidEff: string;
    invalidWatts: string;
    invalidDerating: string;
    invalidTarget: string;
    invalidMargin: string;
    invalidSunHours: string;
  };
  csv: {
    sectionMeta: string;
    sectionInputs: string;
    sectionSummary: string;
    sectionAppliances: string;
    sectionSoc: string;
    sectionChemistries: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colHour: string;
    colSocA: string;
    colSocB: string;
    colChemistry: string;
    colRuntimeA: string;
    colRuntimeB: string;
  };
  shared: ScenarioSharedCopy;
}

export interface ExpansionPhase8Bundle {
  btuAc: BtuAcCopy;
  batteryBank: BatteryBankCopy;
}
