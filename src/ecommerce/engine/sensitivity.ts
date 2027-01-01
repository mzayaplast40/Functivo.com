import { computeOrderEconomics } from "./economics";
import { computeBreakEvenMetrics } from "./breakeven";
import type {
  EcommerceInput,
  SensitivityDriverId,
  TornadoDriver,
} from "./types";

function computeMonthlyProfit(input: EcommerceInput): number {
  const econ = computeOrderEconomics(input);
  const be = computeBreakEvenMetrics(input, econ);
  return be.monthlySteadyStateProfit;
}

export function computeTornadoSensitivity(
  input: EcommerceInput,
  pctSwing = 0.15
): TornadoDriver[] {
  const baseProfit = computeMonthlyProfit(input);

  const specs: Array<{
    id: SensitivityDriverId;
    makeLow: (x: EcommerceInput) => EcommerceInput;
    makeHigh: (x: EcommerceInput) => EcommerceInput;
  }> = [
    {
      id: "cpa",
      makeLow: (x) =>
        x.cpaMode === "funnel"
          ? { ...x, cpc: Math.max(0, x.cpc * (1 - pctSwing)) }
          : { ...x, directCpa: Math.max(0, x.directCpa * (1 - pctSwing)) },
      makeHigh: (x) =>
        x.cpaMode === "funnel"
          ? { ...x, cpc: x.cpc * (1 + pctSwing) }
          : { ...x, directCpa: x.directCpa * (1 + pctSwing) },
    },
    {
      id: "returnRate",
      makeLow: (x) => ({
        ...x,
        returnRate: Math.max(0, x.returnRate * (1 - pctSwing)),
      }),
      makeHigh: (x) => ({
        ...x,
        returnRate: Math.min(0.99, x.returnRate * (1 + pctSwing)),
      }),
    },
    {
      id: "landedCogs",
      makeLow: (x) => ({
        ...x,
        landedCogs: Math.max(0, x.landedCogs * (1 - pctSwing)),
      }),
      makeHigh: (x) => ({
        ...x,
        landedCogs: x.landedCogs * (1 + pctSwing),
      }),
    },
    {
      id: "listPrice",
      makeLow: (x) => ({
        ...x,
        listPrice: Math.max(0.01, x.listPrice * (1 - pctSwing)),
      }),
      makeHigh: (x) => ({
        ...x,
        listPrice: x.listPrice * (1 + pctSwing),
      }),
    },
    {
      id: "shippingActual",
      makeLow: (x) => ({
        ...x,
        shippingActual: Math.max(0, x.shippingActual * (1 - pctSwing)),
      }),
      makeHigh: (x) => ({
        ...x,
        shippingActual: x.shippingActual * (1 + pctSwing),
      }),
    },
    {
      id: "repeatRate",
      makeLow: (x) => ({
        ...x,
        repeatRate: Math.max(0, x.repeatRate * (1 - pctSwing)),
      }),
      makeHigh: (x) => ({
        ...x,
        repeatRate: Math.min(1, x.repeatRate * (1 + pctSwing)),
      }),
    },
  ];

  return specs
    .map((spec) => {
      const lowProfit = computeMonthlyProfit(spec.makeLow(input));
      const highProfit = computeMonthlyProfit(spec.makeHigh(input));
      return {
        id: spec.id,
        baseCm3OrProfit: baseProfit,
        lowProfit,
        highProfit,
        lowDelta: lowProfit - baseProfit,
        highDelta: highProfit - baseProfit,
        swing: Math.abs(highProfit - lowProfit),
      };
    })
    .sort((a, b) => b.swing - a.swing);
}
