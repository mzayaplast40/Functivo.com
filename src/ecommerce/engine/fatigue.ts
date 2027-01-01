import type {
  BreakEvenMetrics,
  EcommerceInput,
  FatigueAnalysis,
  FatigueCurvePoint,
  OrderEconomics,
  ReachableNumber,
} from "./types";

export function evaluateAtSpend(
  spend: number,
  s0: number,
  cpa0: number,
  theta: number,
  organicOrders: number,
  cm2: number,
  fixedOverhead: number,
  grossTotal: number
): FatigueCurvePoint {
  const s = Math.max(0, spend);
  if (s <= 0 || cpa0 <= 0) {
    const paidOrders = 0;
    const totalOrders = organicOrders;
    return {
      spend: 0,
      cpa: cpa0,
      marginalCpa: theta < 1 ? cpa0 / Math.max(1e-6, 1 - theta) : cpa0,
      paidOrders,
      totalOrders,
      grossRoas: cpa0 > 0 ? grossTotal / cpa0 : 0,
      monthlyProfit: organicOrders * cm2 - fixedOverhead,
    };
  }

  const refS = s0 > 0 ? s0 : s;
  const q0 = refS / cpa0;
  const ratio = s / refS;

  const cpa = theta === 0 ? cpa0 : cpa0 * Math.pow(ratio, theta);
  const paidOrders = theta === 0 ? s / cpa0 : q0 * Math.pow(ratio, 1 - theta);
  const marginalCpa = cpa / Math.max(1e-6, 1 - theta);
  const totalOrders = paidOrders + organicOrders;
  const monthlyProfit = totalOrders * cm2 - s - fixedOverhead;
  const grossRoas = cpa > 0 ? grossTotal / cpa : 0;

  return {
    spend: s,
    cpa,
    marginalCpa,
    paidOrders,
    totalOrders,
    grossRoas,
    monthlyProfit,
  };
}

export function computeFatigueAnalysis(
  input: EcommerceInput,
  econ: OrderEconomics,
  be: BreakEvenMetrics
): FatigueAnalysis {
  const theta = input.adFatigueTheta;
  const s0 = input.monthlyAdSpend;
  const cpa0 = econ.effectivePaidCpa;
  const cm2 = econ.cm2;
  const f = input.fixedMonthlyOverhead;
  const organic = be.monthlyOrganicOrders;

  let optimalSpend = 0;
  if (theta > 0 && s0 > 0 && cpa0 > 0 && cm2 > 0) {
    const base = ((1 - theta) * cm2) / cpa0;
    if (base > 0) {
      optimalSpend = s0 * Math.pow(base, 1 / theta);
    }
  } else if (theta === 0 && cm2 > cpa0 && s0 > 0) {
    optimalSpend = s0;
  }

  const optEval = evaluateAtSpend(
    optimalSpend,
    s0,
    cpa0,
    theta,
    organic,
    cm2,
    f,
    econ.grossTotal
  );

  const curEval = evaluateAtSpend(
    s0,
    s0,
    cpa0,
    theta,
    organic,
    cm2,
    f,
    econ.grossTotal
  );

  // Solve upper break-even spend above S* where Profit(S) = 0
  let upperBreakEvenSpend: ReachableNumber = {
    status: "UNREACHABLE",
    reason: "NON_POSITIVE_CM2",
  };

  if (theta > 0 && s0 > 0 && cpa0 > 0 && optEval.monthlyProfit > 0) {
    let lo = optimalSpend;
    let hi = Math.max(optimalSpend * 2, s0 * 4, 1000);
    for (let i = 0; i < 40; i++) {
      const pHi = evaluateAtSpend(
        hi,
        s0,
        cpa0,
        theta,
        organic,
        cm2,
        f,
        econ.grossTotal
      ).monthlyProfit;
      if (pHi <= 0) break;
      hi *= 2;
      if (hi > 1e10) break;
    }
    const pHiEnd = evaluateAtSpend(
      hi,
      s0,
      cpa0,
      theta,
      organic,
      cm2,
      f,
      econ.grossTotal
    ).monthlyProfit;
    if (pHiEnd <= 0) {
      for (let iter = 0; iter < 100; iter++) {
        const mid = 0.5 * (lo + hi);
        const pMid = evaluateAtSpend(
          mid,
          s0,
          cpa0,
          theta,
          organic,
          cm2,
          f,
          econ.grossTotal
        ).monthlyProfit;
        if (pMid > 0) lo = mid;
        else hi = mid;
        if (hi - lo <= Math.max(0.01, 1e-8 * mid)) break;
      }
      upperBreakEvenSpend = { status: "OK", value: 0.5 * (lo + hi) };
    }
  } else if (theta === 0) {
    upperBreakEvenSpend = {
      status: "UNREACHABLE",
      reason: "NON_POSITIVE_CM3",
    };
  }

  const maxPlotSpend = Math.max(
    s0 * 2.4,
    optimalSpend * 1.6,
    upperBreakEvenSpend.status === "OK" ? upperBreakEvenSpend.value * 1.1 : 0,
    5000
  );

  const rawSpends = new Set<number>();
  const steps = 28;
  for (let i = 1; i <= steps; i++) {
    rawSpends.add((maxPlotSpend * i) / steps);
  }
  if (s0 > 0) rawSpends.add(s0);
  if (optimalSpend > 0) rawSpends.add(optimalSpend);

  const sortedSpends = Array.from(rawSpends)
    .filter((v) => Number.isFinite(v) && v > 0)
    .sort((a, b) => a - b);

  const curve: FatigueCurvePoint[] = sortedSpends.map((sp) => {
    const pt = evaluateAtSpend(sp, s0, cpa0, theta, organic, cm2, f, econ.grossTotal);
    return {
      ...pt,
      isOptimal: optimalSpend > 0 && Math.abs(sp - optimalSpend) < 1e-6,
    };
  });

  return {
    theta,
    optimalSpend,
    optimalProfit: optEval.monthlyProfit,
    optimalCpa: optEval.cpa,
    optimalGrossRoas: optEval.grossRoas,
    upperBreakEvenSpend,
    currentMarginalCpa: curEval.marginalCpa,
    curve,
  };
}
