import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { SimpleCatalogCopy } from "@/i18n/expansion/phase2/types";
import type { Phase3SubrouteSeo } from "@/i18n/expansion/phase3/types";
import type {
  CardPayoffPreset,
  CardPayoffSubroutePreset,
  CardPayoffTab,
} from "@/lib/expansion/cardPayoffConfig";
import type {
  CarTcoSubroutePreset,
  CarTcoTab,
  PowertrainType,
  VehicleCategoryPresetId,
} from "@/lib/expansion/carTcoConfig";
import type { MultiDebtStrategy } from "@/lib/expansion/cardPayoffMath";
import type { DepreciationCurveMethod } from "@/lib/expansion/carTcoMath";

export interface CardPayoffCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  privacyNote: string;
  saveLocalLabel: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  tabs: Record<CardPayoffTab, string>;
  presets: Record<CardPayoffPreset["id"], string>;
  strategies: Record<MultiDebtStrategy, string>;
  compoundingModes: {
    monthly: string;
    dailyAdb: string;
  };
  minFormulas: {
    pctOrFloor: string;
    pctPlusInterestOrFloor: string;
  };
  warnings: {
    neverPaysOff: string;
    minCoverHint: string;
    highInterestTrap: string;
  };
  labels: {
    currency: string;
    quickPreset: string;
    compoundingMethod: string;
    currentBalance: string;
    aprPct: string;
    plannedMonthlyPay: string;
    extraMonthlyPay: string;
    lumpSumPay: string;
    lumpSumMonth: string;
    useTargetPayoffDate: string;
    targetMonths: string;
    solvedMonthlyPay: string;
    minPaymentPct: string;
    minPaymentFloor: string;
    minPaymentFormula: string;
    rolloverToggle: string;
    addCardBtn: string;
    removeBtn: string;
    moveUpLabel: string;
    moveDownLabel: string;
    cardNamePlaceholder: string;
    minPaymentCol: string;
    payoffTimeHeadline: string;
    monthsSuffix: string;
    yearsSuffix: string;
    neverLabel: string;
    totalInterestPaid: string;
    totalAmountPaid: string;
    firstMonthInterest: string;
    interestSavedVsMin: string;
    monthsSavedVsMin: string;
    initialMinPayment: string;
    minPayoffMonths: string;
    minTotalInterest: string;
    avalancheVsSnowball: string;
    combinedMonthlyBudget: string;
    ganttTimelineHeading: string;
    ganttMonthLabel: string;
    strategyComparisonHeading: string;
    strategyCol: string;
    payoffMonthsCol: string;
    interestCol: string;
    totalPaidCol: string;
    savedVsMinCol: string;
    breakdownHeading: string;
    principalSeg: string;
    interestSeg: string;
    scheduleCaption: string;
    monthCol: string;
    startBalCol: string;
    interestColShort: string;
    principalColShort: string;
    paymentCol: string;
    endBalCol: string;
    transferFeePct: string;
    promoMonths: string;
    promoAprPct: string;
    postPromoAprPct: string;
    transferFeeAmount: string;
    netTransferSavings: string;
    paidInPromoYes: string;
    paidInPromoNo: string;
    transferVerdictGood: string;
    transferVerdictStay: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  subroutes: Record<CardPayoffSubroutePreset, Phase3SubrouteSeo>;
}

export interface CarTcoCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  assumptionDisclaimer: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  tabs: Record<CarTcoTab, string>;
  vehiclePresets: Record<VehicleCategoryPresetId, string>;
  powertrains: Record<PowertrainType, string>;
  curveMethods: Record<DepreciationCurveMethod, string>;
  financingModes: {
    financed: string;
    cash: string;
  };
  labels: {
    currency: string;
    vehiclePreset: string;
    powertrainType: string;
    purchasePrice: string;
    salesTaxPct: string;
    feesAmount: string;
    enableIncentive: string;
    incentiveAmount: string;
    incentiveNote: string;
    financingMode: string;
    downPayment: string;
    tradeInValue: string;
    loanAprPct: string;
    loanTermMonths: string;
    horizonYears: string;
    curveMethod: string;
    annualDepPct: string;
    useSteeperYear1: string;
    year1DepPct: string;
    manualResaleValue: string;
    annualDistance: string;
    distanceKm: string;
    distanceMi: string;
    fuelEconomy: string;
    fuelPricePerUnit: string;
    evKwhPer100Km: string;
    electricityRatePerKwh: string;
    evChargingEffPct: string;
    annualInsurance: string;
    annualMaintenanceBase: string;
    maintEscalationPct: string;
    outOfWarrantyBump: string;
    annualRegTax: string;
    annualParkingTolls: string;
    includeOppCost: string;
    oppRatePct: string;
    advancedToggle: string;
    totalTrueCostHeadline: string;
    monthlyCostLabel: string;
    annualCostLabel: string;
    endingResaleLabel: string;
    totalDepLabel: string;
    costPerKmLabel: string;
    costPerMileLabel: string;
    loanMonthlyLabel: string;
    loanInterestHorizonLabel: string;
    loanInterestFullTermLabel: string;
    annualEnergyCostLabel: string;
    breakdownHeading: string;
    depreciationSeg: string;
    fuelEnergySeg: string;
    maintenanceSeg: string;
    insuranceRegSeg: string;
    interestTaxFeesSeg: string;
    yearlyTableCaption: string;
    yearCol: string;
    resaleValCol: string;
    annDepCol: string;
    energyCol: string;
    maintCol: string;
    insFeesCol: string;
    cumTcoCol: string;
    compareCarATitle: string;
    compareCarBTitle: string;
    compareSwapPresetEv: string;
    compareWinnerHeadline: string;
    compareBreakEvenLabel: string;
    compareNoBreakEven: string;
    compareNetSavingsLabel: string;
    comparePerKmDelta: string;
    keepCurrentValue: string;
    keepAnnualRepairs: string;
    keepNextYrDep: string;
    keepRunningCosts: string;
    keepReplaceAnnualTco: string;
    keepAnnualCostOut: string;
    keepRecommendKeep: string;
    keepRecommendReplace: string;
    keepRecommendClose: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  subroutes: Record<CarTcoSubroutePreset, Phase3SubrouteSeo>;
}

export interface ExpansionPhase4Bundle {
  cardPayoff: CardPayoffCopy;
  carOwnership: CarTcoCopy;
  loanComparison: SimpleCatalogCopy;
  roadTripCostSplit: SimpleCatalogCopy;
  relatedHeading: string;
  categoryLabels: {
    finance: string;
    travel: string;
    practical: string;
  };
}
