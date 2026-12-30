export type DtiTab = "ratio" | "maxloan" | "payoff" | "profiles";
export type DtiSubroutePreset = "front-end-dti" | "back-end-dti" | "mortgage" | "max-loan-by-dti";
export type DtiCountryProfileId =
  | "us_qm"
  | "us_fha"
  | "ca"
  | "uk"
  | "gcc"
  | "eg"
  | "tr"
  | "in"
  | "custom";

export const DTI_SUBROUTES: readonly DtiSubroutePreset[] = [
  "front-end-dti",
  "back-end-dti",
  "mortgage",
  "max-loan-by-dti",
] as const;

export function resolveDtiSubroute(raw: string): DtiSubroutePreset | null {
  return (DTI_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as DtiSubroutePreset)
    : null;
}

export const DTI_CONFIG_LAST_UPDATED = "2025-05-01";

export interface DtiLenderProfile {
  id: DtiCountryProfileId;
  defaultCurrency: string;
  frontEndCapPct: number;
  idealBackEndPct: number;
  maxBackEndCapPct: number;
  stretchedCapPct: number;
}

export const DTI_LENDER_PROFILES: readonly DtiLenderProfile[] = [
  { id: "us_qm", defaultCurrency: "USD", frontEndCapPct: 28, idealBackEndPct: 36, maxBackEndCapPct: 43, stretchedCapPct: 50 },
  { id: "us_fha", defaultCurrency: "USD", frontEndCapPct: 31, idealBackEndPct: 43, maxBackEndCapPct: 50, stretchedCapPct: 56.9 },
  { id: "ca", defaultCurrency: "CAD", frontEndCapPct: 39, idealBackEndPct: 39, maxBackEndCapPct: 44, stretchedCapPct: 48 },
  { id: "uk", defaultCurrency: "GBP", frontEndCapPct: 32, idealBackEndPct: 36, maxBackEndCapPct: 42, stretchedCapPct: 46 },
  { id: "gcc", defaultCurrency: "AED", frontEndCapPct: 35, idealBackEndPct: 40, maxBackEndCapPct: 50, stretchedCapPct: 55 },
  { id: "eg", defaultCurrency: "EGP", frontEndCapPct: 35, idealBackEndPct: 40, maxBackEndCapPct: 50, stretchedCapPct: 55 },
  { id: "tr", defaultCurrency: "TRY", frontEndCapPct: 35, idealBackEndPct: 40, maxBackEndCapPct: 50, stretchedCapPct: 55 },
  { id: "in", defaultCurrency: "INR", frontEndCapPct: 35, idealBackEndPct: 40, maxBackEndCapPct: 50, stretchedCapPct: 55 },
  { id: "custom", defaultCurrency: "USD", frontEndCapPct: 28, idealBackEndPct: 36, maxBackEndCapPct: 43, stretchedCapPct: 50 },
] as const;

export function getDtiLenderProfile(id: DtiCountryProfileId): DtiLenderProfile {
  return DTI_LENDER_PROFILES.find((p) => p.id === id) ?? DTI_LENDER_PROFILES[0];
}
