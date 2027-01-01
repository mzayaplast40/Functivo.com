import type { EcommerceInsight, SensitivityDriverId, UnreachableReasonCode } from "../engine/types";

export interface EcommerceFaqItem {
  q: string;
  a: string;
}

export interface EcommerceLocaleBundle {
  navName: string;
  title: string;
  badge: string;
  heading: string;
  subtitle: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  longSeoDesc: string;
  disclaimer: string;
  howToTitle: string;
  howToSteps: string[];
  faqTitle: string;
  faqs: EcommerceFaqItem[];

  // Tabs & Actions
  tabOverview: string;
  tabOperations: string;
  tabAcquisition: string;
  tabSolvers: string;
  tabWhatIf: string;
  tabCompare: string;
  tabInsights: string;

  saveLocalBtn: string;
  clearLocalBtn: string;
  localSavedNote: string;
  exportCsvBtn: string;
  copyShareBtn: string;
  copiedToast: string;
  resetAllBtn: string;

  // Store & Pricing Form
  storeHeading: string;
  currencyLabel: string;
  listPriceLabel: string;
  discountRateLabel: string;
  taxInclusiveLabel: string;
  vatRateLabel: string;
  shippingChargedLabel: string;
  shippingRefundedLabel: string;

  // Returns & Operations Form
  opsHeading: string;
  landedCogsLabel: string;
  fulfillmentLabel: string;
  shippingActualLabel: string;
  gatewayPctLabel: string;
  gatewayFixedLabel: string;
  gatewayRefundShareLabel: string;
  commissionPctLabel: string;
  commissionBaseLabel: string;
  commissionBaseGross: string;
  commissionBaseNet: string;
  commissionRefundedLabel: string;
  codShareLabel: string;
  codFeePctLabel: string;
  returnRateLabel: string;
  salvageRecoveryLabel: string;
  reverseLogisticsLabel: string;

  // Acquisition, Cohort & Cash Timing Form
  acqHeading: string;
  cpaModeLabel: string;
  cpaModeDirect: string;
  cpaModeFunnel: string;
  directCpaLabel: string;
  cpcLabel: string;
  conversionRateLabel: string;
  monthlyAdSpendLabel: string;
  organicShareLabel: string;
  adFatigueThetaLabel: string;
  cpaDriftLabel: string;
  fixedOverheadLabel: string;
  repeatRateLabel: string;
  avgRepeatOrdersLabel: string;
  repeatDecayLabel: string;
  repeatMarginModeLabel: string;
  repeatMarginAuto: string;
  repeatMarginCustom: string;
  repeatMarginCustomLabel: string;
  discountRateAnnualLabel: string;
  restockLeadLabel: string;
  payoutLagLabel: string;

  // KPIs
  kpiCm1: string;
  kpiCm2: string;
  kpiCm3Paid: string;
  kpiCm3Blended: string;
  kpiBeGrossRoas: string;
  kpiBeNetRoas: string;
  kpiCurrentRoas: string;
  kpiPoas: string;
  kpiMer: string;
  kpiBeOrders: string;
  kpiReturnDrag: string;
  kpiPreReturnCm2: string;
  kpiMonthlyProfit: string;
  kpiSteadyProfit: string;
  kpiLtv12: string;
  kpiLtvCac: string;
  kpiCashPayback: string;
  kpiWcTrough: string;
  kpiOptimalSpend: string;
  preReturnLabel: string;
  postReturnLabel: string;
  unreachableLabel: string;
  over12MonthsLabel: string;
  daysUnit: string;
  monthsUnit: string;
  ordersUnit: string;
  unreachableReasons: Record<UnreachableReasonCode, string>;

  // Solvers & What-If & Compare
  solversHeading: string;
  solverCm3Title: string;
  targetCm3PctLabel: string;
  solverMaxCpaLabel: string;
  solverMinPriceLabel: string;
  solverReqRoasLabel: string;
  solverProfitTitle: string;
  targetProfitLabel: string;
  solverReqSpendLabel: string;
  solverCpaAtSpendLabel: string;
  solverPeakProfitLabel: string;
  solverPaybackTitle: string;
  targetPaybackDaysLabel: string;
  solverReqRepeatLabel: string;
  solverReqCpaPaybackLabel: string;
  applySolvedBtn: string;

  whatIfHeading: string;
  whatIfSubtitle: string;
  whatIfResetBtn: string;
  compareHeading: string;
  compareScenarioA: string;
  compareScenarioB: string;
  compareCopyAtoB: string;
  compareResetB: string;
  comparePresetBranded: string;
  comparePresetCod: string;
  compareMetricCol: string;
  compareDeltaCol: string;

  // Charts & Tables
  chartWaterfallTitle: string;
  chartProfitRoasTitle: string;
  chartCashFlowTitle: string;
  chartTornadoTitle: string;
  chartViewTableBtn: string;
  chartViewSvgBtn: string;
  legendPostReturn: string;
  legendPreReturn: string;
  legendMonthlyProfit: string;
  legendGrossRoas: string;
  legendOptimalSpend: string;
  legendBaselineGhost: string;
  legendNetCash: string;
  legendCumCash: string;
  legendWcTrough: string;

  wfGross: string;
  wfVat: string;
  wfReturns: string;
  wfNetRev: string;
  wfCogs: string;
  wfCm1: string;
  wfFulfillShip: string;
  wfPayComm: string;
  wfRevLog: string;
  wfCm2: string;
  wfCpa: string;
  wfCm3: string;

  colStep: string;
  colSpend: string;
  colCpa: string;
  colMarginalCpa: string;
  colRoas: string;
  colProfit: string;
  colMonth: string;
  colNewOrders: string;
  colRepeatOrders: string;
  colTotalOrders: string;
  colNetRev: string;
  colCashIn: string;
  colCogsOut: string;
  colNetCash: string;
  colCumCash: string;
  colWcGap: string;
  colDriver: string;
  colLow: string;
  colBase: string;
  colHigh: string;
  colSwing: string;

  sensitivityDrivers: Record<SensitivityDriverId, string>;

  // Insights & CSV Sections
  insightsHeading: string;
  insightsEmpty: string;
  insightTemplates: Record<
    EcommerceInsight["id"],
    { title: string; body: string }
  >;
  validationLabels: Record<string, string>;
  csvSections: {
    inputs: string;
    waterfall: string;
    breakeven: string;
    solvers: string;
    cohort: string;
    sensitivity: string;
    insights: string;
    compare: string;
  };
}
