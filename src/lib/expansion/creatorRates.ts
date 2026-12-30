/**
 * Illustrative global creator monetization rates and platform presets.
 * All rates are centralized here (no hardcoded RPM/CPM values in UI components).
 */

export const CREATOR_RATES_LAST_UPDATED = "2025-05-01";

export type CreatorPlatformTab = "youtube" | "shorts" | "tiktok" | "instagram" | "mix";
export type CreatorSubroutePreset = "youtube" | "tiktok" | "instagram" | "youtube-shorts";
export type CreatorViewMode = "daily" | "perVideo" | "monthly";
export type AudienceGeoTier = "tier1" | "tier2" | "tier3";

export interface NicheRatePreset {
  id: string;
  cpmLow: number;
  cpmMid: number;
  cpmHigh: number;
  rpmLow: number;
  rpmMid: number;
  rpmHigh: number;
  igSponsorCpmLow: number;
  igSponsorCpmMid: number;
  igSponsorCpmHigh: number;
}

export const YOUTUBE_CREATOR_SHARE_DEFAULT = 0.55; // 55% creator share of YouTube ad revenue
export const YOUTUBE_SHORTS_CREATOR_SHARE_DEFAULT = 0.45; // 45% creator share from Shorts pool

export const YOUTUBE_NICHE_PRESETS: readonly NicheRatePreset[] = [
  {
    id: "finance",
    cpmLow: 12,
    cpmMid: 22,
    cpmHigh: 40,
    rpmLow: 6.0,
    rpmMid: 12.0,
    rpmHigh: 22.0,
    igSponsorCpmLow: 18,
    igSponsorCpmMid: 30,
    igSponsorCpmHigh: 48,
  },
  {
    id: "tech",
    cpmLow: 8,
    cpmMid: 14,
    cpmHigh: 24,
    rpmLow: 4.0,
    rpmMid: 7.5,
    rpmHigh: 13.0,
    igSponsorCpmLow: 15,
    igSponsorCpmMid: 25,
    igSponsorCpmHigh: 40,
  },
  {
    id: "education",
    cpmLow: 6,
    cpmMid: 10,
    cpmHigh: 18,
    rpmLow: 3.0,
    rpmMid: 5.5,
    rpmHigh: 10.0,
    igSponsorCpmLow: 12,
    igSponsorCpmMid: 20,
    igSponsorCpmHigh: 32,
  },
  {
    id: "beauty",
    cpmLow: 4.5,
    cpmMid: 8.0,
    cpmHigh: 14.0,
    rpmLow: 2.2,
    rpmMid: 4.0,
    rpmHigh: 7.5,
    igSponsorCpmLow: 14,
    igSponsorCpmMid: 22,
    igSponsorCpmHigh: 36,
  },
  {
    id: "gaming",
    cpmLow: 2.5,
    cpmMid: 4.5,
    cpmHigh: 8.0,
    rpmLow: 1.2,
    rpmMid: 2.4,
    rpmHigh: 4.5,
    igSponsorCpmLow: 8,
    igSponsorCpmMid: 14,
    igSponsorCpmHigh: 24,
  },
  {
    id: "entertainment",
    cpmLow: 2.0,
    cpmMid: 4.0,
    cpmHigh: 7.5,
    rpmLow: 1.0,
    rpmMid: 2.0,
    rpmHigh: 4.0,
    igSponsorCpmLow: 9,
    igSponsorCpmMid: 15,
    igSponsorCpmHigh: 26,
  },
  {
    id: "general",
    cpmLow: 3.5,
    cpmMid: 7.0,
    cpmHigh: 12.0,
    rpmLow: 1.8,
    rpmMid: 3.5,
    rpmHigh: 6.5,
    igSponsorCpmLow: 10,
    igSponsorCpmMid: 18,
    igSponsorCpmHigh: 30,
  },
];

export const SHORTS_RPM_RANGE = {
  low: 0.03,
  mid: 0.07,
  high: 0.14,
} as const;

export const TIKTOK_REWARDS_DEFAULTS = {
  rpmLow: 0.4,
  rpmMid: 0.75,
  rpmHigh: 1.2,
  qualifiedSharePct: 50,
} as const;

export const INSTAGRAM_DEFAULTS = {
  bonusRpmLow: 0.02,
  bonusRpmMid: 0.05,
  bonusRpmHigh: 0.1,
  sponsorDealsPerMonth: 2,
  facebookCrosspostRatio: 0.35, // illustrative crosspost reach multiplier
  facebookCrosspostRpm: 0.15,
} as const;

export const AUDIENCE_GEO_MULTIPLIERS: Record<AudienceGeoTier, number> = {
  tier1: 1.0, // US, UK, CA, AU, DE, Nordics
  tier2: 0.55, // LATAM, Southern/Eastern Europe, MENA high-tier, East Asia
  tier3: 0.25, // Emerging markets baseline
};

/**
 * Fallback USD exchange rates aligned with Functivo's core currency converter.
 * Live FX rates passed into the UI override these when available.
 */
export const CREATOR_CURRENCY_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  SAR: 3.75,
  AED: 3.6725,
  EGP: 49.5,
  TRY: 34.2,
  CAD: 1.38,
  AUD: 1.52,
  JPY: 152,
  CNY: 7.22,
  INR: 84.1,
  BRL: 5.75,
  RUB: 96.5,
  KRW: 1380,
  IDR: 15700,
  BDT: 119.5,
  PKR: 278,
};

export const CREATOR_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "SAR",
  "AED",
  "EGP",
  "TRY",
  "CAD",
  "AUD",
  "JPY",
  "CNY",
  "INR",
  "BRL",
  "RUB",
  "KRW",
  "IDR",
  "BDT",
  "PKR",
] as const;

export const CREATOR_SUBROUTES: readonly CreatorSubroutePreset[] = [
  "youtube",
  "tiktok",
  "instagram",
  "youtube-shorts",
];

export function resolveCreatorSubroute(preset: string): CreatorSubroutePreset | undefined {
  if ((CREATOR_SUBROUTES as readonly string[]).includes(preset)) {
    return preset as CreatorSubroutePreset;
  }
  return undefined;
}

export function getNichePreset(id: string): NicheRatePreset {
  return YOUTUBE_NICHE_PRESETS.find((n) => n.id === id) ?? YOUTUBE_NICHE_PRESETS[6];
}
