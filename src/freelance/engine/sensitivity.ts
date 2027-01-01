import type { FreelanceInput, RevenueWaterfall, TornadoItem } from "./types";
import { computeTimeAllocation } from "./time";
import {
  computeAnnualOverhead,
  computeWaterfallFromRevenue,
  solveBusinessProfitFromTargetNet,
  solveRevenueFromBusinessProfit,
} from "./waterfall";

function getMetricValue(
  input: FreelanceInput,
  metric: "hourly" | "net",
  overheadDelta = 0
): number {
  const time = computeTimeAllocation(input);
  const Hb = time.billableHours;
  const O = Math.max(0, computeAnnualOverhead(input) + overheadDelta);

  let waterfall: RevenueWaterfall;
  if (input.mode === "reverse") {
    const targetNet = Math.max(0, input.targetNetIncome);
    const bSolved = solveBusinessProfitFromTargetNet(targetNet, input);
    const b = bSolved.status === "OK" ? bSolved.value : 0;
    const requiredR = solveRevenueFromBusinessProfit(b, O, input);
    waterfall = computeWaterfallFromRevenue(requiredR, input, Hb);
  } else {
    let hourlyRate = input.forwardHourlyRate;
    if (input.forwardBasis === "project") {
      const estHours = Math.max(0.1, input.forwardProjectHours);
      hourlyRate = Math.max(0, input.forwardProjectFee) / estHours;
    }
    const R = Math.max(0, hourlyRate) * Hb;
    waterfall = computeWaterfallFromRevenue(R, input, Hb);
  }

  if (metric === "hourly") {
    return Hb > 0 ? waterfall.invoicedRevenue / Hb : 0;
  }
  return waterfall.netTakeHome;
}

export function computeTornadoSensitivity(
  input: FreelanceInput,
  metric: "hourly" | "net" = "hourly"
): TornadoItem[] {
  const baseValue = getMetricValue(input, metric);

  // 1. Hours per week (35 vs 45)
  const lowHoursInput: FreelanceInput = { ...input, hoursPerWeek: 35 };
  const highHoursInput: FreelanceInput = { ...input, hoursPerWeek: 45 };
  const valLowHours = getMetricValue(lowHoursInput, metric);
  const valHighHours = getMetricValue(highHoursInput, metric);

  // 2. Utilization (x0.9 vs x1.1)
  const currentUtil = 1 - input.nonBillablePct / 100;
  const utilLow = Math.max(0.1, currentUtil * 0.9);
  const utilHigh = Math.min(0.95, currentUtil * 1.1);
  const lowUtilInput: FreelanceInput = { ...input, nonBillablePct: (1 - utilLow) * 100 };
  const highUtilInput: FreelanceInput = { ...input, nonBillablePct: (1 - utilHigh) * 100 };
  const valLowUtil = getMetricValue(lowUtilInput, metric);
  const valHighUtil = getMetricValue(highUtilInput, metric);

  // 3. Income Tax Effective Rate (+5 pp vs -5 pp)
  const taxLowInput: FreelanceInput = {
    ...input,
    incomeTaxEffectivePct: Math.min(60, input.incomeTaxEffectivePct + 5),
  };
  const taxHighInput: FreelanceInput = {
    ...input,
    incomeTaxEffectivePct: Math.max(0, input.incomeTaxEffectivePct - 5),
  };
  const valTaxPlus5 = getMetricValue(taxLowInput, metric);
  const valTaxMinus5 = getMetricValue(taxHighInput, metric);

  // 4. Vacation Weeks (6 vs 2 weeks)
  const vacHighWeeksInput: FreelanceInput = {
    ...input,
    vacationWeeks: input.vacationWeeks + 2,
  };
  const vacLowWeeksInput: FreelanceInput = {
    ...input,
    vacationWeeks: Math.max(0, input.vacationWeeks - 2),
  };
  const valVacPlus2 = getMetricValue(vacHighWeeksInput, metric);
  const valVacMinus2 = getMetricValue(vacLowWeeksInput, metric);

  // 5. Overhead (+500/mo vs -500/mo -> +/- 6,000/yr)
  const valOverheadPlus = getMetricValue(input, metric, 500 * 12);
  const valOverheadMinus = getMetricValue(input, metric, -500 * 12);

  // 6. Platform Fee (+5 pp vs 0%)
  const platformHighInput: FreelanceInput = {
    ...input,
    platformFeePct: Math.min(40, input.platformFeePct + 5),
  };
  const platformLowInput: FreelanceInput = {
    ...input,
    platformFeePct: Math.max(0, input.platformFeePct - 5),
  };
  const valPlatformPlus = getMetricValue(platformHighInput, metric);
  const valPlatformMinus = getMetricValue(platformLowInput, metric);

  const rawDrivers: TornadoItem[] = [
    {
      id: "hoursPerWeek",
      nameKey: "driverHoursPerWeek",
      lowParam: "35 h/wk",
      highParam: "45 h/wk",
      lowValue: valLowHours,
      highValue: valHighHours,
      swing: Math.abs(valLowHours - valHighHours),
      baseValue,
    },
    {
      id: "utilization",
      nameKey: "driverUtilization",
      lowParam: "−10% rel",
      highParam: "+10% rel",
      lowValue: valLowUtil,
      highValue: valHighUtil,
      swing: Math.abs(valLowUtil - valHighUtil),
      baseValue,
    },
    {
      id: "incomeTax",
      nameKey: "driverIncomeTax",
      lowParam: "+5 pp",
      highParam: "−5 pp",
      lowValue: valTaxPlus5,
      highValue: valTaxMinus5,
      swing: Math.abs(valTaxPlus5 - valTaxMinus5),
      baseValue,
    },
    {
      id: "vacationWeeks",
      nameKey: "driverVacation",
      lowParam: "+2 wks",
      highParam: "−2 wks",
      lowValue: valVacPlus2,
      highValue: valVacMinus2,
      swing: Math.abs(valVacPlus2 - valVacMinus2),
      baseValue,
    },
    {
      id: "monthlyOverhead",
      nameKey: "driverOverhead",
      lowParam: "+500/mo",
      highParam: "−500/mo",
      lowValue: valOverheadPlus,
      highValue: valOverheadMinus,
      swing: Math.abs(valOverheadPlus - valOverheadMinus),
      baseValue,
    },
    {
      id: "platformFee",
      nameKey: "driverPlatformFee",
      lowParam: "+5 pp",
      highParam: "0%",
      lowValue: valPlatformPlus,
      highValue: valPlatformMinus,
      swing: Math.abs(valPlatformPlus - valPlatformMinus),
      baseValue,
    },
  ];

  // Sort descending by swing
  return rawDrivers.sort((a, b) => b.swing - a.swing);
}
