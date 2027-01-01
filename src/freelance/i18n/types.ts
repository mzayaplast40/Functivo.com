export interface FreelanceFaqItem {
  q: string;
  a: string;
}

export interface FreelanceLocaleBundle {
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
  workedExampleTitle: string;
  workedExampleText: string;
  methodologyTitle: string;
  methodologyText: string;
  faqTitle: string;
  faqs: FreelanceFaqItem[];

  // Tabs & Toolbar
  tabOverview: string;
  tabRateCard: string;
  tabTimeTax: string;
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

  // Mode Toggle
  modeReverseLabel: string;
  modeReverseDesc: string;
  modeForwardLabel: string;
  modeForwardDesc: string;
  forwardBasisHourly: string;
  forwardBasisProject: string;

  // Time & Utilization Form
  timeHeading: string;
  currencyLabel: string;
  targetNetLabel: string;
  hoursPerWeekLabel: string;
  daysPerWeekLabel: string;
  vacationWeeksLabel: string;
  sickDaysLabel: string;
  publicHolidaysLabel: string;
  nonBillablePctLabel: string;
  benchWeeksLabel: string;
  utilizationSummaryLabel: string;
  billableHoursLabel: string;

  // Overhead & Benefits Form
  overheadHeading: string;
  softwareLabel: string;
  coworkingLabel: string;
  accountingLabel: string;
  marketingLabel: string;
  equipmentLabel: string;
  equipmentLifespanLabel: string;
  healthInsuranceLabel: string;
  retirementPctLabel: string;
  benchBufferPctLabel: string;
  cashReserveLabel: string;
  livingExpensesLabel: string;
  dsoDaysLabel: string;

  // Taxes & Multipliers Form
  taxesHeading: string;
  taxModeLabel: string;
  taxModeFlat: string;
  taxModeUs: string;
  incomeTaxLabel: string;
  seTaxLabel: string;
  healthDeductibleLabel: string;
  retirementDeductibleLabel: string;
  halfSeDeductibleLabel: string;
  usWageBaseLabel: string;
  platformFeeLabel: string;
  badDebtLabel: string;
  vatModeLabel: string;
  vatPassThrough: string;
  vatAbsorbed: string;
  vatRateLabel: string;
  scopeBufferLabel: string;
  rushLabel: string;
  retainerDiscountLabel: string;
  projectRiskLabel: string;
  overrunLabel: string;

  // Forward Mode inputs
  forwardHourlyLabel: string;
  forwardProjectFeeLabel: string;
  forwardProjectHoursLabel: string;

  // W2 / Salaried Comparison Form
  w2Heading: string;
  employerHealthShareLabel: string;
  employerRetirementMatchLabel: string;
  employeePayrollTaxLabel: string;
  employeeIncomeTaxLabel: string;
  compareSalaryOfferLabel: string;
  w2EquivalentSalaryLabel: string;
  w2HourlyRateLabel: string;
  w2ReverseNeededLabel: string;

  // Rate Card Matrix
  rateCardHeading: string;
  rateCardSurvival: string;
  rateCardTarget: string;
  rateCardRecommended: string;
  rateCardDaily: string;
  rateCardWeekly: string;
  rateCardRetainer: string;
  rateCardProject: string;
  rateCardProjectRush: string;
  rateCardOverrun: string;
  unitHour: string;
  unitDay: string;
  unitWeek: string;
  unitMonth: string;
  unitProject: string;
  useWhenSurvival: string;
  useWhenTarget: string;
  useWhenRecommended: string;
  useWhenDaily: string;
  useWhenWeekly: string;
  useWhenRetainer: string;

  // KPI Panel
  kpiSustainableRate: string;
  kpiNetTakeHome: string;
  kpiGrossRevenue: string;
  kpiBillableHours: string;
  kpiTaxFeeDrag: string;
  kpiRunwayMonths: string;
  kpiCashFloat: string;
  kpiFteEquivalent: string;

  // Goal Solvers
  solversHeading: string;
  solverHoursTitle: string;
  solverHoursDesc: string;
  solverTargetHoursLabel: string;
  solverRateNeeded: string;
  solverRateIncrease: string;
  solverMaxWeeklyHours: string;
  solverUtilTitle: string;
  solverUtilDesc: string;
  solverMarketRateLabel: string;
  solverUtilNeededTarget: string;
  solverUtilNeededSurvival: string;
  applyToScenarioBtn: string;

  // What-If & Scenario Compare
  whatIfHeading: string;
  whatIfResetBtn: string;
  compareHeading: string;
  presetSoloConsultant: string;
  presetMarketplace: string;
  copyAtoBBtn: string;
  resetScenarioBBtn: string;
  scenarioALabel: string;
  scenarioBLabel: string;
  deltaLabel: string;
  betterLabel: string;
  worseLabel: string;
  identicalLabel: string;

  // Charts
  chartTimeTitle: string;
  chartWaterfallTitle: string;
  chartRateUtilTitle: string;
  chartTornadoTitle: string;
  toggleDataTable: string;
  axisUtilization: string;
  axisHourlyRate: string;
  axisSwing: string;

  // Sensitivity Drivers
  driverHoursPerWeek: string;
  driverUtilization: string;
  driverIncomeTax: string;
  driverVacation: string;
  driverOverhead: string;
  driverPlatformFee: string;

  // CSV Labels
  csvLabels: {
    sectionInputs: string;
    sectionTime: string;
    sectionWaterfall: string;
    sectionRateCard: string;
    sectionFte: string;
    sectionSolvers: string;
    sectionSensitivity: string;
    sectionInsights: string;
    metric: string;
    scenarioA: string;
    scenarioB: string;
    delta: string;
  };

  // 14 Insight Templates (Title & Description)
  insight2080TrapTitle: string;
  insight2080TrapDesc: string;
  insightUtilizationLowTitle: string;
  insightUtilizationLowDesc: string;
  insightUtilizationHighTitle: string;
  insightUtilizationHighDesc: string;
  insightPlatformFeeTitle: string;
  insightPlatformFeeDesc: string;
  insightRunwayDangerTitle: string;
  insightRunwayDangerDesc: string;
  insightRunwayHealthyTitle: string;
  insightRunwayHealthyDesc: string;
  insightRetainerTitle: string;
  insightRetainerDesc: string;
  insightFteTitle: string;
  insightFteDesc: string;
  insightTaxDragTitle: string;
  insightTaxDragDesc: string;
  insightPaymentFloatTitle: string;
  insightPaymentFloatDesc: string;
  insightHoursReductionTitle: string;
  insightHoursReductionDesc: string;
  insightScopeCreepTitle: string;
  insightScopeCreepDesc: string;
  insightOverheadHighTitle: string;
  insightOverheadHighDesc: string;
  insightBelowSurvivalTitle: string;
  insightBelowSurvivalDesc: string;
  insightUnderSavingTitle: string;
  insightUnderSavingDesc: string;
  insightBadDebtTitle: string;
  insightBadDebtDesc: string;
}
