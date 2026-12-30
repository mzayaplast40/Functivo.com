/**
 * Pure TypeScript Electricity & Appliance Power Cost engine.
 * Supports multi-appliance lists, duty cycles, standby draw, tiered monthly tariffs (up to 5 tiers),
 * fixed monthly charges, VAT/tax, what-if efficient replacement payback, and CO2 emissions.
 */

import { roundDecimal } from "./percentMath";

export const DEFAULT_BILLING_DAYS = 30.44; // Average month (365.25 / 12)

export interface ApplianceRowInput {
  id: string;
  name: string;
  powerValue: number;
  powerUnit: "W" | "kW";
  quantity: number;
  hoursPerDay: number;
  daysPerWeek: number;
  dutyCyclePct: number;
  standbyWatts: number;
  standbyHoursPerDay: number;
}

export interface TariffTierInput {
  id: string;
  /** Upper cumulative threshold in kWh for this bracket (null/Infinity = unlimited top bracket). */
  upToKwh: number | null;
  pricePerKwh: number;
}

export interface ElectricityEstimateInput {
  appliances: readonly ApplianceRowInput[];
  pricingMode: "flat" | "tiered";
  flatRatePerKwh: number;
  tiers: readonly TariffTierInput[];
  fixedMonthlyCharge: number;
  taxRatePct: number;
  billingDays: number;
  co2KgPerKwh: number;
}

export interface ComputedApplianceRow {
  id: string;
  name: string;
  watts: number;
  activeKwhPerDay: number;
  standbyKwhPerDay: number;
  totalKwhPerDay: number;
  billingKwh: number;
  yearlyKwh: number;
  dailyCost: number;
  billingCost: number;
  yearlyCost: number;
  standbyYearlyKwh: number;
  standbyYearlyCost: number;
  sharePct: number;
}

export interface TierBreakdownRow {
  tierIndex: number;
  fromKwh: number;
  toKwh: number | null;
  kwhInTier: number;
  rate: number;
  cost: number;
}

export interface ElectricityEstimateOutput {
  valid: boolean;
  error?: "noAppliances" | "invalidInput";
  dailyKwh: number;
  weeklyKwh: number;
  billingKwh: number;
  yearlyKwh: number;
  standbyYearlyKwh: number;
  standbyYearlyCost: number;
  dailyEnergyCost: number;
  weeklyEnergyCost: number;
  billingEnergyCost: number;
  fixedMonthlyCharge: number;
  taxAmount: number;
  billingTotalWithExtras: number;
  yearlyTotalWithExtras: number;
  effectiveBlendedRate: number;
  yearlyCo2Kg: number;
  appliances: ComputedApplianceRow[];
  tierBreakdown: TierBreakdownRow[];
}

export function applyTieredMonthlyTariff(
  monthlyKwh: number,
  tiers: readonly TariffTierInput[]
): { energyCost: number; breakdown: TierBreakdownRow[] } {
  const safeKwh = Math.max(0, Number.isFinite(monthlyKwh) ? monthlyKwh : 0);
  if (tiers.length === 0) {
    return { energyCost: 0, breakdown: [] };
  }

  // Sort finite thresholds ascending, keeping unlimited brackets (null/Infinity) last
  const sorted = [...tiers].slice(0, 5).sort((a, b) => {
    const aCap = a.upToKwh !== null && Number.isFinite(a.upToKwh) ? a.upToKwh : Infinity;
    const bCap = b.upToKwh !== null && Number.isFinite(b.upToKwh) ? b.upToKwh : Infinity;
    return aCap - bCap;
  });

  let prevCap = 0;
  let remaining = safeKwh;
  let energyCost = 0;
  const breakdown: TierBreakdownRow[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const tier = sorted[i];
    const rate = Math.max(0, Number.isFinite(tier.pricePerKwh) ? tier.pricePerKwh : 0);
    const rawCap =
      tier.upToKwh !== null && Number.isFinite(tier.upToKwh) && tier.upToKwh > 0
        ? tier.upToKwh
        : Infinity;

    const isLast = i === sorted.length - 1;
    const effectiveCap = isLast ? Infinity : Math.max(prevCap, rawCap);
    const span = effectiveCap === Infinity ? Infinity : Math.max(0, effectiveCap - prevCap);
    const kwhInTier = Math.max(0, Math.min(remaining, span));
    const cost = kwhInTier * rate;

    energyCost += cost;
    remaining = Math.max(0, remaining - kwhInTier);

    breakdown.push({
      tierIndex: i + 1,
      fromKwh: prevCap,
      toKwh: effectiveCap === Infinity ? null : effectiveCap,
      kwhInTier: roundDecimal(kwhInTier, 3),
      rate,
      cost: roundDecimal(cost, 4),
    });

    if (effectiveCap !== Infinity) {
      prevCap = effectiveCap;
    }
  }

  return { energyCost, breakdown };
}

export function calculateElectricityEstimate(
  input: ElectricityEstimateInput
): ElectricityEstimateOutput {
  if (!input.appliances || input.appliances.length === 0) {
    return {
      valid: false,
      error: "noAppliances",
      dailyKwh: 0,
      weeklyKwh: 0,
      billingKwh: 0,
      yearlyKwh: 0,
      standbyYearlyKwh: 0,
      standbyYearlyCost: 0,
      dailyEnergyCost: 0,
      weeklyEnergyCost: 0,
      billingEnergyCost: 0,
      fixedMonthlyCharge: 0,
      taxAmount: 0,
      billingTotalWithExtras: 0,
      yearlyTotalWithExtras: 0,
      effectiveBlendedRate: 0,
      yearlyCo2Kg: 0,
      appliances: [],
      tierBreakdown: [],
    };
  }

  const billingDays =
    Number.isFinite(input.billingDays) && input.billingDays > 0
      ? Math.min(366, input.billingDays)
      : DEFAULT_BILLING_DAYS;
  const flatRate =
    Number.isFinite(input.flatRatePerKwh) && input.flatRatePerKwh >= 0
      ? input.flatRatePerKwh
      : 0;
  const fixedCharge =
    Number.isFinite(input.fixedMonthlyCharge) && input.fixedMonthlyCharge >= 0
      ? input.fixedMonthlyCharge
      : 0;
  const taxPct =
    Number.isFinite(input.taxRatePct) && input.taxRatePct >= 0
      ? Math.min(100, input.taxRatePct)
      : 0;
  const co2Factor =
    Number.isFinite(input.co2KgPerKwh) && input.co2KgPerKwh >= 0
      ? input.co2KgPerKwh
      : 0.47;

  let totalDailyKwh = 0;
  let totalStandbyYearlyKwh = 0;

  const rawRows: Omit<
    ComputedApplianceRow,
    "dailyCost" | "billingCost" | "yearlyCost" | "standbyYearlyCost" | "sharePct"
  >[] = [];

  for (const row of input.appliances) {
    const rawPower = Number.isFinite(row.powerValue) && row.powerValue >= 0 ? row.powerValue : 0;
    const watts = row.powerUnit === "kW" ? rawPower * 1000 : rawPower;
    const qty = Number.isFinite(row.quantity) && row.quantity > 0 ? Math.floor(row.quantity) : 0;
    const hours =
      Number.isFinite(row.hoursPerDay) && row.hoursPerDay >= 0
        ? Math.min(24, row.hoursPerDay)
        : 0;
    const days =
      Number.isFinite(row.daysPerWeek) && row.daysPerWeek >= 0
        ? Math.min(7, row.daysPerWeek)
        : 0;
    const duty =
      Number.isFinite(row.dutyCyclePct) && row.dutyCyclePct >= 0
        ? Math.min(100, row.dutyCyclePct)
        : 100;
    const standbyW =
      Number.isFinite(row.standbyWatts) && row.standbyWatts >= 0 ? row.standbyWatts : 0;
    const standbyHrs =
      Number.isFinite(row.standbyHoursPerDay) && row.standbyHoursPerDay >= 0
        ? Math.min(24, row.standbyHoursPerDay)
        : 0;

    // Active energy: (W * qty * duty/100 * hours/day) / 1000 * (days/week / 7)
    const activeKwhPerDay = ((watts * qty * (duty / 100) * hours) / 1000) * (days / 7);
    // Standby energy: (standbyW * qty * standbyHours) / 1000 every day
    const standbyKwhPerDay = (standbyW * qty * standbyHrs) / 1000;
    const rowDailyKwh = activeKwhPerDay + standbyKwhPerDay;
    const rowBillingKwh = rowDailyKwh * billingDays;
    const rowYearlyKwh = rowDailyKwh * 365;
    const rowStandbyYearlyKwh = standbyKwhPerDay * 365;

    totalDailyKwh += rowDailyKwh;
    totalStandbyYearlyKwh += rowStandbyYearlyKwh;

    rawRows.push({
      id: row.id,
      name: row.name,
      watts,
      activeKwhPerDay,
      standbyKwhPerDay,
      totalKwhPerDay: rowDailyKwh,
      billingKwh: rowBillingKwh,
      yearlyKwh: rowYearlyKwh,
      standbyYearlyKwh: rowStandbyYearlyKwh,
    });
  }

  const weeklyKwh = totalDailyKwh * 7;
  const billingKwh = totalDailyKwh * billingDays;
  const yearlyKwh = totalDailyKwh * 365;

  let billingEnergyCost = 0;
  let tierBreakdown: TierBreakdownRow[] = [];

  if (input.pricingMode === "tiered" && input.tiers.length > 0) {
    const tiered = applyTieredMonthlyTariff(billingKwh, input.tiers);
    billingEnergyCost = tiered.energyCost;
    tierBreakdown = tiered.breakdown;
  } else {
    billingEnergyCost = billingKwh * flatRate;
  }

  const effectiveBlendedRate = billingKwh > 0 ? billingEnergyCost / billingKwh : flatRate;
  const dailyEnergyCost = totalDailyKwh * effectiveBlendedRate;
  const weeklyEnergyCost = weeklyKwh * effectiveBlendedRate;

  const subtotalBilling = billingEnergyCost + fixedCharge;
  // VAT / Tax calculation (add VAT on energy + fixed charge)
  const taxAmount = subtotalBilling * (taxPct / 100);
  const billingTotalWithExtras = subtotalBilling + taxAmount;

  const periodsPerYear = 365 / billingDays;
  const yearlyTotalWithExtras = billingTotalWithExtras * periodsPerYear;
  const standbyYearlyCost = totalStandbyYearlyKwh * effectiveBlendedRate;

  const computedRows: ComputedApplianceRow[] = rawRows
    .map((r) => {
      const sharePct = totalDailyKwh > 0 ? (r.totalKwhPerDay / totalDailyKwh) * 100 : 0;
      return {
        ...r,
        dailyCost: r.totalKwhPerDay * effectiveBlendedRate,
        billingCost: r.billingKwh * effectiveBlendedRate,
        yearlyCost: r.yearlyKwh * effectiveBlendedRate,
        standbyYearlyCost: r.standbyYearlyKwh * effectiveBlendedRate,
        sharePct,
      };
    })
    .sort((a, b) => b.totalKwhPerDay - a.totalKwhPerDay);

  return {
    valid: true,
    dailyKwh: roundDecimal(totalDailyKwh, 4),
    weeklyKwh: roundDecimal(weeklyKwh, 4),
    billingKwh: roundDecimal(billingKwh, 3),
    yearlyKwh: roundDecimal(yearlyKwh, 3),
    standbyYearlyKwh: roundDecimal(totalStandbyYearlyKwh, 3),
    standbyYearlyCost: roundDecimal(standbyYearlyCost, 2),
    dailyEnergyCost: roundDecimal(dailyEnergyCost, 4),
    weeklyEnergyCost: roundDecimal(weeklyEnergyCost, 4),
    billingEnergyCost: roundDecimal(billingEnergyCost, 2),
    fixedMonthlyCharge: roundDecimal(fixedCharge, 2),
    taxAmount: roundDecimal(taxAmount, 2),
    billingTotalWithExtras: roundDecimal(billingTotalWithExtras, 2),
    yearlyTotalWithExtras: roundDecimal(yearlyTotalWithExtras, 2),
    effectiveBlendedRate: roundDecimal(effectiveBlendedRate, 4),
    yearlyCo2Kg: roundDecimal(yearlyKwh * co2Factor, 1),
    appliances: computedRows,
    tierBreakdown,
  };
}

export interface WhatIfReplacementResult {
  oldYearlyKwh: number;
  newYearlyKwh: number;
  yearlyKwhSaved: number;
  yearlyMoneySaved: number;
  paybackYears: number | null;
  paybackMonths: number | null;
  co2SavedKgPerYear: number;
}

export function calculateWhatIfUpgrade(params: {
  oldWatts: number;
  newWatts: number;
  quantity: number;
  hoursPerDay: number;
  daysPerWeek: number;
  dutyCyclePct: number;
  ratePerKwh: number;
  upgradeCost: number;
  co2KgPerKwh: number;
}): WhatIfReplacementResult {
  const qty = Math.max(1, Math.floor(params.quantity));
  const duty = Math.max(0, Math.min(100, params.dutyCyclePct)) / 100;
  const hrs = Math.max(0, Math.min(24, params.hoursPerDay));
  const days = Math.max(0, Math.min(7, params.daysPerWeek));
  const rate = Math.max(0, params.ratePerKwh);

  const oldDailyKwh = ((Math.max(0, params.oldWatts) * qty * duty * hrs) / 1000) * (days / 7);
  const newDailyKwh = ((Math.max(0, params.newWatts) * qty * duty * hrs) / 1000) * (days / 7);

  const oldYearlyKwh = oldDailyKwh * 365;
  const newYearlyKwh = newDailyKwh * 365;
  const yearlyKwhSaved = oldYearlyKwh - newYearlyKwh;
  const yearlyMoneySaved = yearlyKwhSaved * rate;
  const cost = Math.max(0, params.upgradeCost);

  const paybackYears = yearlyMoneySaved > 0 && cost > 0 ? cost / yearlyMoneySaved : null;
  const paybackMonths = paybackYears !== null ? paybackYears * 12 : null;

  return {
    oldYearlyKwh: roundDecimal(oldYearlyKwh, 2),
    newYearlyKwh: roundDecimal(newYearlyKwh, 2),
    yearlyKwhSaved: roundDecimal(yearlyKwhSaved, 2),
    yearlyMoneySaved: roundDecimal(yearlyMoneySaved, 2),
    paybackYears: paybackYears !== null ? roundDecimal(paybackYears, 2) : null,
    paybackMonths: paybackMonths !== null ? roundDecimal(paybackMonths, 1) : null,
    co2SavedKgPerYear: roundDecimal(yearlyKwhSaved * Math.max(0, params.co2KgPerKwh), 1),
  };
}

export function serializeElectricityCsv(rows: readonly ComputedApplianceRow[]): string {
  const header = "Appliance,Watts,kWh/Day,kWh/Period,kWh/Year,Cost/Period,Cost/Year,Share%";
  const body = rows.map(
    (r) =>
      `"${r.name.replace(/"/g, '""')}",${r.watts},${roundDecimal(r.totalKwhPerDay, 3)},${roundDecimal(
        r.billingKwh,
        2
      )},${roundDecimal(r.yearlyKwh, 1)},${roundDecimal(r.billingCost, 2)},${roundDecimal(
        r.yearlyCost,
        2
      )},${roundDecimal(r.sharePct, 1)}`
  );
  return [header, ...body].join("\n");
}
