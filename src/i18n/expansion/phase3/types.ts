import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { SimpleCatalogCopy } from "@/i18n/expansion/phase2/types";
import type {
  DownPaymentMode,
  RentVsBuyPresetId,
  RentVsBuySubroutePreset,
  RentVsBuyTab,
} from "@/lib/expansion/rentVsBuyConfig";
import type {
  DtiCountryProfileId,
  DtiSubroutePreset,
  DtiTab,
} from "@/lib/expansion/dtiConfig";
import type { DtiDebtCategory } from "@/lib/expansion/dtiMath";
import type { SalaryPeriod } from "@/lib/viral/salaryMath";

export interface Phase3SubrouteSeo {
  title: string; // <= 60 chars
  description: string; // <= 155 chars
  heading: string;
  intro: string;
}

export interface RentVsBuyCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  assumptionDisclaimer: string;
  taxToggleNote: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  tabs: Record<RentVsBuyTab, string>;
  presets: Record<RentVsBuyPresetId, string>;
  downModes: Record<DownPaymentMode, string>;
  winners: {
    buy: string;
    rent: string;
    tie: string;
  };
  priceToRentBands: {
    buy: string;
    mixed: string;
    rent: string;
  };
  labels: {
    currency: string;
    marketPreset: string;
    homePrice: string;
    downPaymentMode: string;
    downPaymentPct: string;
    downPaymentAmount: string;
    mortgageRatePct: string;
    loanTermYears: string;
    monthlyRent: string;
    stayHorizonYears: string;
    advancedToggle: string;
    propertyTaxRatePct: string;
    homeInsuranceAnnual: string;
    maintenanceRatePct: string;
    hoaMonthly: string;
    buyingClosingCostPct: string;
    sellingCostPct: string;
    pmiRatePct: string;
    rentIncreasePct: string;
    rentersInsuranceAnnual: string;
    securityDepositMonths: string;
    homeAppreciationPct: string;
    investmentReturnPct: string;
    inflationPct: string;
    enableTaxDeduction: string;
    marginalTaxBracketPct: string;
    inflationAdjustedView: string;
    winnerHeadline: string;
    buyAdvantage: string;
    breakEvenYear: string;
    neverBreaksEven: string;
    winsYearOne: string;
    priceToRentRatio: string;
    grossRentalYield: string;
    monthlyMortgagePI: string;
    initialMonthlyBuy: string;
    initialMonthlyRent: string;
    upfrontCashBuy: string;
    buyerNetEquity: string;
    renterPortfolioWealth: string;
    unrecoverableBuy: string;
    cumulativeRent: string;
    chartHeading: string;
    chartSubtext: string;
    buyNetCostLine: string;
    rentNetCostLine: string;
    equityLine: string;
    portfolioLine: string;
    breakdownHeading: string;
    interestSeg: string;
    taxInsMaintSeg: string;
    closingSellingSeg: string;
    rentTotalSeg: string;
    investmentGainsSeg: string;
    yearlyTableCaption: string;
    yearCol: string;
    buyOutflowCol: string;
    rentOutflowCol: string;
    homeEquityCol: string;
    renterWealthCol: string;
    advantageCol: string;
    sensitivityHeading: string;
    sensitivityHint: string;
    appreciationAxis: string;
    investmentAxis: string;
    monteCarloHeading: string;
    monteCarloHint: string;
    runMonteCarloBtn: string;
    runningLabel: string;
    buyWinProb: string;
    p10Label: string;
    p50Label: string;
    p90Label: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  subroutes: Record<RentVsBuySubroutePreset, Phase3SubrouteSeo>;
}

export interface DtiCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  disclaimer: string;
  privacyNote: string;
  saveLocalLabel: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  tabs: Record<DtiTab, string>;
  profiles: Record<DtiCountryProfileId, string>;
  incomeRoles: {
    primary: string;
    coborrower: string;
    other: string;
  };
  incomePeriods: Record<SalaryPeriod, string>;
  debtCategories: Record<DtiDebtCategory, string>;
  ratings: {
    excellent: string;
    moderate: string;
    stretched: string;
    high: string;
  };
  frontEndStatuses: {
    within: string;
    over: string;
  };
  housingModes: {
    direct: string;
    mortgageBuilder: string;
  };
  errors: {
    zeroIncome: string;
  };
  labels: {
    currency: string;
    lenderProfile: string;
    customFrontCap: string;
    customIdealBack: string;
    customMaxBack: string;
    incomeSection: string;
    addIncomeBtn: string;
    amountCol: string;
    periodCol: string;
    housingSection: string;
    housingMode: string;
    directHousingMonthly: string;
    targetHomePrice: string;
    targetDownPayment: string;
    housingEscrowMonthly: string;
    mortgageRatePct: string;
    mortgageTermYears: string;
    debtsSection: string;
    addDebtBtn: string;
    removeBtn: string;
    debtNamePlaceholder: string;
    monthlyPaymentCol: string;
    balanceCol: string;
    aprCol: string;
    backEndDti: string;
    frontEndDti: string;
    totalMonthlyIncome: string;
    totalMonthlyDebt: string;
    postDebtIncome: string;
    remainingCapacityIdeal: string;
    remainingCapacityMax: string;
    maxHousingAllowed: string;
    maxMortgagePI: string;
    maxLoanPrincipal: string;
    estimatedMaxHome: string;
    gaugeHeading: string;
    gaugeIdealMark: string;
    gaugeMaxMark: string;
    whatIfHeading: string;
    whatIfExtraIncome: string;
    whatIfDebtReduced: string;
    whatIfNewDebt: string;
    whatIfBefore: string;
    whatIfAfter: string;
    whatIfLoanDelta: string;
    payoffTableCaption: string;
    debtCol: string;
    dtiDropCol: string;
    newDtiCol: string;
    unlockedLoanCol: string;
    efficiencyCol: string;
    profilesTableCaption: string;
    profileCol: string;
    frontCapCol: string;
    idealBackCol: string;
    maxCapCol: string;
    yourStatusCol: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  subroutes: Record<DtiSubroutePreset, Phase3SubrouteSeo>;
}

export interface ExpansionPhase3Bundle {
  rentVsBuy: RentVsBuyCopy;
  dti: DtiCopy;
  netWorth: SimpleCatalogCopy;
  studentLoanPayoff: SimpleCatalogCopy;
  relatedHeading: string;
  categoryLabels: {
    finance: string;
  };
}
