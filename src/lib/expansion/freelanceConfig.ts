/**
 * Tax presets, role presets, and sub-route config for Freelance Hourly & Project Rate Calculator.
 * Preset rates are planning estimates only and MUST be labeled as estimates with taxYear + lastUpdated.
 */
export const FREELANCE_TAX_YEAR = "2025";
export const FREELANCE_CONFIG_LAST_UPDATED = "2025-05-01";

export const FREELANCE_SUBROUTES = [
  "hourly-rate",
  "day-rate",
  "project-rate",
  "developer",
  "designer",
] as const;

export type FreelanceSubroutePreset = (typeof FREELANCE_SUBROUTES)[number];
export type FreelanceToolTab = "hourly" | "project" | "sensitivity" | "compare";

export type FreelanceCountryPresetId =
  | "us"
  | "uk"
  | "ca"
  | "de"
  | "ae"
  | "sa"
  | "eg"
  | "in"
  | "tr"
  | "custom";

export interface FreelanceTaxPreset {
  id: FreelanceCountryPresetId;
  defaultCurrency: string;
  combinedTaxPct: number;
  estimated: boolean;
}

export const FREELANCE_TAX_PRESETS: readonly FreelanceTaxPreset[] = [
  { id: "us", defaultCurrency: "USD", combinedTaxPct: 30, estimated: true },
  { id: "uk", defaultCurrency: "GBP", combinedTaxPct: 28, estimated: true },
  { id: "ca", defaultCurrency: "CAD", combinedTaxPct: 30, estimated: true },
  { id: "de", defaultCurrency: "EUR", combinedTaxPct: 35, estimated: true },
  { id: "ae", defaultCurrency: "AED", combinedTaxPct: 0, estimated: true },
  { id: "sa", defaultCurrency: "SAR", combinedTaxPct: 0, estimated: true },
  { id: "eg", defaultCurrency: "EGP", combinedTaxPct: 22, estimated: true },
  { id: "in", defaultCurrency: "INR", combinedTaxPct: 15, estimated: true },
  { id: "tr", defaultCurrency: "TRY", combinedTaxPct: 25, estimated: true },
  { id: "custom", defaultCurrency: "USD", combinedTaxPct: 25, estimated: false },
];

export type FreelanceRolePresetId = "designer" | "developer" | "writer" | "consultant";

export interface FreelanceRolePreset {
  id: FreelanceRolePresetId;
  desiredNet: number;
  overhead: number;
  benefits: number;
  taxPct: number;
  billableHoursPerWeek: number;
  profitBufferPct: number;
  marketLowUsd: number;
  marketMidUsd: number;
  marketHighUsd: number;
}

export const FREELANCE_ROLE_PRESETS: readonly FreelanceRolePreset[] = [
  {
    id: "designer",
    desiredNet: 75000,
    overhead: 8000,
    benefits: 10000,
    taxPct: 28,
    billableHoursPerWeek: 26,
    profitBufferPct: 15,
    marketLowUsd: 45,
    marketMidUsd: 85,
    marketHighUsd: 150,
  },
  {
    id: "developer",
    desiredNet: 85000,
    overhead: 10000,
    benefits: 12000,
    taxPct: 30,
    billableHoursPerWeek: 26,
    profitBufferPct: 15,
    marketLowUsd: 60,
    marketMidUsd: 115,
    marketHighUsd: 200,
  },
  {
    id: "writer",
    desiredNet: 60000,
    overhead: 5000,
    benefits: 8000,
    taxPct: 25,
    billableHoursPerWeek: 28,
    profitBufferPct: 15,
    marketLowUsd: 35,
    marketMidUsd: 70,
    marketHighUsd: 130,
  },
  {
    id: "consultant",
    desiredNet: 120000,
    overhead: 14000,
    benefits: 15000,
    taxPct: 32,
    billableHoursPerWeek: 22,
    profitBufferPct: 20,
    marketLowUsd: 90,
    marketMidUsd: 165,
    marketHighUsd: 300,
  },
];

export function getTaxPreset(id: FreelanceCountryPresetId): FreelanceTaxPreset {
  return FREELANCE_TAX_PRESETS.find((p) => p.id === id) ?? FREELANCE_TAX_PRESETS[0];
}

export function getRolePreset(id: FreelanceRolePresetId): FreelanceRolePreset {
  return FREELANCE_ROLE_PRESETS.find((r) => r.id === id) ?? FREELANCE_ROLE_PRESETS[1];
}

export function resolveFreelanceSubroute(raw: string): FreelanceSubroutePreset | null {
  return (FREELANCE_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as FreelanceSubroutePreset)
    : null;
}
