export type RentVsBuyTab = "compare" | "yearly" | "sensitivity" | "montecarlo";
export type DownPaymentMode = "percent" | "amount";
export type RentVsBuyPresetId = "balanced" | "highCost" | "affordable" | "firstTime";
export type RentVsBuySubroutePreset = "break-even" | "price-to-rent-ratio" | "first-time-buyer";

export const RENT_VS_BUY_SUBROUTES: readonly RentVsBuySubroutePreset[] = [
  "break-even",
  "price-to-rent-ratio",
  "first-time-buyer",
] as const;

export function resolveRentVsBuySubroute(raw: string): RentVsBuySubroutePreset | null {
  return (RENT_VS_BUY_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as RentVsBuySubroutePreset)
    : null;
}

export const RENT_VS_BUY_CONFIG_LAST_UPDATED = "2025-05-01";

export interface RentVsBuyMarketPreset {
  id: RentVsBuyPresetId;
  currency: string;
  homePrice: number;
  downPaymentPct: number;
  mortgageRatePct: number;
  loanTermYears: number;
  monthlyRent: number;
  stayHorizonYears: number;
  propertyTaxRatePct: number;
  homeInsuranceAnnual: number;
  maintenanceRatePct: number;
  hoaMonthly: number;
  buyingClosingCostPct: number;
  sellingCostPct: number;
  pmiRatePct: number;
  rentIncreasePct: number;
  rentersInsuranceAnnual: number;
  securityDepositMonths: number;
  homeAppreciationPct: number;
  investmentReturnPct: number;
  inflationPct: number;
}

export const RENT_VS_BUY_PRESETS: readonly RentVsBuyMarketPreset[] = [
  {
    id: "balanced",
    currency: "USD",
    homePrice: 400000,
    downPaymentPct: 20,
    mortgageRatePct: 6.25,
    loanTermYears: 30,
    monthlyRent: 2200,
    stayHorizonYears: 10,
    propertyTaxRatePct: 1.2,
    homeInsuranceAnnual: 1500,
    maintenanceRatePct: 1.0,
    hoaMonthly: 0,
    buyingClosingCostPct: 3.0,
    sellingCostPct: 6.0,
    pmiRatePct: 0.5,
    rentIncreasePct: 3.0,
    rentersInsuranceAnnual: 240,
    securityDepositMonths: 1,
    homeAppreciationPct: 3.5,
    investmentReturnPct: 7.0,
    inflationPct: 2.5,
  },
  {
    id: "highCost",
    currency: "USD",
    homePrice: 850000,
    downPaymentPct: 20,
    mortgageRatePct: 6.5,
    loanTermYears: 30,
    monthlyRent: 3400,
    stayHorizonYears: 10,
    propertyTaxRatePct: 1.15,
    homeInsuranceAnnual: 2400,
    maintenanceRatePct: 0.9,
    hoaMonthly: 350,
    buyingClosingCostPct: 2.5,
    sellingCostPct: 5.5,
    pmiRatePct: 0.55,
    rentIncreasePct: 3.5,
    rentersInsuranceAnnual: 320,
    securityDepositMonths: 1.5,
    homeAppreciationPct: 4.0,
    investmentReturnPct: 7.5,
    inflationPct: 2.5,
  },
  {
    id: "affordable",
    currency: "USD",
    homePrice: 260000,
    downPaymentPct: 15,
    mortgageRatePct: 6.1,
    loanTermYears: 30,
    monthlyRent: 1750,
    stayHorizonYears: 7,
    propertyTaxRatePct: 1.35,
    homeInsuranceAnnual: 1200,
    maintenanceRatePct: 1.1,
    hoaMonthly: 0,
    buyingClosingCostPct: 3.0,
    sellingCostPct: 6.0,
    pmiRatePct: 0.45,
    rentIncreasePct: 3.0,
    rentersInsuranceAnnual: 200,
    securityDepositMonths: 1,
    homeAppreciationPct: 3.2,
    investmentReturnPct: 6.8,
    inflationPct: 2.5,
  },
  {
    id: "firstTime",
    currency: "USD",
    homePrice: 340000,
    downPaymentPct: 5,
    mortgageRatePct: 6.4,
    loanTermYears: 30,
    monthlyRent: 2100,
    stayHorizonYears: 8,
    propertyTaxRatePct: 1.25,
    homeInsuranceAnnual: 1400,
    maintenanceRatePct: 1.0,
    hoaMonthly: 90,
    buyingClosingCostPct: 3.2,
    sellingCostPct: 6.0,
    pmiRatePct: 0.75,
    rentIncreasePct: 3.2,
    rentersInsuranceAnnual: 240,
    securityDepositMonths: 1,
    homeAppreciationPct: 3.5,
    investmentReturnPct: 7.0,
    inflationPct: 2.5,
  },
] as const;

export function getRentVsBuyPreset(id: RentVsBuyPresetId): RentVsBuyMarketPreset {
  return RENT_VS_BUY_PRESETS.find((p) => p.id === id) ?? RENT_VS_BUY_PRESETS[0];
}
