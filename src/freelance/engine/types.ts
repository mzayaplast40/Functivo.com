export type CurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "SAR"
  | "AED"
  | "EGP"
  | "TRY"
  | "INR"
  | "JPY"
  | "KRW"
  | "BRL"
  | "CNY"
  | "CAD"
  | "AUD"
  | "MXN"
  | "IDR"
  | "PKR"
  | "BDT"
  | "RUB"
  | "CHF"
  | "NGN"
  | "ZAR";

export type SimulatorMode = "reverse" | "forward";
export type ForwardBasis = "hourly" | "project";
export type TaxMode = "flat" | "us_se_helper";
export type VatMode = "pass_through" | "absorbed";

export interface FreelanceInput {
  currency: CurrencyCode;
  mode: SimulatorMode;
  forwardBasis: ForwardBasis;

  // Time & Utilization
  hoursPerWeek: number; // default 40 (1-80)
  daysPerWeek: number; // default 5 (1-7)
  vacationWeeks: number; // default 4 (0-20)
  sickDays: number; // default 5 (0-30)
  publicHolidays: number; // default 8 (0-30)
  nonBillablePct: number; // default 25 (0-90) -> utilization = 1 - nonBillablePct/100
  benchWeeks: number; // default 0 (0-26)

  // Monthly overhead & amortization
  monthlySoftware: number; // default 150
  monthlyCoworking: number; // default 300
  monthlyAccounting: number; // default 100
  monthlyMarketing: number; // default 200
  equipmentCost: number; // default 2400
  equipmentLifespanYears: number; // default 4

  // Benefits & Reserves
  annualHealthInsurance: number; // H, default 6000
  retirementPct: number; // rho, % of business net profit B, default 10
  benchBufferPct: number; // beta, % of B set aside after tax, default 5
  currentCashReserve: number; // default 20000
  baselineLivingNet: number; // N_surv, default 48000
  dsoDays: number; // default 30

  // Taxes & Fees
  taxMode: TaxMode;
  incomeTaxEffectivePct: number; // tau_inc, default 20
  seTaxEffectivePct: number; // tau_se, default 14.13
  healthDeductible: boolean; // delta_H, default true
  retirementDeductible: boolean; // delta_R, default true
  halfSeDeduction: boolean; // d in {0, 0.5}, default false in FLAT, true in US
  usWageBase: number; // default 192300 for 2027 (selectable 184500)
  platformFeePct: number; // phi, default 0 (0-30)
  badDebtPct: number; // theta, default 0 (0-20)
  vatMode: VatMode;
  vatRatePct: number; // default 0

  // Pricing multipliers
  scopeBufferPct: number; // default 15
  rushPct: number; // default 25
  retainerDiscountPct: number; // default 10
  projectRiskPct: number; // default 15
  unbilledOverrunPct: number; // default 0

  // Targets & Forward Rates
  targetNetIncome: number; // default 80000
  forwardHourlyRate: number; // default 90
  forwardProjectFee: number; // default 15000
  forwardProjectHours: number; // default 120

  // W2 / Salaried Comparison
  employerHealthSharePct: number; // psi, default 50
  employerRetirementMatchPct: number; // mu, default 4
  employeePayrollTaxPct: number; // tau_w, default 7.65
  employeeIncomeTaxPct: number; // default 20
  compareSalaryOffer: number; // default 120000

  // Goal solver targets
  solverTargetNet?: number;
  solverTargetHoursPerWeek?: number;
  solverMarketRate?: number;
}

export type SolverResult<T = number> =
  | { status: "OK"; value: T }
  | { status: "UNREACHABLE"; reason: string; bestAchievable?: T };

export interface TimeAllocation {
  calendarWeeks: number;
  netWorkingWeeks: number;
  grossWorkingHours: number;
  utilizationPct: number;
  billableHours: number;
  nonBillableHours: number;
  absenceHours: number;
  capacityHours: number;
  naiveBillableSharePct: number; // Hb / 2080
}

export interface RevenueWaterfall {
  invoicedRevenue: number; // R
  vatExcludedAmount: number;
  collectedRevenue: number; // Rc = R*(1 - theta)
  badDebtAmount: number; // R * theta
  platformFeeAmount: number; // Rc * phi
  revenueAfterPlatform: number; // Rc*(1 - phi)
  annualOverhead: number; // O
  businessNetProfit: number; // B = Rc*(1 - phi) - O
  retirementAmount: number; // Ret = rho * B+
  healthInsurance: number; // H
  selfEmploymentTax: number; // SE
  taxableIncome: number; // T = B - delta_H*H - delta_R*Ret - d*SE
  incomeTax: number; // IncTax = tau_inc * T+
  benchReserveAmount: number; // Buf = beta * B+
  netTakeHome: number; // N = B - H - Ret - SE - IncTax - Buf
  monthlyNetTakeHome: number;
  grossUpFactor: number; // R / N
  taxAndFeeDragPct: number; // (platform + SE + IncTax) / R
  totalLeakagePct: number; // (R - N) / R
  effectiveHourlyAfterAllCosts: number; // N / Hb
  cashFloat: number; // R / 365 * dsoDays
  runwayMonths: number; // currentCashReserve / (monthly overhead + health/12 + baselineLivingNet/12)
  isLoss: boolean;
}

export interface RateCardEntry {
  id: string;
  labelKey: string;
  rate: number;
  deltaVsTargetPct: number;
  unitKey: string;
  useWhenKey: string;
}

export interface RateCardMatrix {
  survivalHourly: number;
  targetSustainableHourly: number;
  recommendedHourly: number;
  dailyRate: number;
  dailyRecommendedRate: number;
  weeklySprintRate: number;
  monthlyRetainerRate: number;
  monthlyRetainerUndiscounted: number;
  projectPrice: number;
  projectPriceWithRush: number;
  effectiveHourlyWithOverrun: number;
  cards: RateCardEntry[];
}

export interface FteEquivalence {
  freelancePackageValue: number; // W_f = N + rho*B
  equivalentSalary: number; // S_eq
  equivalentSalaryHourly: number; // S_eq / (hoursPerWeek * 52.142857)
  reverseFreelanceHourlyToMatchOffer: number;
  reverseRequiredRevenue: number;
  reverseBusinessProfit: number;
  reverseEmployeePackageValue: number;
  employeeHealthCost: number;
  employeeTaxable: number;
  employeeIncomeTax: number;
  employeePayrollTax: number;
  employeeTakeHome: number;
  employeeMatchAmount: number;
}

export interface GoalSolversReport {
  targetNetTakeHome: {
    hourlyRate: number;
    dailyRate: number;
    weeklyRevenue: number;
    monthlyRevenue: number;
    monthlyRetainer: number;
    annualRevenue: number;
  };
  workHoursSolver: {
    targetHours: number;
    requiredRate: number;
    rateIncreasePct: number;
    maxWeeklyHoursAtMarketRate: SolverResult<number>;
  };
  utilizationSolver: {
    marketRate: number;
    minUtilizationForTarget: SolverResult<number>;
    minUtilizationForSurvival: SolverResult<number>;
  };
}

export interface TornadoItem {
  id: string;
  nameKey: string;
  lowParam: string;
  highParam: string;
  lowValue: number;
  highValue: number;
  swing: number;
  baseValue: number;
}

export interface InsightItem {
  id: string;
  severity: "info" | "warning" | "danger" | "success";
  titleKey: string;
  descriptionKey: string;
  params: Record<string, string | number>;
}

export interface FreelanceAnalysis {
  time: TimeAllocation;
  waterfall: RevenueWaterfall;
  rateCard: RateCardMatrix;
  fte: FteEquivalence;
  solvers: GoalSolversReport;
  tornado: TornadoItem[];
  insights: InsightItem[];
}
