import { SolarPvInput, SolarLossBudgetInput } from "@/lib/expansion/solarPvConfig";

export interface MonthlyProductionPoint {
  monthIndex: number;
  monthName: string;
  psh: number;
  consumptionKwh: number;
  productionKwh: number;
  surplusDeficitKwh: number;
}

export interface CashFlowYearPoint {
  year: number;
  productionKwh: number;
  savings: number;
  omCost: number;
  netCashFlow: number;
  cumulativeCashFlow: number;
}

export interface SolarPvResult {
  ok: boolean;
  errors: string[];
  dailyConsumptionKwh: number;
  annualConsumptionKwh: number;
  effectivePr: number;
  requiredKwP: number;
  panelCount: number;
  installedKwP: number;
  requiredAreaM2: number;
  inverterSizeKwAc: number;
  annualProductionYear1Kwh: number;
  specificYieldKwhPerKwP: number;
  capacityFactorPct: number;
  offsetAchievedPct: number;
  // Battery / off-grid
  batteryUsableWh: number;
  batteryNominalWh: number;
  batteryAhAtVoltage: number;
  chargeControllerAmps: number;
  // Economics
  grossCost: number;
  netCost: number;
  year1Savings: number;
  simplePaybackYears: number | null;
  npv: number;
  irrPct: number | null;
  lcoePerKwh: number;
  lifetimeCo2AvoidedKg: number;
  monthlyTable: MonthlyProductionPoint[];
  cashFlowTable: CashFlowYearPoint[];
  prLossBreakdown: { label: string; lossPct: number; multiplier: number }[];
}

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function calculateSolarPv(input: SolarPvInput): SolarPvResult {
  const errors: string[] = [];

  // 1. Compute Daily & Annual Consumption
  let baseDailyKwh = 30;
  if (input.energySourceMode === "monthlyBill") {
    const monthly = Math.max(0, input.monthlyBillKwh);
    baseDailyKwh = monthly / 30;
  } else if (input.energySourceMode === "dailyKwh") {
    baseDailyKwh = Math.max(0, input.dailyKwhInput);
  } else if (input.energySourceMode === "appliances") {
    const totalDailyWh = input.appliances.reduce(
      (acc, app) => acc + Math.max(0, app.watts) * Math.max(0, app.qty) * Math.max(0, app.hoursPerDay),
      0
    );
    baseDailyKwh = totalDailyWh / 1000;
  } else if (input.energySourceMode === "offsetTarget") {
    baseDailyKwh = Math.max(0, input.monthlyBillKwh) / 30;
  }

  const loadGrowth = 1 + Math.max(-50, input.futureLoadGrowthPct) / 100;
  const dailyConsumptionKwh = baseDailyKwh * loadGrowth;
  const offsetTarget = Math.max(10, Math.min(200, input.offsetTargetPct)) / 100;
  const targetDailyAcKwh = dailyConsumptionKwh * offsetTarget;
  const annualConsumptionKwh = dailyConsumptionKwh * 365;

  // 2. Determine PSH (Peak Sun Hours)
  let pshAnnualAverage = 5.0;
  let monthlyPshValues: number[] = [...input.monthlyPsh];
  if (monthlyPshValues.length !== 12) {
    monthlyPshValues = [4, 4.5, 5, 5.5, 6, 6.5, 6.5, 6, 5.5, 5, 4.5, 4];
  }

  if (input.pshMode === "direct") {
    pshAnnualAverage = Math.max(0.5, input.directPsh);
    monthlyPshValues = monthlyPshValues.map(() => pshAnnualAverage);
  } else {
    const sumPsh = monthlyPshValues.reduce((acc, val) => acc + Math.max(0.1, val), 0);
    pshAnnualAverage = sumPsh / 12;
  }

  // 3. Performance Ratio (PR) calculation
  let effectivePr = 0.75;
  const lossBreakdown: { label: string; lossPct: number; multiplier: number }[] = [];

  if (input.prMode === "direct") {
    effectivePr = Math.max(0.1, Math.min(1.0, input.directPr));
    lossBreakdown.push({ label: "Direct PR Mode", lossPct: (1 - effectivePr) * 100, multiplier: effectivePr });
  } else {
    const l: SolarLossBudgetInput = input.losses;
    const tempM = 1 - l.tempDeratingPct / 100;
    const soilM = 1 - l.soilingPct / 100;
    const shadeM = 1 - (l.shadingPct + Math.max(0, input.shadingLossPct)) / 100;
    const mismM = 1 - l.mismatchPct / 100;
    const dcM = 1 - l.dcWiringPct / 100;
    const invM = 1 - l.inverterLossPct / 100;
    const acM = 1 - l.acWiringPct / 100;
    const availM = l.availabilityPct / 100;
    const tiltM = 1 - Math.max(0, input.tiltOrientationLossPct) / 100;

    const netProd = tempM * soilM * shadeM * mismM * dcM * invM * acM * availM * tiltM;
    effectivePr = Math.max(0.2, Math.min(0.95, netProd));

    lossBreakdown.push(
      { label: "Temperature Derating", lossPct: l.tempDeratingPct, multiplier: tempM },
      { label: "Soiling & Dust", lossPct: l.soilingPct, multiplier: soilM },
      { label: "Shading & Horizon", lossPct: l.shadingPct + input.shadingLossPct, multiplier: shadeM },
      { label: "Module Mismatch", lossPct: l.mismatchPct, multiplier: mismM },
      { label: "DC Wiring Losses", lossPct: l.dcWiringPct, multiplier: dcM },
      { label: "Inverter Efficiency", lossPct: l.inverterLossPct, multiplier: invM },
      { label: "AC Wiring Losses", lossPct: l.acWiringPct, multiplier: acM },
      { label: "Tilt / Orientation Loss", lossPct: input.tiltOrientationLossPct, multiplier: tiltM }
    );
  }

  // 4. Required kWp sizing
  // Formula: kWp = Daily_AC_kWh / (PSH_annual_avg * PR)
  const effectivePshForSizing = pshAnnualAverage;
  const requiredKwP = effectivePshForSizing > 0 && effectivePr > 0
    ? targetDailyAcKwh / (effectivePshForSizing * effectivePr)
    : 1.0;

  const panelWp = Math.max(100, input.panelWp);
  const panelCount = Math.max(1, Math.ceil((requiredKwP * 1000) / panelWp));
  const installedKwP = (panelCount * panelWp) / 1000;

  // Tracker gain if applicable
  const trackerMultiplier = input.installType === "tracker" ? 1 + Math.max(0, input.trackerGainPct) / 100 : 1.0;

  // Roof Area calculation
  const panelAreaM2 = Math.max(0.5, input.panelWidthM) * Math.max(0.5, input.panelHeightM);
  const spacingFactor = 1.15; // 15% spacing buffer
  const requiredAreaM2 = panelCount * panelAreaM2 * spacingFactor;

  // Inverter AC size based on DC/AC ratio
  const dcAcRatio = Math.max(0.8, Math.min(2.0, input.dcAcRatio));
  const inverterSizeKwAc = installedKwP / dcAcRatio;

  // 5. Monthly & Annual Production Year 1
  let annualProductionYear1Kwh = 0;
  const monthlyTable: MonthlyProductionPoint[] = [];

  const daysInMonth = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  for (let m = 0; m < 12; m++) {
    const pshMonth = Math.max(0.1, monthlyPshValues[m]);
    const days = daysInMonth[m];
    const monthCons = dailyConsumptionKwh * days;
    const monthProd = installedKwP * pshMonth * days * effectivePr * trackerMultiplier;
    annualProductionYear1Kwh += monthProd;
    monthlyTable.push({
      monthIndex: m,
      monthName: MONTH_NAMES[m],
      psh: pshMonth,
      consumptionKwh: monthCons,
      productionKwh: monthProd,
      surplusDeficitKwh: monthProd - monthCons,
    });
  }

  const specificYieldKwhPerKwP = installedKwP > 0 ? annualProductionYear1Kwh / installedKwP : 0;
  const capacityFactorPct = (annualProductionYear1Kwh / (installedKwP * 8760)) * 100;
  const offsetAchievedPct = annualConsumptionKwh > 0 ? (annualProductionYear1Kwh / annualConsumptionKwh) * 100 : 0;

  // 6. Off-grid Battery calculations
  const autonomyDays = Math.max(0.5, input.autonomyDays);
  const dod = Math.max(0.1, Math.min(1.0, input.batteryDodPct / 100));
  const roundTripEff = 0.90;
  const batteryUsableWh = (dailyConsumptionKwh * 1000 * autonomyDays);
  const batteryNominalWh = batteryUsableWh / (dod * roundTripEff);
  const systemVoltage = Math.max(12, input.systemVoltageV);
  const batteryAhAtVoltage = batteryNominalWh / systemVoltage;
  const chargeControllerAmps = (installedKwP * 1000 / systemVoltage) * 1.25;

  // 7. Economics & Financial Projections
  const costPerW = Math.max(0, input.costPerW);
  const fixedPrice = Math.max(0, input.fixedPrice);
  const grossCost = fixedPrice > 0 ? fixedPrice : installedKwP * 1000 * costPerW;
  const incentives = Math.max(0, input.incentives);
  const netCost = Math.max(0, grossCost - incentives);

  const tariff = Math.max(0, input.tariffPerKwh);
  const tariffEsc = Math.max(0, input.tariffEscalationPct) / 100;
  const exportRate = Math.max(0, input.exportRatePerKwh);
  const selfConsumption = Math.max(0, Math.min(100, input.selfConsumptionPct)) / 100;
  const omCostYear = Math.max(0, input.omCostPerYear);
  const discountRate = Math.max(0, input.discountRatePct) / 100;
  const lifetime = Math.max(5, Math.min(40, input.lifetimeYears));
  const degradation = Math.max(0, Math.min(5, input.losses.annualDegradationPct)) / 100;

  const cashFlowTable: CashFlowYearPoint[] = [];
  let cumulativeCashFlow = -netCost;
  let simplePaybackYears: number | null = null;
  let npv = -netCost;

  let totalLifetimeProductionKwh = 0;
  let totalDiscountedCost = netCost;

  for (let yr = 0; yr <= lifetime; yr++) {
    if (yr === 0) {
      cashFlowTable.push({
        year: 0,
        productionKwh: 0,
        savings: 0,
        omCost: 0,
        netCashFlow: -netCost,
        cumulativeCashFlow,
      });
      continue;
    }

    const prodDegraded = annualProductionYear1Kwh * Math.pow(1 - degradation, yr - 1);
    totalLifetimeProductionKwh += prodDegraded;

    const currentTariff = tariff * Math.pow(1 + tariffEsc, yr - 1);
    const selfConsumedKwh = prodDegraded * selfConsumption;
    const exportedKwh = prodDegraded * (1 - selfConsumption);
    const yearSavings = selfConsumedKwh * currentTariff + exportedKwh * exportRate;

    let yearOm = omCostYear;
    if (yr === input.inverterReplaceYear && input.inverterReplaceCost > 0) {
      yearOm += input.inverterReplaceCost;
    }

    const netCf = yearSavings - yearOm;
    cumulativeCashFlow += netCf;

    if (simplePaybackYears === null && cumulativeCashFlow >= 0) {
      const prevCum = cumulativeCashFlow - netCf;
      const fraction = netCf > 0 ? Math.abs(prevCum) / netCf : 0;
      simplePaybackYears = yr - 1 + fraction;
    }

    const discountedCf = netCf / Math.pow(1 + discountRate, yr);
    npv += discountedCf;
    totalDiscountedCost += yearOm / Math.pow(1 + discountRate, yr);

    cashFlowTable.push({
      year: yr,
      productionKwh: Math.round(prodDegraded),
      savings: Math.round(yearSavings),
      omCost: Math.round(yearOm),
      netCashFlow: Math.round(netCf),
      cumulativeCashFlow: Math.round(cumulativeCashFlow),
    });
  }

  // LCOE = total discounted cost / total discounted kWh (or simple lifetime kWh)
  const lcoePerKwh = totalLifetimeProductionKwh > 0 ? totalDiscountedCost / totalLifetimeProductionKwh : 0;

  // IRR solver via bisection
  let irrPct: number | null = null;
  const calcNpvForRate = (r: number) => {
    let s = -netCost;
    for (let yr = 1; yr <= lifetime; yr++) {
      const cf = cashFlowTable[yr]?.netCashFlow || 0;
      s += cf / Math.pow(1 + r, yr);
    }
    return s;
  };

  let lowR = -0.99;
  let highR = 5.0;
  let fLow = calcNpvForRate(lowR);
  let fHigh = calcNpvForRate(highR);
  if (fLow * fHigh <= 0) {
    for (let iter = 0; iter < 50; iter++) {
      const midR = (lowR + highR) / 2;
      const fMid = calcNpvForRate(midR);
      if (Math.abs(fMid) < 1e-4) {
        irrPct = midR * 100;
        break;
      }
      if (fLow * fMid < 0) {
        highR = midR;
      } else {
        lowR = midR;
      }
    }
    if (irrPct === null) {
      irrPct = ((lowR + highR) / 2) * 100;
    }
  }

  // CO2 avoided
  const emissionFactor = Math.max(0, input.emissionFactorGCo2PerKwh);
  const lifetimeCo2AvoidedKg = (totalLifetimeProductionKwh * emissionFactor) / 1000;

  return {
    ok: true,
    errors,
    dailyConsumptionKwh,
    annualConsumptionKwh,
    effectivePr,
    requiredKwP,
    panelCount,
    installedKwP,
    requiredAreaM2,
    inverterSizeKwAc,
    annualProductionYear1Kwh,
    specificYieldKwhPerKwP,
    capacityFactorPct,
    offsetAchievedPct,
    batteryUsableWh,
    batteryNominalWh,
    batteryAhAtVoltage,
    chargeControllerAmps,
    grossCost,
    netCost,
    year1Savings: cashFlowTable[1]?.savings || 0,
    simplePaybackYears,
    npv,
    irrPct,
    lcoePerKwh,
    lifetimeCo2AvoidedKg,
    monthlyTable,
    cashFlowTable,
    prLossBreakdown: lossBreakdown,
  };
}
