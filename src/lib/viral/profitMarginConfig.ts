export const INDEXABLE_PROFIT_PRESETS = [
  "margin-calculator",
  "markup-calculator",
  "break-even-calculator",
  "amazon-fba-profit-calculator",
] as const;

export type ProfitSubPresetId = (typeof INDEXABLE_PROFIT_PRESETS)[number];

export type ProfitToolTab = "order" | "pricing" | "breakeven" | "converter";

export type PlatformPresetId =
  | "custom"
  | "amazonFba"
  | "shopifyStripe"
  | "ebay"
  | "etsy"
  | "walmart"
  | "regionalMarketplace";

export interface PlatformFeePreset {
  id: PlatformPresetId;
  marketplacePct: number;
  marketplaceFixed: number;
  paymentPct: number;
  paymentFixed: number;
  defaultShippingCost: number;
  defaultPackagingCost: number;
}

/**
 * Illustrative baseline marketplace & payment processing fee schedules.
 * Fee structures vary by category, region, fulfillment tier, and merchant volume.
 */
export const PLATFORM_FEE_PRESETS: readonly PlatformFeePreset[] = [
  {
    id: "custom",
    marketplacePct: 0,
    marketplaceFixed: 0,
    paymentPct: 2.9,
    paymentFixed: 0.3,
    defaultShippingCost: 5,
    defaultPackagingCost: 1.5,
  },
  {
    id: "amazonFba",
    marketplacePct: 15,
    marketplaceFixed: 3.5,
    paymentPct: 0,
    paymentFixed: 0,
    defaultShippingCost: 1.2,
    defaultPackagingCost: 0.8,
  },
  {
    id: "shopifyStripe",
    marketplacePct: 0,
    marketplaceFixed: 0,
    paymentPct: 2.9,
    paymentFixed: 0.3,
    defaultShippingCost: 6,
    defaultPackagingCost: 1.5,
  },
  {
    id: "ebay",
    marketplacePct: 13.25,
    marketplaceFixed: 0.4,
    paymentPct: 0,
    paymentFixed: 0,
    defaultShippingCost: 6.5,
    defaultPackagingCost: 1.2,
  },
  {
    id: "etsy",
    marketplacePct: 6.5,
    marketplaceFixed: 0.2,
    paymentPct: 3,
    paymentFixed: 0.25,
    defaultShippingCost: 5.5,
    defaultPackagingCost: 1.5,
  },
  {
    id: "walmart",
    marketplacePct: 15,
    marketplaceFixed: 0,
    paymentPct: 0,
    paymentFixed: 0,
    defaultShippingCost: 6,
    defaultPackagingCost: 1.2,
  },
  {
    id: "regionalMarketplace",
    marketplacePct: 12,
    marketplaceFixed: 0.5,
    paymentPct: 2.5,
    paymentFixed: 0.25,
    defaultShippingCost: 4.5,
    defaultPackagingCost: 1,
  },
];

export function presetToProfitTab(preset: ProfitSubPresetId): ProfitToolTab {
  switch (preset) {
    case "margin-calculator":
      return "order";
    case "markup-calculator":
      return "converter";
    case "break-even-calculator":
      return "breakeven";
    case "amazon-fba-profit-calculator":
      return "order";
  }
}

export function presetToPlatform(preset: ProfitSubPresetId): PlatformPresetId | undefined {
  if (preset === "amazon-fba-profit-calculator") return "amazonFba";
  return undefined;
}

export const SUPPORTED_PROFIT_CURRENCIES = [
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
  "INR",
  "BRL",
  "IDR",
  "PKR",
  "CNY",
  "KRW",
  "BDT",
] as const;

export const DEFAULT_EXAMPLE_ORDER = {
  sellingPrice: 49.99,
  shippingCharged: 0,
  cogs: 14,
  shippingCost: 4.5,
  packagingCost: 1.2,
  marketplacePct: 15,
  marketplaceFixed: 3.5,
  paymentPct: 0,
  paymentFixed: 0,
  adCostCac: 6,
  returnRatePct: 3,
  returnHandlingCost: 8,
  vatRatePct: 15,
  priceIncludesVat: false,
  otherCosts: 0.5,
} as const;
