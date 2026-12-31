import type {
  FilamentDiameterMm,
  FilamentMaterialId,
  SupportedCurrencyCode,
  WasteMode,
} from "./print3dConfig";

export interface Print3dScenarioInput {
  currency: SupportedCurrencyCode;
  material: FilamentMaterialId;
  densityGcm3: number;
  diameterMm: FilamentDiameterMm;
  modelGrams: number;
  wasteMode: WasteMode;
  wastePct: number;
  wasteGrams: number;
  spoolPrice: number;
  spoolGrams: number;
  printHours: number;
  printMinutes: number;
  watts: number;
  electricityPricePerKwh: number;
  printerPrice: number;
  lifetimeHours: number;
  maintenancePerHour: number;
  laborMinutes: number;
  hourlyRate: number;
  failureRatePct: number;
  quantity: number;
  markupPct: number;
}

export interface QuantityPoint {
  quantity: number;
  totalCost: number;
  costPerPart: number;
}

export interface Print3dResult {
  totalGrams: number; // model + waste
  filamentLengthMeters: number;
  totalPrintHours: number;
  kwhUsed: number;
  filamentCost: number;
  electricityCost: number;
  depreciationCost: number;
  maintenanceCost: number;
  laborCost: number;
  failureAllowanceCost: number;
  totalBatchCost: number; // totalCost for the specified quantity (labor once per batch)
  costPerPart: number;
  costPerGram: number;
  costPerHour: number;
  suggestedPrice: number;
  profit: number;
  electricitySharePct: number;
  quantitySeries: QuantityPoint[];
}

/**
 * Pure calculation engine for 3D printing filament & electricity cost.
 * Formulas (per batch of `quantity`, with labor charged once per print/batch):
 *   totalGrams       = wasteMode === "percent" ? modelGrams * (1 + wastePct/100) : modelGrams + wasteGrams
 *   length (m)       = mass_g / (density_g_cm3 * PI * (diameter_cm / 2)^2) / 100
 *   filament         = totalGrams * (spoolPrice / spoolGrams)
 *   electricity      = (watts / 1000) * printHours * pricePerKWh
 *   depreciation     = (printerPrice / lifetimeHours) * printHours
 *   maintenance      = maintenancePerHour * printHours
 *   labor            = (laborMinutes / 60) * hourlyRate
 *   f                = min(0.95, max(0, failureRatePct / 100))
 *   failureAllowance = (filament + electricity + depreciation + maintenance) * f / (1 - f)
 *   totalCost        = filament + electricity + depreciation + maintenance + labor + failureAllowance
 *   costPerPart      = totalCost / quantity
 *   suggestedPrice   = totalCost * (1 + markupPct / 100)
 */
export function calculatePrint3dCost(input: Print3dScenarioInput): Print3dResult {
  const modelGrams = Math.max(0, Number.isFinite(input.modelGrams) ? input.modelGrams : 0);
  const spoolGrams = Math.max(1, Number.isFinite(input.spoolGrams) ? input.spoolGrams : 1000);
  const spoolPrice = Math.max(0, Number.isFinite(input.spoolPrice) ? input.spoolPrice : 0);
  const density = Math.max(0.1, Number.isFinite(input.densityGcm3) ? input.densityGcm3 : 1.24);
  const diameterCm = (input.diameterMm === 2.85 ? 2.85 : 1.75) / 10;

  const totalGrams =
    input.wasteMode === "grams"
      ? modelGrams + Math.max(0, Number.isFinite(input.wasteGrams) ? input.wasteGrams : 0)
      : modelGrams * (1 + Math.max(0, Number.isFinite(input.wastePct) ? input.wastePct : 0) / 100);

  const crossSectionCm2 = Math.PI * Math.pow(diameterCm / 2, 2);
  const volumeCm3 = totalGrams / density;
  const filamentLengthMeters = crossSectionCm2 > 0 ? volumeCm3 / crossSectionCm2 / 100 : 0;

  const printH = Math.max(0, Number.isFinite(input.printHours) ? input.printHours : 0);
  const printM = Math.max(0, Number.isFinite(input.printMinutes) ? input.printMinutes : 0);
  const totalPrintHours = printH + printM / 60;

  const watts = Math.max(0, Number.isFinite(input.watts) ? input.watts : 0);
  const priceKwh = Math.max(0, Number.isFinite(input.electricityPricePerKwh) ? input.electricityPricePerKwh : 0);
  const kwhUsed = (watts / 1000) * totalPrintHours;

  const filamentCost = totalGrams * (spoolPrice / spoolGrams);
  const electricityCost = kwhUsed * priceKwh;

  const printerPrice = Math.max(0, Number.isFinite(input.printerPrice) ? input.printerPrice : 0);
  const lifetimeHours = Math.max(1, Number.isFinite(input.lifetimeHours) ? input.lifetimeHours : 3000);
  const depreciationCost = (printerPrice / lifetimeHours) * totalPrintHours;

  const maintPerHour = Math.max(0, Number.isFinite(input.maintenancePerHour) ? input.maintenancePerHour : 0);
  const maintenanceCost = maintPerHour * totalPrintHours;

  const laborMinutes = Math.max(0, Number.isFinite(input.laborMinutes) ? input.laborMinutes : 0);
  const hourlyRate = Math.max(0, Number.isFinite(input.hourlyRate) ? input.hourlyRate : 0);
  const laborCost = (laborMinutes / 60) * hourlyRate;

  // Yield-adjusted failure allowance (capped at 95% to prevent division by zero)
  const f = Math.min(0.95, Math.max(0, (Number.isFinite(input.failureRatePct) ? input.failureRatePct : 0) / 100));
  const failureBase = filamentCost + electricityCost + depreciationCost + maintenanceCost;
  const failureAllowanceCost = failureBase * (f / (1 - f));

  const totalBatchCost = failureBase + laborCost + failureAllowanceCost;
  const quantity = Math.max(1, Math.round(Number.isFinite(input.quantity) ? input.quantity : 1));
  const costPerPart = totalBatchCost / quantity;
  const costPerGram = totalGrams > 0 ? totalBatchCost / totalGrams : 0;
  const costPerHour = totalPrintHours > 0 ? totalBatchCost / totalPrintHours : 0;

  const markupPct = Math.max(0, Number.isFinite(input.markupPct) ? input.markupPct : 0);
  const suggestedPrice = totalBatchCost * (1 + markupPct / 100);
  const profit = suggestedPrice - totalBatchCost;

  const electricitySharePct = totalBatchCost > 0 ? (electricityCost / totalBatchCost) * 100 : 0;

  // Quantity curve 1 -> 50 parts (variable per-part costs scale; setup labor amortized across batch)
  const variablePerPartBase = (failureBase + failureAllowanceCost) / quantity;
  const quantitySeries: QuantityPoint[] = [];
  const qPoints = [1, 2, 3, 5, 8, 10, 15, 20, 25, 30, 40, 50];
  for (const q of qPoints) {
    const total = laborCost + variablePerPartBase * q;
    quantitySeries.push({
      quantity: q,
      totalCost: total,
      costPerPart: total / q,
    });
  }

  return {
    totalGrams,
    filamentLengthMeters,
    totalPrintHours,
    kwhUsed,
    filamentCost,
    electricityCost,
    depreciationCost,
    maintenanceCost,
    laborCost,
    failureAllowanceCost,
    totalBatchCost,
    costPerPart,
    costPerGram,
    costPerHour,
    suggestedPrice,
    profit,
    electricitySharePct,
    quantitySeries,
  };
}

export function createDefaultPrint3dScenarioA(): Print3dScenarioInput {
  return {
    currency: "USD",
    material: "pla",
    densityGcm3: 1.24,
    diameterMm: 1.75,
    modelGrams: 85,
    wasteMode: "percent",
    wastePct: 0,
    wasteGrams: 0,
    spoolPrice: 22,
    spoolGrams: 1000,
    printHours: 6,
    printMinutes: 0,
    watts: 100,
    electricityPricePerKwh: 0.15,
    printerPrice: 350,
    lifetimeHours: 3000,
    maintenancePerHour: 0.1,
    laborMinutes: 10,
    hourlyRate: 20,
    failureRatePct: 5,
    quantity: 1,
    markupPct: 50,
  };
}

export function createDefaultPrint3dScenarioB(): Print3dScenarioInput {
  return {
    currency: "USD",
    material: "petg",
    densityGcm3: 1.27,
    diameterMm: 1.75,
    modelGrams: 85,
    wasteMode: "percent",
    wastePct: 5,
    wasteGrams: 0,
    spoolPrice: 24,
    spoolGrams: 1000,
    printHours: 7,
    printMinutes: 30,
    watts: 120,
    electricityPricePerKwh: 0.15,
    printerPrice: 350,
    lifetimeHours: 3000,
    maintenancePerHour: 0.1,
    laborMinutes: 10,
    hourlyRate: 20,
    failureRatePct: 10,
    quantity: 1,
    markupPct: 50,
  };
}
