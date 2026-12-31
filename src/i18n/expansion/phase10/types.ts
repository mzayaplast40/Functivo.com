import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { Phase9ScenarioSharedCopy } from "@/i18n/expansion/phase9/types";
import type {
  ExpenseCategoryId,
  SettlementModeId,
  SplitRuleId,
} from "@/lib/expansion/tripSettlerConfig";
import type {
  DietPresetId,
  FlightClassId,
  FuelTypeId,
  OffsetTypeId,
  PeriodUnit,
  RecyclingLevelId,
} from "@/lib/expansion/carbonFootprintConfig";

export interface TripSettlerCopy {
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
  disclaimerNote: string;
  settlementNote: string;
  categories: Record<ExpenseCategoryId, string>;
  splitRules: Record<SplitRuleId, string>;
  settlementModes: Record<SettlementModeId, string>;
  labels: {
    tripName: string;
    baseCurrency: string;
    tripDays: string;
    settlementMode: string;
    travelersHeading: string;
    addTraveler: string;
    remove: string;
    name: string;
    defaultShares: string;
    expensesHeading: string;
    addExpense: string;
    description: string;
    category: string;
    amount: string;
    currency: string;
    exchangeRate: string;
    taxTipPct: string;
    date: string;
    paidBy: string;
    multiPayer: string;
    splitRule: string;
    participants: string;
    sharesLabel: string;
    exactLabel: string;
    pctLabel: string;
    repaymentsHeading: string;
    addRepayment: string;
    from: string;
    to: string;
    singleMode: string;
    compareMode: string;
  };
  outputs: {
    totalTripCost: string;
    avgPerPerson: string;
    dailyAvgPerPerson: string;
    transferCount: string;
    balanceCheck: string;
    balancesTitle: string;
    transfersTitle: string;
    noTransfers: string;
    pays: string;
    owesStatus: string;
    owedStatus: string;
    settledStatus: string;
    colTraveler: string;
    colPaid: string;
    colShare: string;
    colRepaid: string;
    colNet: string;
    colStatus: string;
  };
  charts: {
    paidVsShareTitle: string;
    paidVsShareAria: string;
    paidLabel: string;
    shareLabel: string;
    categoryTitle: string;
    categoryAria: string;
    flowTitle: string;
    flowAria: string;
    emptyChart: string;
  };
  warnings: {
    unincluded: string;
    normalized: string;
    exactMismatch: string;
    zeroAmount: string;
    missingRate: string;
  };
  errors: {
    minTravelers: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionBalances: string;
    sectionTransfers: string;
    sectionCategories: string;
    sectionExpenses: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colFrom: string;
    colTo: string;
    colAmount: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface CarbonFootprintCopy {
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
  disclaimerNote: string;
  treesNote: string;
  periods: Record<PeriodUnit, string>;
  fuelTypes: Record<FuelTypeId, string>;
  dietPresets: Record<DietPresetId, string>;
  flightClasses: Record<FlightClassId, string>;
  offsetTypes: Record<OffsetTypeId, string>;
  recyclingLevels: Record<RecyclingLevelId, string>;
  regions: {
    world: string;
    eu: string;
    us: string;
    parisTarget: string;
  };
  domains: {
    transport: string;
    homeEnergy: string;
    food: string;
    consumption: string;
  };
  leverLabels: {
    driving: string;
    ev: string;
    flights: string;
    renewable: string;
    diet: string;
  };
  labels: {
    currency: string;
    displayPeriod: string;
    distanceUnit: string;
    unitKm: string;
    unitMi: string;
    transportHeading: string;
    carDistanceYr: string;
    fuelType: string;
    customFactor: string;
    evKwhPerKm: string;
    passengers: string;
    busKm: string;
    trainKm: string;
    metroKm: string;
    shortFlights: string;
    medFlights: string;
    longFlights: string;
    flightClass: string;
    radiativeForcing: string;
    energyHeading: string;
    electricityKwhMo: string;
    gridPreset: string;
    gridFactor: string;
    renewablePct: string;
    naturalGasMo: string;
    householdSize: string;
    foodHeading: string;
    detailedFoodToggle: string;
    dietPreset: string;
    foodWastePct: string;
    beef: string;
    lamb: string;
    pork: string;
    chicken: string;
    fish: string;
    dairy: string;
    eggs: string;
    plantFoods: string;
    consumptionHeading: string;
    shoppingSpendMo: string;
    recyclingLevel: string;
    offsetHeading: string;
    offsetPrice: string;
    presetLow: string;
    presetMed: string;
    presetHigh: string;
    offsetType: string;
    targetReductionPct: string;
    referenceRegion: string;
    singleMode: string;
    compareMode: string;
  };
  outputs: {
    totalAnnual: string;
    totalMonthly: string;
    totalDaily: string;
    offsetCostYr: string;
    offsetCostMo: string;
    treesEquivalent: string;
    vsReference: string;
    targetAnnual: string;
    leversTitle: string;
    noLevers: string;
    saveYr: string;
    tonnesUnit: string;
    kgUnit: string;
  };
  charts: {
    donutTitle: string;
    donutAria: string;
    compareTitle: string;
    compareAria: string;
    youLabel: string;
    refLabel: string;
    targetLabel: string;
    projectionTitle: string;
    projectionAria: string;
    projX: string;
    projY: string;
    baselineLabel: string;
    withLeversLabel: string;
    emptyChart: string;
  };
  warnings: {
    highEmissions: string;
    zeroHousehold: string;
    zeroPassengers: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionDomains: string;
    sectionLevers: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colDomain: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ExpansionPhase10Bundle {
  tripSettler: TripSettlerCopy;
  carbonFootprint: CarbonFootprintCopy;
}
