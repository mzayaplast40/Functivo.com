import { CURRENCY_CODES, formatMoney, round2 } from "@/lib/expansion/roommateSplitConfig";

export { CURRENCY_CODES, formatMoney, round2 };

export type SalesChannelPreset =
  | "ownWebsite"
  | "marketplace"
  | "marketplaceFulfilled"
  | "socialLive";

export type AdCostMode = "cpa" | "adSpend" | "acos";

export interface ChannelPresetConfig {
  id: SalesChannelPreset;
  referralPct: number;
  fulfillmentFee: number;
  storagePerUnit: number;
  paymentPct: number;
  paymentFixedFee: number;
}

export const PROFIT_LOSS_META = {
  lastVerified: "2026-12",
  sourceNote:
    "Illustrative example defaults only — verify your channel's current fee schedule. Major marketplaces adjust fees annually (e.g., Amazon announced ~+$0.08/unit average FBA fulfillment fee increase for 2026, effective mostly 15 Jan 2026).",
} as const;

/**
 * Editable example channel presets only. NOT authoritative marketplace fee schedules.
 */
export const CHANNEL_PRESETS: Record<SalesChannelPreset, ChannelPresetConfig> = {
  ownWebsite: {
    id: "ownWebsite",
    referralPct: 0,
    fulfillmentFee: 0,
    storagePerUnit: 0,
    paymentPct: 2.9,
    paymentFixedFee: 0.3,
  },
  marketplace: {
    id: "marketplace",
    referralPct: 15,
    fulfillmentFee: 0,
    storagePerUnit: 0,
    paymentPct: 2.9,
    paymentFixedFee: 0.3,
  },
  marketplaceFulfilled: {
    id: "marketplaceFulfilled",
    referralPct: 15,
    fulfillmentFee: 4.5,
    storagePerUnit: 0.35,
    paymentPct: 0,
    paymentFixedFee: 0,
  },
  socialLive: {
    id: "socialLive",
    referralPct: 6,
    fulfillmentFee: 0,
    storagePerUnit: 0,
    paymentPct: 2.9,
    paymentFixedFee: 0.3,
  },
};

export const SENSITIVITY_PRICE_DELTAS = [-20, -10, 0, 10, 20] as const;
export const SENSITIVITY_RETURN_RATES = [0, 10, 20, 30] as const;
