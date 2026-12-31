import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type {
  ConcreteMaterialMode,
  CurrencyCode,
  ImperialBagSize,
  MetricBagSize,
  RebarBarSize,
  ReinforcementType,
  SlabShape,
  SlabUnitSystem,
} from "@/lib/expansion/concreteSlabConfig";
import type {
  ChargeSourceKey,
  DrivingPeriod,
  EvDistanceUnit,
  EvEfficiencyUnit,
  IceFuelType,
  VehicleClassId,
} from "@/lib/expansion/evChargingConfig";

export interface ConcreteSlabModernCopy {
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
  examplePricesNote: string;
  dryVolumeNote: string;
  bagYieldNote: string;
  controlJointNote: string;
  unitSystems: Record<SlabUnitSystem, string>;
  shapes: Record<SlabShape, string>;
  materialModes: Record<ConcreteMaterialMode, string>;
  reinforcementTypes: Record<ReinforcementType, string>;
  rebarBars: Record<RebarBarSize, string>;
  thicknessPresets: {
    patio: string;
    driveway: string;
    garage: string;
    heavy: string;
  };
  labels: {
    singleMode: string;
    compareMode: string;
    unitSystem: string;
    currency: string;
    shape: string;
    quantity: string;
    length: string;
    width: string;
    diameter: string;
    legALength: string;
    legAWidth: string;
    legBLength: string;
    legBWidth: string;
    customSectionsTitle: string;
    addSection: string;
    removeSection: string;
    sectionName: string;
    thicknessOverride: string;
    thickness: string;
    wastePct: string;
    thickenedEdge: string;
    edgeWidth: string;
    edgeExtraDepth: string;
    materialMode: string;
    bagSize: string;
    metricBagYieldL: string;
    dryVolumeFactor: string;
    mixRatioPreset: string;
    mixRatioCustom: string;
    truckCapacity: string;
    concreteDensity: string;
    reinforcement: string;
    rebarBarSize: string;
    rebarSpacing: string;
    rebarStockLength: string;
    rebarEdgeBars: string;
    rebarLapWastePct: string;
    meshSheetArea: string;
    meshLapPct: string;
    includeChairs: string;
    chairSpacing: string;
    subbaseTitle: string;
    gravelDepth: string;
    gravelCompaction: string;
    vaporOverlapPct: string;
    includeInsulation: string;
    insulationBoardArea: string;
    formBoardLength: string;
    stakeSpacing: string;
    costsTitle: string;
    readyMixPrice: string;
    bagPrice: string;
    rebarPricePerStick: string;
    meshPricePerSheet: string;
    gravelPricePerTon: string;
    formsCostPerLen: string;
    vaporCostPerArea: string;
    insulationPricePerBoard: string;
    deliveryFee: string;
    shortLoadFee: string;
    shortLoadThreshold: string;
    pumpOrLaborFee: string;
    showDataTable: string;
    hideDataTable: string;
    copySummary: string;
    copied: string;
  };
  outputs: {
    totalVolume: string;
    netVolume: string;
    wasteVolume: string;
    edgeVolume: string;
    area: string;
    perimeter: string;
    totalWeight: string;
    truckLoads: string;
    bagsNeeded: string;
    bagsEquivalents: string;
    cementNeeded: string;
    sandNeeded: string;
    aggregateNeeded: string;
    dryVolume: string;
    rebarTotalLength: string;
    rebarBaseLength: string;
    rebarSticks: string;
    rebarWeight: string;
    chairsNeeded: string;
    meshSheets: string;
    gravelCompacted: string;
    vaporBarrierArea: string;
    insulationBoards: string;
    formBoards: string;
    stakesCount: string;
    controlJointSpacing: string;
    totalCost: string;
    costPerArea: string;
    costNotEntered: string;
    methodCompareTitle: string;
    colMethod: string;
    colQty: string;
    colCost: string;
    colThick: string;
    colVol: string;
  };
  warnings: {
    thinSlab: string;
    thickSlab: string;
    shortLoadTriggered: string;
  };
  errors: {
    invalidDimensions: string;
    invalidQuantity: string;
    invalidWaste: string;
    invalidSection: string;
  };
  charts: {
    donutTitleCost: string;
    donutTitleVol: string;
    donutAria: string;
    barTitle: string;
    barAria: string;
    barCostLabel: string;
    lineTitle: string;
    lineAria: string;
    lineX: string;
    lineYVol: string;
    lineYCost: string;
    currentMarker: string;
    emptyChart: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionMaterials: string;
    sectionCosts: string;
    sectionCurve: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface EvChargingModernCopy {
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
  exampleTariffNote: string;
  taperNote: string;
  lossNote: string;
  distanceUnits: Record<EvDistanceUnit, string>;
  efficiencyUnits: Record<EvEfficiencyUnit, string>;
  drivingPeriods: Record<DrivingPeriod, string>;
  iceFuelTypes: Record<IceFuelType, string>;
  chargeSources: Record<ChargeSourceKey, string>;
  vehicleClasses: Record<VehicleClassId, string>;
  labels: {
    singleMode: string;
    compareMode: string;
    currency: string;
    distanceUnit: string;
    vehicleClass: string;
    efficiencyValue: string;
    efficiencyUnit: string;
    batteryKwh: string;
    startSocPct: string;
    targetSocPct: string;
    drivingDistance: string;
    drivingPeriod: string;
    coldPenaltyPct: string;
    chargingMixTitle: string;
    homeSharePct: string;
    publicAcSharePct: string;
    dcFastSharePct: string;
    workplaceSharePct: string;
    tariffsTitle: string;
    homePricePerKwh: string;
    useTouPricing: string;
    homePeakPrice: string;
    homeOffPeakPrice: string;
    homeOffPeakShare: string;
    useSolarSelfSupply: string;
    solarSelfSupplyPct: string;
    solarFeedInOppCost: string;
    publicAcPricePerKwh: string;
    dcFastPricePerKwh: string;
    workplacePricePerKwh: string;
    feesAndLossesTitle: string;
    publicAcSessionFee: string;
    dcSessionFee: string;
    monthlySubscriptionFee: string;
    acLossPct: string;
    dcLossPct: string;
    workplaceLossPct: string;
    sessionSource: string;
    chargerPowerKw: string;
    dcTaperFactor: string;
    iceTitle: string;
    iceFuelType: string;
    iceConsumption: string;
    fuelPricePerLiter: string;
    iceCo2KgPerLiter: string;
    gridCo2GramsPerKwh: string;
    evPricePremium: string;
    horizonMonths: string;
    chartModeCumulative: string;
    chartModeChargeCurve: string;
    showDataTable: string;
    hideDataTable: string;
    copySummary: string;
    copied: string;
  };
  outputs: {
    blendedCostPer100: string;
    blendedWallKwhPer100: string;
    oneChargeCost: string;
    oneChargeGridKwh: string;
    chargeTime: string;
    fullRange: string;
    sessionRange: string;
    monthlyCost: string;
    annualCost: string;
    monthlyWallKwh: string;
    annualSavingsVsIce: string;
    paybackYears: string;
    noSavingsPayback: string;
    immediatePayback: string;
    annualCo2Saved: string;
    sourceTableTitle: string;
    colSource: string;
    colShare: string;
    colLoss: string;
    colWallKwh: string;
    colCost100: string;
    colMonthlyCost: string;
    colMonth: string;
    colEvCum: string;
    colIceCum: string;
    colSavingsCum: string;
  };
  warnings: {
    sharesNormalized: string;
    highLossCapped: string;
  };
  errors: {
    invalidLoss: string;
    invalidShare: string;
    invalidShareSum: string;
    invalidSocRange: string;
    invalidEfficiency: string;
    invalidBattery: string;
    invalidPower: string;
    invalidDistance: string;
  };
  charts: {
    donutTitle: string;
    donutAria: string;
    barTitle: string;
    barAria: string;
    barEvLabel: string;
    barIceLabel: string;
    lineTitleCum: string;
    lineTitleCharge: string;
    lineAria: string;
    lineXMonths: string;
    lineXSoc: string;
    lineYCost: string;
    lineYMinutes: string;
    evSeriesLabel: string;
    evWithPremiumLabel: string;
    iceSeriesLabel: string;
    chargeSeriesLabel: string;
    breakEvenMarker: string;
    emptyChart: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionSources: string;
    sectionHorizon: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ModernPhase6Bundle {
  concreteSlab: ConcreteSlabModernCopy;
  evCharging: EvChargingModernCopy;
}
