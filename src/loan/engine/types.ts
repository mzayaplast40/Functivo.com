export type RoundingMode = "HALF_UP" | "HALF_EVEN";

export type DayCountConvention = "30_360" | "ACT_365" | "ACT_360" | "ACT_ACT";

export type RateStructure = "FIXED" | "STEP_RATE" | "ARM";

export type PaymentFrequency = "MONTHLY" | "BIWEEKLY_TRUE" | "BIWEEKLY_MONTHLY_EQUIV";

export type FeeTreatment = "UPFRONT" | "FINANCED" | "DEDUCTED_FROM_PROCEEDS";

export type AprJurisdiction = "US_REG_Z" | "EU_ANNEX" | "CUSTOM";

export type PrepayMode = "TERM_REDUCTION" | "PAYMENT_RECAST";

export type LoanPresetId = "home" | "auto" | "personal" | "student";

export type PrepayPenaltyType = "NONE" | "PERCENT_OF_PREPAID" | "MONTHS_OF_INTEREST";

export interface DateOnly {
  y: number;
  m: number; // 1..12
  d: number; // 1..31
}

export interface StepRateEntry {
  fromMonth: number; // 1-based month index
  annualRatePct: number; // e.g. 6.5 means 6.5%
}

export interface ArmParams {
  initialFixedMonths: number;
  resetFrequencyMonths: number;
  indexRatePct: number; // constant assumption
  marginPct: number;
  initialCapPct: number;
  periodicCapPct: number;
  lifetimeCapPct: number;
  floorPct: number;
  indexPath?: StepRateEntry[]; // optional user-entered index path
}

export interface FeeItem {
  id: string;
  label: string;
  mode: "AMOUNT" | "PERCENT";
  value: number; // major currency units if AMOUNT, % of principal if PERCENT
  treatment: FeeTreatment;
  includeInApr: boolean;
  isPoints?: boolean;
}

export interface EscrowConfig {
  propertyValue: number; // 0 if unused
  downPayment: number; // 0 if unused
  propertyTaxMode: "PERCENT" | "AMOUNT";
  propertyTaxValue: number; // % of propertyValue per year or fixed annual amount
  insuranceAnnual: number;
  hoaMonthly: number;
  pmiAnnualPct: number; // % of original loan per year
  pmiDropLtvPct: number; // default 80 (request) or 78 (auto)
  taxInsuranceEscalationPct: number; // % per year
}

export interface LumpSumEntry {
  id: string;
  month: number; // 1-based; applied after scheduled payment
  date?: string; // optional YYYY-MM-DD
  amount: number; // major currency units
}

export interface PrepayConfig {
  extraMonthlyAmount: number; // major units
  extraStartMonth: number; // 1-based
  extraEndMonth: number; // 0 = until payoff
  extraAnnualGrowthPct: number;
  annualLumpAmount: number; // major units
  annualLumpMonth: number; // calendar month 1..12, or 0 for every 12th payment
  annualLumpGrowthPct: number;
  oneTimeLumps: LumpSumEntry[];
  mode: PrepayMode;
  recastFee: number;
  recastAtMonth: number; // 0 = recast after each lump sum
  biweeklyFee: number;
  penaltyType: PrepayPenaltyType;
  penaltyValue: number; // % or months of interest
  penaltyFreeAnnualPct: number; // % of balance/original penalty-free per year
  interestOnlyMonths: number;
}

export interface LoanInput {
  currency: string;
  preset: LoanPresetId;
  principal: number; // major units (> 0, <= 1e10)
  annualRatePct: number; // 0..60
  termMonths: number; // integer 1..600
  startDate: string; // YYYY-MM-DD (funding date / first period anchor)
  firstDueDate: string; // YYYY-MM-DD (first payment due date)
  dueDay: number; // 1..31
  frequency: PaymentFrequency;
  roundingMode: RoundingMode;
  dayCount: DayCountConvention;
  solvePmtForActual: boolean;
  chargeFirstPeriodStub: boolean;
  rateStructure: RateStructure;
  stepRates: StepRateEntry[];
  arm: ArmParams;
  aprJurisdiction: AprJurisdiction;
  fees: FeeItem[];
  escrow: EscrowConfig;
  includePmiInCostOfBorrowing: boolean;
  prepay: PrepayConfig;
  noFeeComparisonRatePct: number; // optional baseline rate for discount-points break-even
}

export interface ValidationIssue {
  field: string;
  code:
    | "INVALID_PRINCIPAL"
    | "INVALID_RATE"
    | "INVALID_TERM"
    | "INVALID_DATE"
    | "FEES_EXCEED_PRINCIPAL"
    | "NEGATIVE_FEE"
    | "STEP_RATE_ORDER"
    | "NEGATIVE_PREPAY"
    | "LUMP_CLAMPED"
    | "PREPAY_AFTER_PAYOFF"
    | "NEGATIVE_AMORTIZATION"
    | "APR_UNDEFINED"
    | "TERM_OVER_LIMIT";
  severity: "error" | "warning";
  detail?: string;
}

export interface ResolvedFees {
  items: Array<FeeItem & { amountMinor: number }>;
  upfrontMinor: number;
  financedMinor: number;
  deductedMinor: number;
  totalFeesMinor: number;
  aprIncludedUpfrontMinor: number;
  aprIncludedDeductedMinor: number;
  aprIncludedFinancedMinor: number;
  pointsMinor: number;
}

export interface ScheduleRow {
  period: number; // 1-based
  dueDate: string; // YYYY-MM-DD
  openingMinor: number;
  scheduledPaymentMinor: number;
  interestMinor: number;
  principalMinor: number;
  extraMinor: number;
  lumpMinor: number;
  penaltyMinor: number;
  escrowTaxMinor: number;
  escrowInsuranceMinor: number;
  escrowHoaMinor: number;
  pmiMinor: number;
  totalOutflowMinor: number;
  closingMinor: number;
  cumInterestMinor: number;
  cumPrincipalMinor: number;
  annualRatePct: number;
  isInterestOnly: boolean;
  recastTriggered: boolean;
  daysInPeriod: number;
}

export interface YearlySummaryRow {
  year: number; // calendar year or loan year (1-based index)
  loanYear: number;
  calendarYear: number;
  paymentsMinor: number;
  principalMinor: number;
  interestMinor: number;
  extraMinor: number;
  lumpMinor: number;
  escrowMinor: number;
  pmiMinor: number;
  closingMinor: number;
  repaidPct: number;
}

export interface ScheduleResult {
  rows: ScheduleRow[];
  yearly: YearlySummaryRow[];
  effectivePrincipalMinor: number; // P + financed fees
  initialPaymentMinor: number;
  finalPaymentMinor: number;
  totalScheduledPaymentsMinor: number;
  totalInterestMinor: number;
  totalPrincipalMinor: number;
  totalExtraMinor: number;
  totalLumpMinor: number;
  totalPenaltyMinor: number;
  totalEscrowMinor: number;
  totalTaxMinor: number;
  totalInsuranceMinor: number;
  totalHoaMinor: number;
  totalPmiMinor: number;
  totalCashOutflowMinor: number;
  totalCostOfBorrowingMinor: number;
  periodsCount: number;
  payoffDate: string;
  pmiDropMonth: number | null;
  crossoverMonth: number | null; // first month where principal > interest
  stubInterestMinor: number;
  warnings: ValidationIssue[];
  blockedError?: ValidationIssue;
  earMonthlyPct: number;
  earDaily365Pct: number;
  earDaily360Pct: number;
  recastPaymentMinor: number | null;
}

export interface AprResult {
  nominalAprPct: number | null; // US Reg-Z: x * periodsPerYear
  effectiveAprPct: number | null; // EU Annex: (1 + x)^periodsPerYear - 1
  dayCountEffectiveAprPct: number | null; // irregular / ACT exponent annual rate
  periodicRate: number | null;
  iterations: number;
  method: "NEWTON" | "BISECTION" | "ZERO" | "ERROR";
  netProceedsMinor: number;
  spreadPct: number | null; // nominalApr - noteRate
  breakEvenMonths: number | null;
  holdingPeriodAprs: Array<{ months: number; nominalAprPct: number | null; effectiveAprPct: number | null }>;
  error?: string;
  armCaveat?: boolean;
}

export interface PrepayComparison {
  baseline: ScheduleResult;
  accelerated: ScheduleResult;
  recast?: ScheduleResult;
  monthsSaved: number;
  interestSavedMinor: number;
  penaltyCostMinor: number;
  netSavingsMinor: number;
  effectiveReturnIrrPct: number | null;
  monthlyCashFlowDeltaMinor: number;
  payoffDateBaseline: string;
  payoffDateAccelerated: string;
}

export const DEFAULT_LOAN_INPUT: LoanInput = {
  currency: "USD",
  preset: "home",
  principal: 300000,
  annualRatePct: 6.0,
  termMonths: 360,
  startDate: "2027-01-01",
  firstDueDate: "2027-02-01",
  dueDay: 1,
  frequency: "MONTHLY",
  roundingMode: "HALF_UP",
  dayCount: "30_360",
  solvePmtForActual: false,
  chargeFirstPeriodStub: false,
  rateStructure: "FIXED",
  stepRates: [
    { fromMonth: 1, annualRatePct: 5.5 },
    { fromMonth: 61, annualRatePct: 6.5 },
    { fromMonth: 121, annualRatePct: 7.0 },
  ],
  arm: {
    initialFixedMonths: 60,
    resetFrequencyMonths: 12,
    indexRatePct: 4.5,
    marginPct: 2.5,
    initialCapPct: 2.0,
    periodicCapPct: 2.0,
    lifetimeCapPct: 5.0,
    floorPct: 2.0,
  },
  aprJurisdiction: "US_REG_Z",
  fees: [
    {
      id: "origination",
      label: "Origination Fee",
      mode: "PERCENT",
      value: 1.0,
      treatment: "DEDUCTED_FROM_PROCEEDS",
      includeInApr: true,
    },
    {
      id: "closing",
      label: "Closing & Appraisal",
      mode: "AMOUNT",
      value: 4500,
      treatment: "DEDUCTED_FROM_PROCEEDS",
      includeInApr: true,
    },
  ],
  escrow: {
    propertyValue: 375000,
    downPayment: 75000,
    propertyTaxMode: "PERCENT",
    propertyTaxValue: 1.1,
    insuranceAnnual: 1500,
    hoaMonthly: 0,
    pmiAnnualPct: 0.5,
    pmiDropLtvPct: 80,
    taxInsuranceEscalationPct: 2.0,
  },
  includePmiInCostOfBorrowing: true,
  prepay: {
    extraMonthlyAmount: 0,
    extraStartMonth: 1,
    extraEndMonth: 0,
    extraAnnualGrowthPct: 0,
    annualLumpAmount: 0,
    annualLumpMonth: 0,
    annualLumpGrowthPct: 0,
    oneTimeLumps: [],
    mode: "TERM_REDUCTION",
    recastFee: 0,
    recastAtMonth: 0,
    biweeklyFee: 0,
    penaltyType: "NONE",
    penaltyValue: 0,
    penaltyFreeAnnualPct: 20,
    interestOnlyMonths: 0,
  },
  noFeeComparisonRatePct: 6.25,
};

export const LOAN_PRESETS: Record<
  LoanPresetId,
  Pick<LoanInput, "principal" | "annualRatePct" | "termMonths" | "escrow" | "fees">
> = {
  home: {
    principal: 300000,
    annualRatePct: 6.0,
    termMonths: 360,
    escrow: {
      propertyValue: 375000,
      downPayment: 75000,
      propertyTaxMode: "PERCENT",
      propertyTaxValue: 1.1,
      insuranceAnnual: 1500,
      hoaMonthly: 0,
      pmiAnnualPct: 0.5,
      pmiDropLtvPct: 80,
      taxInsuranceEscalationPct: 2.0,
    },
    fees: [
      { id: "origination", label: "Origination Fee", mode: "PERCENT", value: 1.0, treatment: "DEDUCTED_FROM_PROCEEDS", includeInApr: true },
      { id: "closing", label: "Closing & Appraisal", mode: "AMOUNT", value: 4500, treatment: "DEDUCTED_FROM_PROCEEDS", includeInApr: true },
    ],
  },
  auto: {
    principal: 32000,
    annualRatePct: 6.5,
    termMonths: 60,
    escrow: {
      propertyValue: 38000,
      downPayment: 6000,
      propertyTaxMode: "AMOUNT",
      propertyTaxValue: 0,
      insuranceAnnual: 0,
      hoaMonthly: 0,
      pmiAnnualPct: 0,
      pmiDropLtvPct: 80,
      taxInsuranceEscalationPct: 0,
    },
    fees: [
      { id: "doc", label: "Doc & Processing Fee", mode: "AMOUNT", value: 495, treatment: "FINANCED", includeInApr: true },
    ],
  },
  personal: {
    principal: 15000,
    annualRatePct: 9.5,
    termMonths: 36,
    escrow: {
      propertyValue: 0,
      downPayment: 0,
      propertyTaxMode: "AMOUNT",
      propertyTaxValue: 0,
      insuranceAnnual: 0,
      hoaMonthly: 0,
      pmiAnnualPct: 0,
      pmiDropLtvPct: 80,
      taxInsuranceEscalationPct: 0,
    },
    fees: [
      { id: "origination", label: "Origination Fee", mode: "PERCENT", value: 3.0, treatment: "DEDUCTED_FROM_PROCEEDS", includeInApr: true },
    ],
  },
  student: {
    principal: 45000,
    annualRatePct: 5.5,
    termMonths: 120,
    escrow: {
      propertyValue: 0,
      downPayment: 0,
      propertyTaxMode: "AMOUNT",
      propertyTaxValue: 0,
      insuranceAnnual: 0,
      hoaMonthly: 0,
      pmiAnnualPct: 0,
      pmiDropLtvPct: 80,
      taxInsuranceEscalationPct: 0,
    },
    fees: [
      { id: "origination", label: "Loan Fee", mode: "PERCENT", value: 1.057, treatment: "DEDUCTED_FROM_PROCEEDS", includeInApr: true },
    ],
  },
};

export const SUPPORTED_LOAN_CURRENCIES = [
  "USD", "EUR", "GBP", "CAD", "AUD", "SAR", "AED", "EGP", "TRY", "INR", "PKR", "BDT",
  "IDR", "CNY", "JPY", "KRW", "BRL", "MXN", "CHF", "BHD", "KWD", "OMR", "JOD",
] as const;
