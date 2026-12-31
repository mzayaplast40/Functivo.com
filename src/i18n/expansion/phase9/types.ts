import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";

export interface Phase9ScenarioSharedCopy {
  scenarioA: string;
  scenarioB: string;
  copyAToB: string;
  reset: string;
  deltaTitle: string;
  metricCol: string;
  deltaCol: string;
  pctCol: string;
  statusCol: string;
  better: string;
  worse: string;
  same: string;
  exportCsv: string;
}
import type {
  SplitMethodId,
  UtilityRuleId,
  UtilityTypeId,
} from "@/lib/expansion/roommateSplitConfig";
import type { DogSizeId, PetTypeId } from "@/lib/expansion/petCostConfig";

export interface RoommateSplitCopy {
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
  methods: Record<SplitMethodId, string>;
  utilityTypes: Record<UtilityTypeId, string>;
  utilityRules: Record<UtilityRuleId, string>;
  labels: {
    currency: string;
    totalRent: string;
    areaUnit: string;
    unitSqft: string;
    unitSqm: string;
    commonArea: string;
    daysInMonth: string;
    selectedMethod: string;
    hybridWeight: string;
    rentPaidBy: string;
    noneSelected: string;
    roommatesHeading: string;
    addRoommate: string;
    remove: string;
    name: string;
    bedroomArea: string;
    privateBath: string;
    balcony: string;
    walkInCloset: string;
    parkingSpot: string;
    betterView: string;
    income: string;
    daysPresent: string;
    premiumsHeading: string;
    bathModePercent: string;
    bathModeVirtual: string;
    bathPercent: string;
    bathVirtualArea: string;
    balconyPercent: string;
    closetPercent: string;
    viewPercent: string;
    parkingFlat: string;
    utilitiesHeading: string;
    addUtility: string;
    billAmount: string;
    billRule: string;
    paidBy: string;
    customPctLabel: string;
    excludeLabel: string;
    singleMode: string;
    compareMode: string;
    copyShareLink: string;
    copied: string;
  };
  outputs: {
    grandTotal: string;
    totalRent: string;
    totalUtilities: string;
    equalPerPerson: string;
    fairnessSpread: string;
    personBreakdownTitle: string;
    methodsTableTitle: string;
    settlementTitle: string;
    noSettlementNeeded: string;
    owes: string;
    colPerson: string;
    colRent: string;
    colUtilities: string;
    colTotal: string;
    colPctTotal: string;
    colDiffEqual: string;
    colPaid: string;
    colNet: string;
    colSumCheck: string;
  };
  charts: {
    stackedTitle: string;
    stackedAria: string;
    methodsTitle: string;
    methodsAria: string;
    pieTitle: string;
    pieAria: string;
    rentLegend: string;
    utilitiesLegend: string;
    emptyChart: string;
  };
  warnings: {
    pctNormalized: string;
    incomeFallback: string;
    zeroAreaFallback: string;
  };
  errors: {
    minRoommates: string;
    invalidRent: string;
    zeroTotalArea: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionPeople: string;
    sectionMethods: string;
    sectionUtilities: string;
    sectionSettlement: string;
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

export interface PetCostCopy {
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
  examplePriceNote: string;
  petTypes: Record<PetTypeId, string>;
  dogSizes: Record<DogSizeId, string>;
  categories: {
    foodTreats: string;
    suppliesLitter: string;
    groomingDaycare: string;
    medicalPreventive: string;
    insurance: string;
    emergencyReserve: string;
    oneTime: string;
  };
  labels: {
    currency: string;
    inflationPct: string;
    discountRatePct: string;
    uninsuredReserveAnnual: string;
    petsHeading: string;
    addPet: string;
    removePet: string;
    petName: string;
    petType: string;
    dogSize: string;
    ageNow: string;
    lifespan: string;
    isNewPet: string;
    seniorAge: string;
    seniorIncreasePct: string;
    applyTemplate: string;
    oneTimeHeading: string;
    adoptionFee: string;
    spayNeuter: string;
    initialVaccines: string;
    suppliesSetup: string;
    training: string;
    monthlyHeading: string;
    foodModeDirect: string;
    foodModeWeight: string;
    foodMonthly: string;
    foodGramsPerDay: string;
    foodPricePerKg: string;
    treats: string;
    litterBedding: string;
    grooming: string;
    toys: string;
    parasitePrevention: string;
    insurance: string;
    boardingDaysPerYear: string;
    boardingDailyRate: string;
    daycare: string;
    annualHeading: string;
    routineVet: string;
    boosters: string;
    dental: string;
    license: string;
    travelBoarding: string;
    replacementSupplies: string;
    emergencyHeading: string;
    reserveFixed: string;
    reservePercent: string;
    reserveAnnualAmount: string;
    reservePctValue: string;
    singleMode: string;
    compareMode: string;
  };
  outputs: {
    monthlyRecurring: string;
    firstYearCost: string;
    lifetimeNominal: string;
    lifetimeReal: string;
    lifetimeDiscounted: string;
    averageYearly: string;
    costPerDay: string;
    oneTimeTotal: string;
    remainingYears: string;
    insurancePanelTitle: string;
    insurancePanelNote: string;
    withInsurance: string;
    withoutInsurance: string;
    insuranceDiff: string;
    yearlyTableTitle: string;
    colYear: string;
    colAge: string;
    colOneTime: string;
    colFoodCare: string;
    colMedical: string;
    colInsurance: string;
    colOther: string;
    colTotal: string;
    colCumulative: string;
  };
  charts: {
    donutTitle: string;
    donutAria: string;
    cumTitle: string;
    cumAria: string;
    cumX: string;
    cumY: string;
    nominalLabel: string;
    realLabel: string;
    stackedTitle: string;
    stackedAria: string;
    emptyChart: string;
  };
  warnings: {
    lifespanShorterThanAge: string;
    highInflation: string;
    zeroCostPet: string;
  };
  errors: {
    noPets: string;
    invalidRemainingYears: string;
  };
  csv: {
    sectionMeta: string;
    sectionSummary: string;
    sectionMonthly: string;
    sectionYearly: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colCategory: string;
  };
  shared: Phase9ScenarioSharedCopy;
}

export interface ExpansionPhase9Bundle {
  roommateSplit: RoommateSplitCopy;
  petCost: PetCostCopy;
}
