import { AVG_DAYS_PER_MONTH } from "./constants";
import { resolveRepeatOrderMargin } from "./breakeven";
import type {
  BreakEvenMetrics,
  CohortLtvResult,
  CohortMonthRow,
  EcommerceInput,
  OrderEconomics,
  ReachableNumber,
} from "./types";

export function computeRepeatWeights(lambda: number): number[] {
  const safeLambda = Math.min(0.99, Math.max(0.01, lambda));
  const raw: number[] = [];
  let sum = 0;
  for (let k = 1; k <= 11; k++) {
    const val = Math.pow(safeLambda, k - 1);
    raw.push(val);
    sum += val;
  }
  return raw.map((v) => (sum > 0 ? v / sum : 1 / 11));
}

export function computeCohortAndLtv(
  input: EcommerceInput,
  econ: OrderEconomics,
  be: BreakEvenMetrics
): CohortLtvResult {
  const weights = computeRepeatWeights(input.repeatDecayLambda);
  const e = input.repeatRate * input.avgRepeatOrders;
  const mRep = resolveRepeatOrderMargin(input, econ);
  const repeatDeltaPerOrder = mRep - econ.cm2;

  const numMonths = 12;
  const newPaidArr: number[] = [];
  const newOrgArr: number[] = [];
  const repeatArr: number[] = [];
  const totalArr: number[] = [];
  const paidCpaArr: number[] = [];

  for (let m = 1; m <= numMonths; m++) {
    const cpaM =
      econ.effectivePaidCpa * Math.pow(1 + input.cpaDriftMonthly, m - 1);
    const nM =
      input.monthlyAdSpend > 0 && cpaM > 0 ? input.monthlyAdSpend / cpaM : 0;
    const oM = be.monthlyOrganicOrders;

    let repM = 0;
    for (let j = 1; j < m; j++) {
      const k = m - j;
      if (k >= 1 && k <= 11) {
        const cohortFirstOrders = newPaidArr[j - 1] + newOrgArr[j - 1];
        repM += cohortFirstOrders * e * weights[k - 1];
      }
    }

    paidCpaArr.push(cpaM);
    newPaidArr.push(nM);
    newOrgArr.push(oM);
    repeatArr.push(repM);
    totalArr.push(nM + oM + repM);
  }

  const lead = input.restockLeadMonths;
  const payoutLag = input.payoutLagMonths;
  const netSettlementPerOrder =
    econ.netRevenue - econ.paymentAndCodFee - econ.commissionCost;
  const varOpsPerOrder =
    econ.fulfillmentCost + econ.shippingActualCost + econ.reverseLogisticsCost;

  let initialInventoryOutflow = 0;
  for (let i = 1; i <= lead; i++) {
    const idx = Math.min(numMonths - 1, i - 1);
    initialInventoryOutflow += econ.expectedCogs * totalArr[idx];
  }

  const rows: CohortMonthRow[] = [];
  let cumulativeCashFlow = 0;
  let maxWorkingCapitalTrough = 0;
  let troughMonth = 0;

  for (let m = 1; m <= numMonths; m++) {
    const tM = totalArr[m - 1];
    const repM = repeatArr[m - 1];

    const payoutSrcIdx = m - 1 - payoutLag;
    const cashInflow =
      payoutSrcIdx >= 0
        ? totalArr[payoutSrcIdx] * netSettlementPerOrder +
          repeatArr[payoutSrcIdx] * repeatDeltaPerOrder
        : 0;

    const restockIdx = Math.min(numMonths - 1, m - 1 + lead);
    const cogsOutflow = econ.expectedCogs * totalArr[restockIdx];
    const initInv = m === 1 ? initialInventoryOutflow : 0;
    const variableOpsOutflow = tM * varOpsPerOrder;

    const netCashFlow =
      cashInflow -
      variableOpsOutflow -
      cogsOutflow -
      initInv -
      input.monthlyAdSpend -
      input.fixedMonthlyOverhead;

    cumulativeCashFlow += netCashFlow;
    if (cumulativeCashFlow < maxWorkingCapitalTrough) {
      maxWorkingCapitalTrough = cumulativeCashFlow;
      troughMonth = m;
    }

    rows.push({
      month: m,
      paidCpa: paidCpaArr[m - 1],
      newPaidOrders: newPaidArr[m - 1],
      newOrganicOrders: newOrgArr[m - 1],
      repeatOrders: repM,
      totalOrders: tM,
      grossRevenue: tM * econ.grossTotal,
      netRevenue: tM * econ.netRevenue + repM * 0,
      cogsOutflow,
      initialInventoryOutflow: initInv,
      variableOpsOutflow,
      adSpend: input.monthlyAdSpend,
      fixedOverhead: input.fixedMonthlyOverhead,
      cashInflow,
      netCashFlow,
      cumulativeCashFlow,
      workingCapitalGap: Math.max(0, -cumulativeCashFlow),
    });
  }

  // Cash payback interpolation across cumulative cash curve
  let cashPaybackDays: ReachableNumber = {
    status: "UNREACHABLE",
    reason: "PAYBACK_EXCEEDS_12M",
  };
  let prevCum = 0;
  let wentNegative = false;
  for (let i = 0; i < rows.length; i++) {
    const cum = rows[i].cumulativeCashFlow;
    if (cum < 0) wentNegative = true;
    if (prevCum < 0 && cum >= 0) {
      const denom = cum - prevCum;
      const frac = denom > 1e-12 ? -prevCum / denom : 0;
      const exactMonths = i + frac;
      cashPaybackDays = {
        status: "OK",
        value: exactMonths * AVG_DAYS_PER_MONTH,
      };
      break;
    }
    prevCum = cum;
  }
  if (!wentNegative && rows.length > 0 && rows[0].cumulativeCashFlow >= 0) {
    cashPaybackDays = { status: "OK", value: 0 };
  }

  // Discounted & undiscounted 12-month LTV
  const deltaM = Math.pow(1 + Math.max(0, input.discountRateAnnual), 1 / 12) - 1;
  let ltv12Undiscounted = econ.cm2;
  let ltv12Discounted = econ.cm2;
  const cumLtvByK: number[] = [econ.cm2];

  for (let k = 1; k <= 11; k++) {
    const contrib = e * weights[k - 1] * mRep;
    ltv12Undiscounted += contrib;
    ltv12Discounted += contrib / Math.pow(1 + deltaM, k);
    cumLtvByK.push(cumLtvByK[k - 1] + contrib);
  }

  const ltvToPaidCac: ReachableNumber =
    econ.effectivePaidCpa > 0
      ? { status: "OK", value: ltv12Discounted / econ.effectivePaidCpa }
      : { status: "UNREACHABLE", reason: "ZERO_AD_SPEND" };

  const ltvToBlendedCac: ReachableNumber =
    econ.blendedCpa > 0
      ? { status: "OK", value: ltv12Discounted / econ.blendedCpa }
      : { status: "UNREACHABLE", reason: "ZERO_AD_SPEND" };

  // Customer CAC payback days
  let customerPaybackDays: ReachableNumber = {
    status: "UNREACHABLE",
    reason: "PAYBACK_EXCEEDS_12M",
  };
  if (econ.effectivePaidCpa <= 0) {
    customerPaybackDays = { status: "OK", value: 0 };
  } else {
    for (let k = 0; k <= 11; k++) {
      if (cumLtvByK[k] >= econ.effectivePaidCpa) {
        customerPaybackDays = { status: "OK", value: k * AVG_DAYS_PER_MONTH };
        break;
      }
    }
  }

  return {
    repeatMultiplierE: e,
    repeatOrderMarginDollars: mRep,
    weights,
    rows,
    ltv12Undiscounted,
    ltv12Discounted,
    ltvToPaidCac,
    ltvToBlendedCac,
    customerPaybackDays,
    cashPaybackDays,
    maxWorkingCapitalTrough,
    troughMonth,
    month12CumulativeCash: rows[rows.length - 1]?.cumulativeCashFlow ?? 0,
  };
}
