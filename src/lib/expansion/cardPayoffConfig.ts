export type CardPayoffTab = "single" | "multi" | "transfer" | "minimum";
export type CardPayoffSubroutePreset =
  | "snowball"
  | "avalanche"
  | "minimum-payment"
  | "balance-transfer";

export const CARD_PAYOFF_SUBROUTES: readonly CardPayoffSubroutePreset[] = [
  "snowball",
  "avalanche",
  "minimum-payment",
  "balance-transfer",
] as const;

export function resolveCardPayoffSubroute(raw: string): CardPayoffSubroutePreset | null {
  return (CARD_PAYOFF_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as CardPayoffSubroutePreset)
    : null;
}

export const CARD_PAYOFF_CONFIG_LAST_UPDATED = "2025-05-01";

export interface CardPayoffPreset {
  id: "single_high_apr" | "three_card_mix" | "promo_transfer";
  currency: string;
  balance: number;
  aprPct: number;
  monthlyPayment: number;
  minPct: number;
  minFloor: number;
}

export const CARD_PAYOFF_PRESETS: readonly CardPayoffPreset[] = [
  {
    id: "single_high_apr",
    currency: "USD",
    balance: 5000,
    aprPct: 21.99,
    monthlyPayment: 200,
    minPct: 2,
    minFloor: 25,
  },
  {
    id: "three_card_mix",
    currency: "USD",
    balance: 6500,
    aprPct: 22.9,
    monthlyPayment: 250,
    minPct: 2.5,
    minFloor: 25,
  },
  {
    id: "promo_transfer",
    currency: "USD",
    balance: 8000,
    aprPct: 24.99,
    monthlyPayment: 350,
    minPct: 2,
    minFloor: 35,
  },
] as const;
