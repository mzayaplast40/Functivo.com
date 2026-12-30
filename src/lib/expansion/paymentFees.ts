/**
 * Single source of truth for payment processor fee schedules.
 * Official pricing reference URLs:
 * - Stripe:   https://stripe.com/pricing
 * - PayPal:   https://www.paypal.com/us/webapps/mpp/merchant-fees
 * - Square:   https://squareup.com/us/en/payments/our-fees
 * - Wise:     https://wise.com/us/pricing/
 * - Payoneer: https://www.payoneer.com/about/fees/
 *
 * Fees marked `verified: false` must surface a warning badge in the UI.
 */
export const PAYMENT_FEES_LAST_UPDATED = "2025-05-01";

export const PAYMENT_SUBROUTES = [
  "paypal",
  "stripe",
  "reverse-fee-calculator",
  "stripe-vs-paypal",
] as const;

export type PaymentSubroutePreset = (typeof PAYMENT_SUBROUTES)[number];
export type PaymentFeeMode = "forward" | "reverse" | "compare" | "projection";
export type PaymentMethodType = "card" | "wallet" | "bankDebit" | "sepa" | "appleGooglePay";
export type PaymentProviderId = "stripe" | "paypal" | "square" | "wise" | "payoneer" | "custom";

export interface PaymentProviderConfig {
  id: PaymentProviderId;
  name: string;
  currency: string;
  domesticPct: number;
  domesticFixed: number;
  internationalSurchargePct: number;
  fxConversionPct: number;
  methodAdjustPct: Record<PaymentMethodType, number>;
  refundFeeReturned: boolean;
  pricingUrl: string;
  verified: boolean;
}

export const PAYMENT_PROVIDERS: readonly PaymentProviderConfig[] = [
  {
    id: "stripe",
    name: "Stripe (US Std)",
    currency: "USD",
    domesticPct: 2.9,
    domesticFixed: 0.3,
    internationalSurchargePct: 1.5,
    fxConversionPct: 1.0,
    methodAdjustPct: { card: 0, wallet: 0, bankDebit: -2.1, sepa: -2.0, appleGooglePay: 0 },
    refundFeeReturned: false,
    pricingUrl: "https://stripe.com/pricing",
    verified: true,
  },
  {
    id: "paypal",
    name: "PayPal (US Std Checkout)",
    currency: "USD",
    domesticPct: 3.49,
    domesticFixed: 0.49,
    internationalSurchargePct: 1.5,
    fxConversionPct: 3.5,
    methodAdjustPct: { card: -0.5, wallet: 0, bankDebit: -0.5, sepa: -0.5, appleGooglePay: -0.5 },
    refundFeeReturned: false,
    pricingUrl: "https://www.paypal.com/us/webapps/mpp/merchant-fees",
    verified: false,
  },
  {
    id: "square",
    name: "Square (Online US)",
    currency: "USD",
    domesticPct: 2.9,
    domesticFixed: 0.3,
    internationalSurchargePct: 0.0,
    fxConversionPct: 0.0,
    methodAdjustPct: { card: 0, wallet: 0, bankDebit: -1.9, sepa: -1.9, appleGooglePay: 0 },
    refundFeeReturned: false,
    pricingUrl: "https://squareup.com/us/en/payments/our-fees",
    verified: true,
  },
  {
    id: "wise",
    name: "Wise Business (Est.)",
    currency: "USD",
    domesticPct: 0.65,
    domesticFixed: 0.0,
    internationalSurchargePct: 0.5,
    fxConversionPct: 0.5,
    methodAdjustPct: { card: 1.5, wallet: 0, bankDebit: -0.2, sepa: -0.25, appleGooglePay: 1.5 },
    refundFeeReturned: false,
    pricingUrl: "https://wise.com/us/pricing/",
    verified: false,
  },
  {
    id: "payoneer",
    name: "Payoneer (Receiving Est.)",
    currency: "USD",
    domesticPct: 3.0,
    domesticFixed: 0.0,
    internationalSurchargePct: 1.0,
    fxConversionPct: 2.0,
    methodAdjustPct: { card: 0, wallet: 0, bankDebit: -2.0, sepa: -2.0, appleGooglePay: 0 },
    refundFeeReturned: false,
    pricingUrl: "https://www.payoneer.com/about/fees/",
    verified: false,
  },
];

export const DEFAULT_CUSTOM_PROVIDER: PaymentProviderConfig = {
  id: "custom",
  name: "Custom Processor",
  currency: "USD",
  domesticPct: 2.9,
  domesticFixed: 0.3,
  internationalSurchargePct: 1.5,
  fxConversionPct: 1.0,
  methodAdjustPct: { card: 0, wallet: 0, bankDebit: 0, sepa: 0, appleGooglePay: 0 },
  refundFeeReturned: false,
  pricingUrl: "",
  verified: true,
};

export function getPaymentProvider(id: PaymentProviderId): PaymentProviderConfig {
  if (id === "custom") return DEFAULT_CUSTOM_PROVIDER;
  return PAYMENT_PROVIDERS.find((p) => p.id === id) ?? PAYMENT_PROVIDERS[0];
}

export function resolvePaymentSubroute(raw: string): PaymentSubroutePreset | null {
  return (PAYMENT_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as PaymentSubroutePreset)
    : null;
}

export interface PaymentCountryPreset {
  code: string;
  label: string;
  currency: string;
  defaultVatPct: number;
}

export const PAYMENT_COUNTRY_PRESETS: readonly PaymentCountryPreset[] = [
  { code: "US", label: "United States", currency: "USD", defaultVatPct: 0 },
  { code: "UK", label: "United Kingdom", currency: "GBP", defaultVatPct: 20 },
  { code: "EU", label: "EU / EEA", currency: "EUR", defaultVatPct: 20 },
  { code: "CA", label: "Canada", currency: "CAD", defaultVatPct: 5 },
  { code: "AU", label: "Australia", currency: "AUD", defaultVatPct: 10 },
  { code: "AE", label: "UAE", currency: "AED", defaultVatPct: 5 },
  { code: "SA", label: "Saudi Arabia", currency: "SAR", defaultVatPct: 15 },
  { code: "IN", label: "India", currency: "INR", defaultVatPct: 18 },
  { code: "BR", label: "Brazil", currency: "BRL", defaultVatPct: 0 },
  { code: "JP", label: "Japan", currency: "JPY", defaultVatPct: 10 },
];

export const QUICK_PAYMENT_AMOUNTS = [10, 50, 100, 500, 1000] as const;

export interface PaymentExamplePreset {
  id: "freelancerInvoice" | "digitalProduct" | "subscription";
  amount: number;
  ordersPerMonth: number;
  mode: PaymentFeeMode;
  provider: PaymentProviderId;
  international: boolean;
}

export const PAYMENT_EXAMPLE_PRESETS: readonly PaymentExamplePreset[] = [
  { id: "freelancerInvoice", amount: 500, ordersPerMonth: 10, mode: "reverse", provider: "stripe", international: false },
  { id: "digitalProduct", amount: 49, ordersPerMonth: 120, mode: "forward", provider: "stripe", international: false },
  { id: "subscription", amount: 29, ordersPerMonth: 350, mode: "forward", provider: "paypal", international: true },
];
