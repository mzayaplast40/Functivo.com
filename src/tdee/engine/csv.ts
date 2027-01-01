import { kgToLb } from "./units";
import type { HydrationResult, MacroTargets, SimulationResult, UnitSystem } from "./types";

export interface TdeeCsvHeaders {
  week: string;
  day: string;
  weight: string;
  fatMass: string;
  leanMass: string;
  bodyFatPct: string;
  bmrKcal: string;
  tdeeKcal: string;
  intakeKcal: string;
  energyBalanceKcal: string;
  adaptiveThermogenesisKcal: string;
  proteinG: string;
  carbsG: string;
  fatG: string;
  fiberG: string;
  waterMl: string;
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Generates RFC-4180 CSV with UTF-8 BOM and CRLF line endings for Excel/localized tools.
 */
export function buildTdeeCsvExport(params: {
  simulation: SimulationResult;
  macros: MacroTargets;
  hydration: HydrationResult;
  unitSystem: UnitSystem;
  headers: TdeeCsvHeaders;
}): string {
  const { simulation, macros, hydration, unitSystem, headers } = params;
  const toMass = (kg: number) =>
    unitSystem === "imperial" ? kgToLb(kg).toFixed(2) : kg.toFixed(2);

  const headerRow = [
    headers.week,
    headers.day,
    headers.weight,
    headers.fatMass,
    headers.leanMass,
    headers.bodyFatPct,
    headers.bmrKcal,
    headers.tdeeKcal,
    headers.intakeKcal,
    headers.energyBalanceKcal,
    headers.adaptiveThermogenesisKcal,
    headers.proteinG,
    headers.carbsG,
    headers.fatG,
    headers.fiberG,
    headers.waterMl,
  ]
    .map(escapeCsvCell)
    .join(",");

  const rows = simulation.weeklyPoints.map((pt) =>
    [
      Math.round(pt.week),
      pt.day,
      toMass(pt.weightKg),
      toMass(pt.fatMassKg),
      toMass(pt.leanMassKg),
      pt.bodyFatPct.toFixed(2),
      Math.round(pt.bmrKcal),
      Math.round(pt.tdeeKcal),
      Math.round(pt.intakeKcal),
      Math.round(pt.energyBalanceKcal),
      Math.round(pt.adaptiveThermogenesisKcal),
      Math.round(macros.proteinG),
      Math.round(macros.carbsG),
      Math.round(macros.fatG),
      Math.round(macros.fiberG),
      Math.round(hydration.totalMl),
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return `\uFEFF${[headerRow, ...rows].join("\r\n")}\r\n`;
}
