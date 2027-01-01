export type CpaMode = "direct" | "funnel";
export type CommissionBase = "gross" | "net";
export type RepeatMarginMode = "auto" | "custom";
export type ScenarioPresetId = "brandedHighMargin" | "highVolumeCod";

export interface EcommerceInput {
  currency: string;
  listPrice: number;
  discountRate: number;
  taxInclusive: boolean;
  vatRate: number;
  shippingCharged: number;
  shippingRefundedOnReturn: boolean;

  landedCogs: number;
  fulfillmentPerOrder: number;
  shippingActual: number;
  gatewayPct: number;
  gatewayFixed: number;
  gatewayFeeRefundShare: number;
  commissionPct: number;
  commissionBase: CommissionBase;
  commissionRefundedOnReturn: boolean;
  codShare: number;
  codFeePct: number;

  returnRate: number;
  salvageRecovery: number;
  reverseLogisticsPerReturn: number;

  cpaMode: CpaMode;
  directCpa: number;
  cpc: number;
  conversionRate: number;
  monthlyAdSpend: number;
  organicShare: number;
  adFatigueTheta: number;
  cpaDriftMonthly: number;

  fixedMonthlyOverhead: number;
  repeatRate: number;
  avgRepeatOrders: number;
  repeatDecayLambda: number;
  repeatMarginMode: RepeatMarginMode;
  repeatOrderMarginPct: number;
  discountRateAnnual: number;
  restockLeadMonths: number;
  payoutLagMonths: number;

  targetCm3Pct: number;
  targetMonthlyProfit: number;
  targetPaybackDays: number;
}

export type UnreachableReasonCode =
  | "NON_POSITIVE_CM2"
  | "NON_POSITIVE_CM3"
  | "TARGET_CM3_UNREACHABLE"
  | "RETURN_RATE_100"
  | "PROFIT_ABOVE_MAX_FATIGUE"
  | "PAYBACK_EXCEEDS_12M"
  | "ZERO_AD_SPEND"
  | "INVALID_FUNNEL";

export type ReachableNumber =
  | { status: "OK"; value: number }
  | { status: "UNREACHABLE"; reason: UnreachableReasonCode };

export interface OrderEconomics {
  grossSellingPrice: number;
  netSellingPrice: number;
  netShippingCharged: number;
  grossTotal: number;
  vatCollected: number;

  preReturnRevenue: number;
  netRevenue: number;
  expectedCogs: number;
  fulfillmentCost: number;
  shippingActualCost: number;
  gatewayFee: number;
  codFee: number;
  paymentAndCodFee: number;
  commissionCost: number;
  reverseLogisticsCost: number;

  cm1: number;
  cm2: number;
  cm1MarginPct: number;
  cm2MarginPct: number;

  effectivePaidCpa: number;
  blendedCpa: number;
  cm3Paid: number;
  cm3Blended: number;
  cm3PaidMarginPct: number;
  cm3BlendedMarginPct: number;

  preReturn: {
    netRevenue: number;
    expectedCogs: number;
    paymentAndCodFee: number;
    commissionCost: number;
    cm1: number;
    cm2: number;
    cm3Paid: number;
    cm2MarginPct: number;
  };
  returnDragPerOrder: number;
}

export interface BreakEvenMetrics {
  breakEvenCpa: number;
  breakEvenGrossRoas: ReachableNumber;
  breakEvenNetRoas: ReachableNumber;
  currentGrossRoas: ReachableNumber;
  currentNetRoas: ReachableNumber;
  currentPoas: ReachableNumber;
  roasHeadroomRatio: ReachableNumber;

  breakEvenConversionRate: ReachableNumber;
  maxCpc: ReachableNumber;

  breakEvenPaidOrders: ReachableNumber;
  breakEvenTotalOrders: ReachableNumber;
  breakEvenNetRevenue: ReachableNumber;
  breakEvenGrossRevenue: ReachableNumber;

  monthlyPaidOrders: number;
  monthlyOrganicOrders: number;
  monthlyTotalFirstOrders: number;
  mer: ReachableNumber;
  breakEvenMer: ReachableNumber;
  organicRoasLift: ReachableNumber;

  monthlyGrossRevenue: number;
  monthlyNetRevenue: number;
  monthlyFirstOrderProfit: number;
  monthlySteadyStateProfit: number;
  steadyStateRepeatContribution: number;
}

export interface FatigueCurvePoint {
  spend: number;
  cpa: number;
  marginalCpa: number;
  paidOrders: number;
  totalOrders: number;
  grossRoas: number;
  monthlyProfit: number;
  isOptimal?: boolean;
}

export interface FatigueAnalysis {
  theta: number;
  optimalSpend: number;
  optimalProfit: number;
  optimalCpa: number;
  optimalGrossRoas: number;
  upperBreakEvenSpend: ReachableNumber;
  currentMarginalCpa: number;
  curve: FatigueCurvePoint[];
}

export interface CohortMonthRow {
  month: number;
  paidCpa: number;
  newPaidOrders: number;
  newOrganicOrders: number;
  repeatOrders: number;
  totalOrders: number;
  grossRevenue: number;
  netRevenue: number;
  cogsOutflow: number;
  initialInventoryOutflow: number;
  variableOpsOutflow: number;
  adSpend: number;
  fixedOverhead: number;
  cashInflow: number;
  netCashFlow: number;
  cumulativeCashFlow: number;
  workingCapitalGap: number;
}

export interface CohortLtvResult {
  repeatMultiplierE: number;
  repeatOrderMarginDollars: number;
  weights: number[];
  rows: CohortMonthRow[];
  ltv12Undiscounted: number;
  ltv12Discounted: number;
  ltvToPaidCac: ReachableNumber;
  ltvToBlendedCac: ReachableNumber;
  customerPaybackDays: ReachableNumber;
  cashPaybackDays: ReachableNumber;
  maxWorkingCapitalTrough: number;
  troughMonth: number;
  month12CumulativeCash: number;
}

export interface GoalSolversResult {
  forTargetCm3: {
    maxCpa: number;
    minListPrice: ReachableNumber;
    requiredGrossRoas: ReachableNumber;
  };
  forTargetProfit: {
    requiredAdSpend: ReachableNumber;
    cpaAtRequiredSpend: ReachableNumber;
    peakPossibleProfit: number;
  };
  forTargetPayback: {
    requiredRepeatRate: ReachableNumber;
    requiredCpa: number;
  };
}

export type SensitivityDriverId =
  | "cpa"
  | "returnRate"
  | "landedCogs"
  | "listPrice"
  | "shippingActual"
  | "repeatRate";

export interface TornadoDriver {
  id: SensitivityDriverId;
  baseCm3OrProfit: number;
  lowProfit: number;
  highProfit: number;
  lowDelta: number;
  highDelta: number;
  swing: number;
}

export type InsightSeverity = "info" | "warn" | "critical" | "positive";

export interface EcommerceInsight {
  id:
    | "negativeCm2"
    | "negativeCm3"
    | "highReturnDrag"
    | "freeShippingTrap"
    | "highCodRto"
    | "merMaskingPaid"
    | "aboveOptimalSpend"
    | "workingCapitalCrunch"
    | "ltvCacHealthy"
    | "ltvCacWeak"
    | "vatMarginIllusion"
    | "gatewayNonRefund"
    | "zeroCpaWarning"
    | "funnelBelowBeCvr";
  severity: InsightSeverity;
  params: Record<string, string | number>;
}

export interface ValidationIssue {
  field: keyof EcommerceInput | "general";
  code: string;
  severity: "error" | "warn";
}

export interface FullEcommerceAnalysis {
  input: EcommerceInput;
  economics: OrderEconomics;
  breakeven: BreakEvenMetrics;
  fatigue: FatigueAnalysis;
  cohort: CohortLtvResult;
  solvers: GoalSolversResult;
  tornado: TornadoDriver[];
  insights: EcommerceInsight[];
  issues: ValidationIssue[];
}
