import React from "react";
import type { CategoryId } from "@/lib/calculators";

const CATEGORY_TONES: Record<CategoryId, string> = {
  finance:
    "border-amber-500/25 bg-gradient-to-b from-amber-50 to-amber-100/70 text-amber-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-amber-400/25 dark:from-amber-500/15 dark:to-amber-500/5 dark:text-amber-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  currency:
    "border-sky-500/25 bg-gradient-to-b from-sky-50 to-sky-100/70 text-sky-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-sky-400/25 dark:from-sky-500/15 dark:to-sky-500/5 dark:text-sky-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  scientific:
    "border-indigo-500/25 bg-gradient-to-b from-indigo-50 to-indigo-100/70 text-indigo-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-indigo-400/25 dark:from-indigo-500/15 dark:to-indigo-500/5 dark:text-indigo-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  travel:
    "border-teal-500/25 bg-gradient-to-b from-teal-50 to-teal-100/70 text-teal-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-teal-400/25 dark:from-teal-500/15 dark:to-teal-500/5 dark:text-teal-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  construction:
    "border-orange-500/25 bg-gradient-to-b from-orange-50 to-orange-100/70 text-orange-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-orange-400/25 dark:from-orange-500/15 dark:to-orange-500/5 dark:text-orange-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  energy:
    "border-emerald-500/25 bg-gradient-to-b from-emerald-50 to-emerald-100/70 text-emerald-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-emerald-400/25 dark:from-emerald-500/15 dark:to-emerald-500/5 dark:text-emerald-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  health:
    "border-rose-500/25 bg-gradient-to-b from-rose-50 to-rose-100/70 text-rose-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-rose-400/25 dark:from-rose-500/15 dark:to-rose-500/5 dark:text-rose-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  publishing:
    "border-cyan-500/25 bg-gradient-to-b from-cyan-50 to-cyan-100/70 text-cyan-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-cyan-400/25 dark:from-cyan-500/15 dark:to-cyan-500/5 dark:text-cyan-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  tech:
    "border-violet-500/25 bg-gradient-to-b from-violet-50 to-violet-100/70 text-violet-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-violet-400/25 dark:from-violet-500/15 dark:to-violet-500/5 dark:text-violet-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  education:
    "border-blue-500/25 bg-gradient-to-b from-blue-50 to-blue-100/70 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-blue-400/25 dark:from-blue-500/15 dark:to-blue-500/5 dark:text-blue-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  practical:
    "border-lime-600/25 bg-gradient-to-b from-lime-50 to-lime-100/70 text-lime-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-lime-400/25 dark:from-lime-500/15 dark:to-lime-500/5 dark:text-lime-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  datetime:
    "border-slate-400/30 bg-gradient-to-b from-slate-100 to-slate-200/70 text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-slate-400/25 dark:from-slate-500/15 dark:to-slate-500/5 dark:text-slate-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  ecommerce:
    "border-fuchsia-500/25 bg-gradient-to-b from-fuchsia-50 to-fuchsia-100/70 text-fuchsia-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-fuchsia-400/25 dark:from-fuchsia-500/15 dark:to-fuchsia-500/5 dark:text-fuchsia-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  trending:
    "border-amber-600/30 bg-gradient-to-b from-amber-50 to-orange-100/70 text-amber-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-amber-400/30 dark:from-amber-500/20 dark:to-orange-500/10 dark:text-amber-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
};

const ACTIVE_TONES: Record<CategoryId, string> = {
  finance:
    "border-amber-500/60 bg-amber-500 text-white shadow-sm dark:border-amber-400/60 dark:bg-amber-400 dark:text-slate-950",
  currency:
    "border-sky-600/60 bg-sky-600 text-white shadow-sm dark:border-sky-400/60 dark:bg-sky-400 dark:text-slate-950",
  scientific:
    "border-indigo-600/60 bg-indigo-600 text-white shadow-sm dark:border-indigo-400/60 dark:bg-indigo-400 dark:text-slate-950",
  travel:
    "border-teal-600/60 bg-teal-600 text-white shadow-sm dark:border-teal-400/60 dark:bg-teal-400 dark:text-slate-950",
  construction:
    "border-orange-600/60 bg-orange-600 text-white shadow-sm dark:border-orange-400/60 dark:bg-orange-400 dark:text-slate-950",
  energy:
    "border-emerald-600/60 bg-emerald-600 text-white shadow-sm dark:border-emerald-400/60 dark:bg-emerald-400 dark:text-slate-950",
  health:
    "border-rose-600/60 bg-rose-600 text-white shadow-sm dark:border-rose-400/60 dark:bg-rose-400 dark:text-slate-950",
  publishing:
    "border-cyan-600/60 bg-cyan-600 text-white shadow-sm dark:border-cyan-400/60 dark:bg-cyan-400 dark:text-slate-950",
  tech:
    "border-violet-600/60 bg-violet-600 text-white shadow-sm dark:border-violet-400/60 dark:bg-violet-400 dark:text-slate-950",
  education:
    "border-blue-600/60 bg-blue-600 text-white shadow-sm dark:border-blue-400/60 dark:bg-blue-400 dark:text-slate-950",
  practical:
    "border-lime-600/60 bg-lime-600 text-white shadow-sm dark:border-lime-400/60 dark:bg-lime-400 dark:text-slate-950",
  datetime:
    "border-slate-600/60 bg-slate-700 text-white shadow-sm dark:border-slate-400/60 dark:bg-slate-300 dark:text-slate-950",
  ecommerce:
    "border-fuchsia-600/60 bg-fuchsia-600 text-white shadow-sm dark:border-fuchsia-400/60 dark:bg-fuchsia-400 dark:text-slate-950",
  trending:
    "border-amber-600/60 bg-amber-600 text-white shadow-sm dark:border-amber-400/60 dark:bg-amber-400 dark:text-slate-950",
};

function renderGlyph(slug: string, category: CategoryId) {
  switch (slug) {
    case "compound-interest":
      return (
        <>
          <path d="M4 19h16" />
          <path d="M6 16v-2" />
          <path d="M10 16v-5" />
          <path d="M14 16V9" />
          <path d="M18 16V5" />
          <path d="M5 12c4-1 8-3 13-7" />
          <path d="M15 5h3v3" />
        </>
      );

    case "mortgage-amortization":
      return (
        <>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V19a1 1 0 001 1h12a1 1 0 001-1V9.5" />
          <path d="M9.5 16l5-5" />
          <circle cx="10" cy="11.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14" cy="15.5" r="1" fill="currentColor" stroke="none" />
        </>
      );

    case "npv-irr":
      return (
        <>
          <path d="M3 12h18" />
          <rect x="4.5" y="12" width="3" height="6" rx="0.7" fill="currentColor" fillOpacity="0.2" />
          <rect x="10.5" y="7" width="3" height="5" rx="0.7" />
          <rect x="16.5" y="4" width="3" height="8" rx="0.7" fill="currentColor" fillOpacity="0.2" />
          <path d="M5 9l6-3 7-2" />
        </>
      );

    case "retirement-fire":
      return (
        <>
          <path d="M3 18h18" />
          <path d="M6 18a6 6 0 0112 0" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 3v3" />
          <path d="M5.6 6.6l2.1 2.1" />
          <path d="M18.4 6.6l-2.1 2.1" />
          <path d="M12 18v-5" />
          <path d="M9.5 15.5L12 13l2.5 2.5" />
        </>
      );

    case "global-vat-gst":
      return (
        <>
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
          <path d="M9 13l6-6" />
          <circle cx="9.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
          <path d="M9 16h6" />
        </>
      );

    case "progressive-income-tax":
      return (
        <>
          <path d="M4 19h16" />
          <rect x="5" y="13" width="4" height="6" rx="0.6" />
          <rect x="10" y="9" width="4" height="10" rx="0.6" fill="currentColor" fillOpacity="0.16" />
          <rect x="15" y="5" width="4" height="14" rx="0.6" fill="currentColor" fillOpacity="0.28" />
        </>
      );

    case "currency-converter":
      return (
        <>
          <path d="M7 7h11l-3-3" />
          <path d="M17 17H6l3 3" />
          <circle cx="8" cy="12" r="3.5" fill="currentColor" fillOpacity="0.15" />
          <circle cx="16" cy="12" r="3.5" />
        </>
      );

    case "forex-pip-position":
      return (
        <>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" fillOpacity="0.22" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </>
      );

    case "scientific-functions":
      return (
        <>
          <path d="M3 12h18" opacity="0.45" />
          <path d="M12 3v18" opacity="0.45" />
          <path d="M4 15c2.2-7 4.8-7 7 0s4.8 7 9-6" />
        </>
      );

    case "statistics-normal":
      return (
        <>
          <path d="M3 18h18" />
          <path d="M12 5v13" opacity="0.45" strokeDasharray="2 2" />
          <path d="M3.5 18c3 0 4.5-12 8.5-12s5.5 12 8.5 12" fill="currentColor" fillOpacity="0.14" />
        </>
      );

    case "unit-converter":
      return (
        <>
          <rect x="3" y="8" width="18" height="8" rx="1.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M7 8v3M10.5 8v4M14 8v3M17.5 8v4" />
        </>
      );

    case "ev-trip-planner":
      return (
        <>
          <rect x="3" y="7" width="16" height="10" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M19 10h2v4h-2" />
          <path d="M11.5 9L9 12.5h3l-1 3 3-3.5h-3l.5-3z" fill="currentColor" stroke="none" />
        </>
      );

    case "concrete-slab":
      return (
        <>
          <polygon points="12,4 21,8.5 12,13 3,8.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M3 8.5v6L12 19l9-4.5v-6" />
          <path d="M12 13v6" />
        </>
      );

    case "solar-pv-sizing":
      return (
        <>
          <circle cx="17.5" cy="5.5" r="2.2" fill="currentColor" fillOpacity="0.25" />
          <path d="M4 18l3-8h10l3 8H4z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 10v8M6 14h12" />
          <path d="M9 20h6" />
        </>
      );

    case "bmr-tdee-macros":
      return (
        <>
          <path
            d="M12 20s-7-4.5-8.5-9.2C2.3 7.4 4.8 4.5 8 4.5c1.8 0 3.3 1 4 2.3.7-1.3 2.2-2.3 4-2.3 3.2 0 5.7 2.9 4.5 6.3C19 15.5 12 20 12 20z"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M7.5 12h2l1.3-2.5 2 5 1.4-2.5h2.3" />
        </>
      );

    case "roi-cagr":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 3.5V12l6 6" />
          <path d="M8.5 14.5l3-3 2 1.5 3.5-4" />
        </>
      );

    case "forex-profit-loss":
      return (
        <>
          <path d="M7 4v16M17 4v16" opacity="0.5" />
          <rect x="5" y="7" width="4" height="7" rx="0.8" fill="currentColor" fillOpacity="0.24" />
          <rect x="15" y="10" width="4" height="6" rx="0.8" />
          <path d="M3 19h18" />
        </>
      );

    case "quadratic-solver":
      return (
        <>
          <path d="M3 16h18" opacity="0.45" />
          <path d="M12 3v18" opacity="0.45" />
          <path d="M5 5c2.2 14.5 11.8 14.5 14 0" />
          <circle cx="7.4" cy="16" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="16.6" cy="16" r="1.3" fill="currentColor" stroke="none" />
        </>
      );

    case "fuel-efficiency":
      return (
        <>
          <rect x="4" y="4" width="10" height="16" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M7 8h4v4H7z" />
          <path d="M14 9h2.5a1.5 1.5 0 011.5 1.5V17a1.5 1.5 0 003 0v-6.5l-2-2.5" />
        </>
      );

    case "tile-flooring":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="1.5" />
          <path d="M12 4v16M4 12h16" />
          <rect x="4" y="4" width="8" height="8" fill="currentColor" fillOpacity="0.18" stroke="none" />
          <rect x="12" y="12" width="8" height="8" fill="currentColor" fillOpacity="0.18" stroke="none" />
        </>
      );

    case "overtime-gross-pay":
      return (
        <>
          <circle cx="11" cy="12" r="7.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M11 8v4l2.8 1.8" />
          <path d="M18.5 5v4M16.5 7h4" />
        </>
      );

    case "margin-breakeven":
      return (
        <>
          <path d="M4 19h16" />
          <path d="M5 17L19 6" />
          <path d="M5 11l14 3" opacity="0.65" />
          <circle cx="11.5" cy="12" r="1.8" fill="currentColor" fillOpacity="0.3" />
        </>
      );

    case "saas-unit-economics":
      return (
        <>
          <path d="M17 8a5.5 5.5 0 00-9.6-2" />
          <path d="M7 16a5.5 5.5 0 009.6 2" />
          <path d="M6 4v3h3" />
          <path d="M18 20v-3h-3" />
          <path d="M12 9v6M10 10.5c0-.8.9-1.5 2-1.5s2 .7 2 1.5-.9 1.3-2 1.5-2 .7-2 1.5.9 1.5 2 1.5 2-.7 2-1.5" />
        </>
      );

    case "percentage-ratio":
      return (
        <>
          <path d="M6 18L18 6" />
          <circle cx="7.5" cy="7.5" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <circle cx="16.5" cy="16.5" r="2.2" fill="currentColor" fillOpacity="0.2" />
        </>
      );

    case "ohms-law":
    case "electrical-power":
    case "electricity-cost":
    case "voltage-drop":
    case "wire-gauge":
    case "power-factor":
    case "capacitor-bank":
    case "generator-sizing":
      return (
        <>
          <path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" fill="currentColor" fillOpacity="0.18" />
        </>
      );

    case "battery-capacity":
    case "battery-runtime":
    case "solar-battery-bank":
    case "solar-charge-controller":
    case "inverter-sizing":
      return (
        <>
          <rect x="4" y="7" width="14" height="10" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M18 10h2v4h-2" />
          <path d="M9 12h4M11 10v4" />
        </>
      );

    case "solar-payback":
      return (
        <>
          <circle cx="12" cy="10" r="4" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 3v1.5M12 15.5V17M5 10H3.5M20.5 10H19M4 20h16" />
        </>
      );

    case "website-earnings":
    case "page-rpm":
    case "adsense-revenue":
    case "ad-ctr-cpm-cpc":
    case "ad-fill-rate":
    case "affiliate-epc":
    case "sponsored-post-pricing":
    case "media-kit-pricing":
    case "newsletter-revenue":
    case "digital-product-profit":
    case "content-roi":
    case "traffic-revenue-goal":
      return (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fillOpacity="0.1" />
          <path d="M3 8.5h18" />
          <path d="M7 16l3-3 3 2 4-4" />
        </>
      );

    case "wedding-budget":
    case "wedding-guest-count":
    case "event-budget":
      return (
        <>
          <path d="M12 20s-7-4.5-7-9.5a4 4 0 017-2.6 4 4 0 017 2.6c0 5-7 9.5-7 9.5z" fill="currentColor" fillOpacity="0.18" />
        </>
      );

    case "moving-cost":
    case "car-ownership-cost":
    case "car-rental-cost":
    case "vehicle-depreciation":
      return (
        <>
          <path d="M4 14l2-5h10l3 5v4H4v-4z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="7.5" cy="18" r="1.8" />
          <circle cx="16.5" cy="18" r="1.8" />
        </>
      );

    case "flight-duration":
    case "flight-layover":
    case "passport-validity":
    case "visa-stay-days":
    case "travel-budget":
    case "baggage-allowance":
    case "esim-data-planner":
    case "customs-duty":
    case "hotel-comparison":
      return (
        <>
          <path d="M3 12l18-7-4 15-5-6-9-2z" fill="currentColor" fillOpacity="0.15" />
          <path d="M12 14l-2 5" />
        </>
      );

    case "business-days":
    case "age-date-diff":
    case "timezone-converter":
      return (
        <>
          <rect x="3.5" y="5" width="17" height="15" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M3.5 9.5h17M8 3v4M16 3v4M9 14l2 2 4-4" />
        </>
      );

    case "calorie-deficit":
    case "one-rep-max":
    case "body-surface-area":
    case "bmi-body-fat":
      return (
        <>
          <path d="M3 12h4l2.5-5 4 10 2.5-5H21" />
        </>
      );

    case "pool-volume":
    case "paint-coverage":
    case "renovation-budget":
      return (
        <>
          <path d="M4 10l8-5 8 5v9a1 1 0 01-1 1H5a1 1 0 01-1-1v-9z" fill="currentColor" fillOpacity="0.12" />
          <path d="M9 14h6M9 17h4" />
        </>
      );

    case "crypto-converter":
    case "crypto-liquidation":
    case "multi-currency-converter":
    case "currency-exchange-fee":
    case "international-money-transfer":
    case "forex-margin":
    case "forex-spread-cost":
      return (
        <>
          <circle cx="9.5" cy="12" r="5.5" fill="currentColor" fillOpacity="0.15" />
          <circle cx="15.5" cy="12" r="5.5" />
        </>
      );

    case "ai-token-cost":
      return (
        <>
          <path d="M12 3l2.2 5.2L19.5 10l-5.3 1.8L12 17l-2.2-5.2L4.5 10l5.3-1.8L12 3z" fill="currentColor" fillOpacity="0.16" />
          <path d="M18.5 16.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9z" />
        </>
      );

    case "creator-earnings-calculator":
      return (
        <>
          <rect x="3" y="5" width="18" height="14" rx="3.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M10 9.2l5 2.8-5 2.8V9.2z" fill="currentColor" />
        </>
      );

    case "api-rate-limit-capacity":
      return (
        <>
          <path d="M4 17a8 8 0 0116 0" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 17l4.2-4.8M7 17h10" />
          <circle cx="12" cy="17" r="1.4" fill="currentColor" />
        </>
      );

    case "freelance-rate":
      return (
        <>
          <rect x="3" y="6.5" width="18" height="12.5" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 6.5V5a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0115 5v1.5" />
          <path d="M3 11.5h18M10.5 11.5v2.2h3v-2.2" />
        </>
      );

    case "invoice-late-fee-calculator":
      return (
        <>
          <path d="M6 3.5h9l4 4v13H6v-17z" fill="currentColor" fillOpacity="0.14" />
          <path d="M15 3.5v4h4M9 11.5h6M9 15h3.5" />
          <circle cx="16.5" cy="16.5" r="3" />
          <path d="M16.5 15v1.5l1 .8" />
        </>
      );

    case "chargeback-dispute-ratio":
      return (
        <>
          <path d="M12 3.5l7 2.8v5.1c0 4.5-2.9 7.8-7 9.1-4.1-1.3-7-4.6-7-9.1V6.3L12 3.5z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 8.2v4.3M12 15.6h.01" />
        </>
      );

    case "rent-vs-buy":
      return (
        <>
          <path d="M3.5 10.5L12 4l8.5 6.5v8.5a1 1 0 01-1 1h-15a1 1 0 01-1-1v-8.5z" fill="currentColor" fillOpacity="0.14" />
          <path d="M9.5 20v-5.5h5V20M16.5 7.5a2 2 0 112 2l-2 2" />
        </>
      );

    case "debt-to-income":
      return (
        <>
          <path d="M4 17a8 8 0 0116 0" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 17l3.5-5.5M6.5 17h11M7.5 10.5l1.2 1.2M16.5 10.5l-1.2 1.2M12 8.5v1.8" />
        </>
      );

    case "net-worth-calculator":
      return (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M7.5 15l3.2-3.5 2.6 2.2 3.7-4.7M14.5 9h2.5v2.5" />
        </>
      );

    case "student-loan-payoff":
      return (
        <>
          <path d="M3 9.5L12 5l9 4.5-9 4.5-9-4.5z" fill="currentColor" fillOpacity="0.16" />
          <path d="M7 12.2v4.3c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-4.3M20.5 10.5v4.5" />
        </>
      );

    case "loan-comparison-calculator":
      return (
        <>
          <rect x="3.5" y="5" width="7.5" height="14" rx="1.8" fill="currentColor" fillOpacity="0.14" />
          <rect x="13" y="5" width="7.5" height="14" rx="1.8" fill="currentColor" fillOpacity="0.14" />
          <path d="M6 10h2.5M6 13.5h2.5M15.5 10H18M15.5 13.5H18" />
        </>
      );

    case "road-trip-cost-split":
      return (
        <>
          <path d="M4 18l3.5-12h9L20 18" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 7v2.5M12 12.5V15M12 17.5v.5M7 18h10" />
          <circle cx="17.5" cy="7.5" r="2.5" />
        </>
      );

    case "caffeine-intake-half-life-calculator":
      return (
        <>
          <path d="M5 9h11v5a5 5 0 01-5 5h-1a5 5 0 01-5-5V9z" fill="currentColor" fillOpacity="0.14" />
          <path d="M16 10h2a2.5 2.5 0 010 5h-2M8 5.5c0 1.2 1 1.2 1 2.4M12 5.5c0 1.2 1 1.2 1 2.4" />
        </>
      );

    case "steps-to-calories-distance-calculator":
      return (
        <>
          <ellipse cx="8.5" cy="9" rx="2.5" ry="3.8" fill="currentColor" fillOpacity="0.16" />
          <ellipse cx="15.5" cy="14" rx="2.5" ry="3.8" fill="currentColor" fillOpacity="0.16" />
          <circle cx="8.5" cy="15.5" r="1.4" />
          <circle cx="15.5" cy="8.5" r="1.4" />
        </>
      );

    case "file-download-upload-time-calculator":
      return (
        <>
          <path d="M8 4v11M8 15l-3.5-3.5M8 15l3.5-3.5" />
          <path d="M16 20V9M16 9l-3.5 3.5M16 9l3.5 3.5" />
          <path d="M4 19h16" strokeOpacity="0.45" />
        </>
      );

    case "3d-printing-filament-electricity-cost-calculator":
      return (
        <>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
          <path d="M9 1.5h6" strokeOpacity="0.6" />
        </>
      );

    case "btu-room-air-conditioner-sizing-calculator":
      return (
        <>
          <rect x="3" y="5" width="18" height="9" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M7 10h10" strokeOpacity="0.6" />
          <path d="M8 17c-.6 1-1.2 1.8-.8 3M12 17c-.6 1-1.2 1.8-.8 3M16 17c-.6 1-1.2 1.8-.8 3" />
        </>
      );

    case "battery-bank-capacity-backup-runtime-calculator":
      return (
        <>
          <rect x="4" y="7" width="14" height="10" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M18 10h2v4h-2" />
          <path d="M11.5 9.5L9.5 12h3l-2 2.5" />
        </>
      );

    case "roommate-rent-utility-split-calculator":
      return (
        <>
          <path d="M3.5 10.5L12 4l8.5 6.5V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9.5z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 10v11" />
          <circle cx="8.2" cy="14" r="1.4" />
          <circle cx="15.8" cy="14" r="1.4" />
        </>
      );

    case "pet-ownership-monthly-lifetime-cost-calculator":
      return (
        <>
          <circle cx="7.5" cy="9.5" r="1.7" fill="currentColor" fillOpacity="0.2" />
          <circle cx="11" cy="6.8" r="1.7" fill="currentColor" fillOpacity="0.2" />
          <circle cx="15" cy="7.2" r="1.7" fill="currentColor" fillOpacity="0.2" />
          <circle cx="17.8" cy="10.4" r="1.6" fill="currentColor" fillOpacity="0.2" />
          <path d="M12.2 12c-2.6 0-4.7 2-4.7 4.2 0 1.4 1.1 2.5 2.5 2.5.8 0 1.5-.3 2.2-.3s1.4.3 2.2.3c1.4 0 2.5-1.1 2.5-2.5 0-2.2-2.1-4.2-4.7-4.2z" fill="currentColor" fillOpacity="0.16" />
        </>
      );

    case "group-trip-expense-debt-settler-calculator":
      return (
        <>
          <path d="M3 12l18-7-7 18-3-7-8-4z" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 10l-4 4" strokeOpacity="0.65" />
        </>
      );

    case "personal-carbon-footprint-offset-calculator":
      return (
        <>
          <path d="M12 21c4.5-2 7-6.2 7-11.2 0-2-.5-4-1.5-5.8-4 .3-8.5 2.8-10.7 6.5C5.6 12.6 5.2 15 6 17.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M5 20c2.2-4 5.5-7 10-9.5" />
        </>
      );

    case "llm-vram-estimator":
      return (
        <>
          <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" fillOpacity="0.15" />
          <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" />
          <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
        </>
      );

    case "cloud-server-cost":
      return (
        <>
          <path d="M6.5 18h11a4 4 0 00.8-7.9A5.5 5.5 0 007.4 8.5 4.2 4.2 0 006.5 18z" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 14h6M12 11.5v5" />
        </>
      );

    case "data-storage-converter":
      return (
        <>
          <ellipse cx="12" cy="6.5" rx="7" ry="2.8" fill="currentColor" fillOpacity="0.16" />
          <path d="M5 6.5v5c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-5" />
          <path d="M5 11.5v5.5c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-5.5" />
        </>
      );

    case "password-entropy":
      return (
        <>
          <rect x="5" y="10.5" width="14" height="9.5" rx="2" fill="currentColor" fillOpacity="0.15" />
          <path d="M8.5 10.5V7.8a3.5 3.5 0 017 0v2.7" />
          <circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" />
        </>
      );

    case "cidr-subnet-calculator":
      return (
        <>
          <circle cx="12" cy="5.5" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <circle cx="5.5" cy="18" r="2.2" />
          <circle cx="12" cy="18" r="2.2" />
          <circle cx="18.5" cy="18" r="2.2" />
          <path d="M12 7.7V12M5.5 15.8V12h13v3.8M12 12v3.8" />
        </>
      );

    case "bandwidth-throughput":
      return (
        <>
          <path d="M4 13a8 8 0 0116 0" />
          <path d="M7.5 13a4.5 4.5 0 019 0" />
          <path d="M12 13l4-3.5" />
          <circle cx="12" cy="13" r="1.5" fill="currentColor" stroke="none" />
          <path d="M6 18h12" />
        </>
      );

    case "raid-storage-capacity":
      return (
        <>
          <rect x="4" y="4.5" width="16" height="4.2" rx="1.2" fill="currentColor" fillOpacity="0.14" />
          <rect x="4" y="10" width="16" height="4.2" rx="1.2" fill="currentColor" fillOpacity="0.14" />
          <rect x="4" y="15.5" width="16" height="4.2" rx="1.2" fill="currentColor" fillOpacity="0.14" />
          <circle cx="7.5" cy="6.6" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="7.5" cy="12.1" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="7.5" cy="17.6" r="0.8" fill="currentColor" stroke="none" />
        </>
      );

    case "base-number-converter":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="2.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 9.2h2.2M9.1 7.6v3.2M14.2 9.2a1.4 1.4 0 112.8 0v1a1.4 1.4 0 11-2.8 0v-1zM8 15.8h8" />
        </>
      );

    case "uptime-sla-downtime":
      return (
        <>
          <path d="M12 3.5l7 2.8v5.1c0 4.5-2.9 7.8-7 9.1-4.1-1.3-7-4.6-7-9.1V6.3L12 3.5z" fill="currentColor" fillOpacity="0.14" />
          <path d="M8.5 12l2.3 2.3 4.7-4.8" />
        </>
      );

    case "gpa-calculator":
      return (
        <>
          <path d="M2.5 9.5L12 5l9.5 4.5L12 14 2.5 9.5z" fill="currentColor" fillOpacity="0.16" />
          <path d="M6.5 11.6v4.6c1.5 1.3 3.4 2 5.5 2s4-.7 5.5-2v-4.6" />
          <path d="M20 10.5v5" />
        </>
      );

    case "weighted-grade-final":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      );

    case "reading-speed-time":
      return (
        <>
          <path d="M4 5.5h5.5A2.5 2.5 0 0112 8v11a2 2 0 00-2-2H4V5.5z" fill="currentColor" fillOpacity="0.14" />
          <path d="M20 5.5h-5.5A2.5 2.5 0 0012 8v11a2 2 0 012-2h6V5.5z" />
        </>
      );

    case "typing-speed-wpm":
      return (
        <>
          <rect x="3" y="6.5" width="18" height="11" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M6.5 10h1.5M10 10h1.5M13.5 10H15M17 10h.5M7 14h10" />
        </>
      );

    case "exam-study-planner":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 3.5v3M16 3.5v3M4 9.5h16" />
          <path d="M8.5 13.5l2 2 4.5-4" />
        </>
      );

    case "test-score-percentage":
      return (
        <>
          <path d="M6 4h12a1 1 0 011 1v14a1 1 0 01-1 1H6a1 1 0 01-1-1V5a1 1 0 011-1z" fill="currentColor" fillOpacity="0.12" />
          <path d="M8.5 9.5l1.5 1.5 3-3M8.5 15h7" />
        </>
      );

    case "attendance-percentage":
      return (
        <>
          <circle cx="9.5" cy="8.5" r="3" fill="currentColor" fillOpacity="0.16" />
          <path d="M4 19a5.5 5.5 0 0111 0" />
          <path d="M15.5 12l1.8 1.8 3.2-3.6" />
        </>
      );

    case "cgpa-percentage-converter":
      return (
        <>
          <path d="M7 8h11M15 5l3 3-3 3" />
          <path d="M17 16H6M9 13l-3 3 3 3" />
        </>
      );

    case "pomodoro-focus-planner":
      return (
        <>
          <circle cx="12" cy="13" r="7.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 13V8.8M12 13l3 1.8M9.5 3.5h5M12 3.5v2" />
        </>
      );

    case "spaced-repetition-planner":
      return (
        <>
          <rect x="4" y="7" width="13" height="12" rx="2" fill="currentColor" fillOpacity="0.16" />
          <path d="M7.5 4.5H18a2 2 0 012 2v8" />
          <path d="M8 12h5M8 15h3.5" />
        </>
      );

    case "time-duration-adder":
      return (
        <>
          <circle cx="10.5" cy="12" r="6.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M10.5 8.5V12l2.2 1.5" />
          <path d="M19 9v6M16 12h6" />
        </>
      );

    case "work-hours-timesheet":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 3.5v3M16 3.5v3M4 9.5h16" />
          <path d="M9 14l2 2 4-4" />
        </>
      );

    case "date-add-subtract":
      return (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2.2" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 3v4M16 3v4M4 9.5h16" />
          <path d="M8.5 14h3M10 12.5v3M13.5 14h2.5" />
        </>
      );

    case "unix-timestamp-converter":
      return (
        <>
          <rect x="3.5" y="6" width="17" height="12" rx="2.2" fill="currentColor" fillOpacity="0.14" />
          <path d="M7 10.5h3.5M7 14h6.5M14.5 9.5l2.5 2.5-2.5 2.5" />
        </>
      );

    case "countdown-to-event":
      return (
        <>
          <path d="M7 4h10M7 20h10" />
          <path d="M8.2 4c0 4.5 3.8 5.2 3.8 8s-3.8 3.5-3.8 8M15.8 4c0 4.5-3.8 5.2-3.8 8s3.8 3.5 3.8 8" fill="currentColor" fillOpacity="0.15" />
        </>
      );

    case "week-number-calendar":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2.2" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 3v4M16 3v4M4 9.5h16" />
          <rect x="7" y="12.5" width="10" height="3.2" rx="1" fill="currentColor" stroke="none" opacity="0.7" />
        </>
      );

    case "meeting-overlap-planner":
      return (
        <>
          <circle cx="9" cy="12" r="5.5" fill="currentColor" fillOpacity="0.14" />
          <circle cx="15" cy="12" r="5.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 8.2v7.6" opacity="0.8" />
        </>
      );

    case "sleep-cycle-calculator":
      return (
        <>
          <path d="M18.5 14.2A7 7 0 019.8 5.5a7.2 7.2 0 108.7 8.7z" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 5l.6 1.6L18.2 7.2l-1.6.6L16 9.4l-.6-1.6-1.6-.6 1.6-.6z" fill="currentColor" stroke="none" />
        </>
      );

    case "leap-year-calendar-stats":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2.2" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 3v4M16 3v4M4 9.5h16" />
          <circle cx="12" cy="14.7" r="2.6" fill="currentColor" fillOpacity="0.3" />
        </>
      );

    case "age-on-planets":
      return (
        <>
          <circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity="0.18" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.4" transform="rotate(-22 12 12)" />
          <circle cx="19.5" cy="9" r="1.2" fill="currentColor" stroke="none" />
        </>
      );

    case "discount-price-calculator":
      return (
        <>
          <path d="M20.5 13.5l-7 7a2 2 0 01-2.8 0l-7.2-7.2V3.5h9.8l7.2 7.2a2 2 0 010 2.8z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
          <path d="M11 15l4-4" />
        </>
      );

    case "roas-breakeven":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 14l2.5-2.5L13 14l3-4" />
          <path d="M14 10h2v2" />
        </>
      );

    case "marketplace-seller-profit":
      return (
        <>
          <path d="M4 9l1.5-4h13L20 9v2a2.5 2.5 0 01-5 0 2.5 2.5 0 01-5 0 2.5 2.5 0 01-5 0V9z" fill="currentColor" fillOpacity="0.15" />
          <path d="M6 13.5V19h12v-5.5" />
        </>
      );

    case "dropshipping-profit":
      return (
        <>
          <path d="M3.5 8.5L12 4l8.5 4.5v7L12 20l-8.5-4.5v-7z" fill="currentColor" fillOpacity="0.14" />
          <path d="M3.5 8.5L12 13l8.5-4.5M12 13v7" />
        </>
      );

    case "inventory-turnover":
      return (
        <>
          <path d="M4 12a8 8 0 0114.2-5" />
          <path d="M18.5 3.5V7H15" />
          <path d="M20 12a8 8 0 01-14.2 5" />
          <path d="M5.5 20.5V17H9" />
        </>
      );

    case "eoq-reorder-quantity":
      return (
        <>
          <rect x="4" y="13" width="6" height="7" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="14" y="13" width="6" height="7" rx="1" fill="currentColor" fillOpacity="0.18" />
          <rect x="9" y="5" width="6" height="6" rx="1" />
        </>
      );

    case "safety-stock-reorder":
      return (
        <>
          <path d="M12 3l8 3.5v5c0 4.5-3.2 8.2-8 9.5-4.8-1.3-8-5-8-9.5v-5L12 3z" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 12l2 2 4-4" />
        </>
      );

    case "ab-test-significance":
      return (
        <>
          <rect x="3.5" y="5" width="7.5" height="14" rx="1.6" fill="currentColor" fillOpacity="0.14" />
          <rect x="13" y="5" width="7.5" height="14" rx="1.6" />
          <path d="M6.2 14h2M7.2 10v4M15.8 12h2" />
        </>
      );

    case "cart-abandonment-recovery":
      return (
        <>
          <path d="M3 5h2.5l2 10h10.5l2-7H7" />
          <circle cx="9.5" cy="18.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="18.5" r="1.4" fill="currentColor" stroke="none" />
        </>
      );

    case "product-pricing-margin":
      return (
        <>
          <path d="M12.5 3.5H5a1.5 1.5 0 0 0-1.5 1.5v7.5L12 21l8.5-8.5L12.5 3.5z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none" />
          <path d="M12 14.5l3-3M11.5 11.5h.01M15.5 14.5h.01" />
        </>
      );

    case "wholesale-retail-pricing":
      return (
        <>
          <path d="M4 18h16M5 14h4v4H5zM10 10h4v8h-4zM15 6h4v12h-4z" fill="currentColor" fillOpacity="0.14" />
        </>
      );

    case "customer-churn-retention":
      return (
        <>
          <circle cx="9.5" cy="8.5" r="3" fill="currentColor" fillOpacity="0.16" />
          <path d="M4 18c.8-3 3-4.5 5.5-4.5S14.2 15 15 18" />
          <path d="M16 11l2 2 3-3" />
        </>
      );

    case "coupon-bundle-aov":
      return (
        <>
          <path d="M3 8h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4V8z" fill="currentColor" fillOpacity="0.14" />
          <path d="M10 8v10M14 11.5l2.5 2.5" strokeDasharray="2 2" />
        </>
      );

    case "air-fryer-converter":
      return (
        <>
          <rect x="5" y="4" width="14" height="16" rx="3" fill="currentColor" fillOpacity="0.14" />
          <path d="M5 10h14" />
          <path d="M9.5 14c1.2-1.5 3.8-1.5 5 0M9 17h6" />
          <circle cx="12" cy="7" r="1.2" fill="currentColor" stroke="none" />
        </>
      );

    case "running-pace-calculator":
      return (
        <>
          <circle cx="14.5" cy="5.5" r="1.8" fill="currentColor" fillOpacity="0.24" />
          <path d="M7 13l3.5-3 3 2 3-2.5" />
          <path d="M10.5 10l-1.5 5 4.5 1.5 1 3.5" />
          <path d="M4 17h4" opacity="0.55" />
        </>
      );

    case "hydration-water-intake":
      return (
        <>
          <path
            d="M12 3.5s6.5 7 6.5 11.5a6.5 6.5 0 01-13 0C5.5 10.5 12 3.5 12 3.5z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M9.5 16a3 3 0 003 2.5" />
        </>
      );

    case "coffee-brew-ratio":
      return (
        <>
          <path d="M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5V9z" fill="currentColor" fillOpacity="0.14" />
          <path d="M16 10h2a2.5 2.5 0 010 5h-2" />
          <path d="M8 5.5c0-1 1-1.5 1-2.5M12 5.5c0-1 1-1.5 1-2.5" />
        </>
      );

    case "ideal-body-weight":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 9a4 4 0 018 0" />
          <path d="M12 10l2-2" />
          <path d="M8 16h8" />
        </>
      );

    case "carbon-footprint-estimator":
      return (
        <>
          <path
            d="M6 19c0-7 5-13 13-14-1 8-7 13-13 14z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M6 19c2-4 5.5-7 10-9.5" />
        </>
      );

    case "streaming-watch-time":
      return (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
        </>
      );

    case "home-internet-speed-needs":
      return (
        <>
          <path d="M4 10a12 12 0 0116 0" />
          <path d="M7 13.5a7.5 7.5 0 0110 0" />
          <path d="M10 17a3.2 3.2 0 014 0" />
          <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
        </>
      );

    case "screen-ppi-resolution":
      return (
        <>
          <rect x="3" y="4" width="18" height="13" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 20h8M12 17v3" />
          <path d="M7 13l10-6" strokeDasharray="2 2" />
        </>
      );

    case "engagement-rate-calculator":
      return (
        <>
          <path
            d="M12 19.5s-6.5-4-8-8.2C2.9 7.8 5.2 5 8 5c1.7 0 3.1.9 4 2.1C12.9 5.9 14.3 5 16 5c2.8 0 5.1 2.8 4 6.3-1.5 4.2-8 8.2-8 8.2z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M9.5 11.5l2 2 3.5-3.5" />
        </>
      );

    case "screen-time-life-cost":
      return (
        <>
          <rect x="6.5" y="3" width="11" height="18" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M10.5 17.5h3" />
          <circle cx="12" cy="10" r="3" />
          <path d="M12 8.5V10l1.2 1" />
        </>
      );

    case "paint-wallpaper-coverage":
      return (
        <>
          <rect x="4" y="4" width="13" height="6" rx="1.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M17 7h2.5v4.5L11.5 13v3" />
          <rect x="10" y="16" width="3" height="5" rx="1" fill="currentColor" fillOpacity="0.22" />
        </>
      );

    case "rebar-steel-weight":
      return (
        <>
          <path d="M5 18L18 5M7 20L20 7M4 13l7 7M9 8l7 7M13 4l7 7" />
        </>
      );

    case "daily-water-intake":
      return (
        <>
          <path
            d="M12 3.5c3.8 4.8 6.5 8 6.5 11a6.5 6.5 0 01-13 0c0-3 2.7-6.2 6.5-11z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M9.5 14.5a2.8 2.8 0 002.5 2.6" />
        </>
      );

    case "target-heart-rate-zones":
      return (
        <>
          <path
            d="M12 20s-7-4.5-8.5-9.2C2.3 7.4 4.8 4.5 8 4.5c1.8 0 3.3 1 4 2.3.7-1.3 2.2-2.3 4-2.3 3.2 0 5.7 2.9 4.5 6.3C19 15.5 12 20 12 20z"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <path d="M5.5 12h3l1.5-3.2 2 6.4 1.6-3.2H18.5" />
        </>
      );

    case "download-time-bandwidth":
      return (
        <>
          <path d="M12 4v10M8.5 10.5L12 14l3.5-3.5" />
          <path d="M4.5 15.5v2.5a2 2 0 002 2h11a2 2 0 002-2v-2.5" />
          <rect x="4.5" y="15.5" width="15" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.14" stroke="none" />
        </>
      );

    case "cctv-storage-bandwidth":
      return (
        <>
          <path d="M3 8.5l11-3 2 6-11 3-2-6z" fill="currentColor" fillOpacity="0.15" />
          <path d="M16 9l4.5-1.5v5L16 11" />
          <path d="M7.5 13.5V19M4.5 19h6" />
        </>
      );

    case "average-entry-price":
      return (
        <>
          <path d="M4 18h16" />
          <path d="M4 12h16" strokeDasharray="2.2 2.2" opacity="0.8" />
          <path d="M5 7l4.5 3.5 4.5 2 5 3" />
          <circle cx="5" cy="7" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="9.5" cy="10.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="14" cy="12.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="19" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
        </>
      );

    case "risk-reward-breakeven":
      return (
        <>
          <rect x="4" y="4.5" width="16" height="5.5" rx="1.2" fill="currentColor" fillOpacity="0.18" />
          <path d="M4 12h16" />
          <rect x="4" y="14" width="16" height="5.5" rx="1.2" fill="currentColor" fillOpacity="0.08" />
          <path d="M12 7.2h4M8 16.8h4" />
        </>
      );

    case "study-plan-spaced-revision":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2.2" fill="currentColor" fillOpacity="0.13" />
          <path d="M8 3v4M16 3v4M4 9.5h16" />
          <circle cx="8.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="13.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="16.5" r="1" fill="currentColor" stroke="none" />
          <path d="M8.5 16.5h4" />
        </>
      );

    case "appliance-electricity-kwh":
      return (
        <>
          <path d="M13 3L5.5 13h5.5l-1 8L18.5 10.5H13V3z" fill="currentColor" fillOpacity="0.18" />
        </>
      );

    case "habit-savings-compound":
      return (
        <>
          <path d="M5 17.5a7 7 0 0114 0" fill="currentColor" fillOpacity="0.14" />
          <path d="M4 17.5h16M12 10.5V4M9.5 6.5L12 4l2.5 2.5" />
          <circle cx="12" cy="14.2" r="1.4" fill="currentColor" stroke="none" />
        </>
      );

    case "luggage-size-excess-fee":
      return (
        <>
          <rect x="5" y="7" width="14" height="12" rx="2" fill="currentColor" fillOpacity="0.15" />
          <path d="M9 7V5a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0115 5v2" />
          <path d="M8.5 7v12M15.5 7v12M8.5 19v1.5M15.5 19v1.5" />
        </>
      );

    case "battery-charging-time":
      return (
        <>
          <rect x="4" y="7" width="14" height="10" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M18 10h2v4h-2" />
          <path d="M11.5 9L9 12h3l-1.5 3 3-3h-3l1-3z" fill="currentColor" stroke="none" />
        </>
      );

    case "drywall-gypsum-estimator":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="1.8" fill="currentColor" fillOpacity="0.13" />
          <path d="M12 4v16M4 12h16" strokeDasharray="2 1.8" />
          <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="16" cy="16" r="0.9" fill="currentColor" stroke="none" />
        </>
      );

    case "ideal-bedtime-wakeup":
      return (
        <>
          <path d="M19 14.2A7 7 0 019.8 5a7.4 7.4 0 109.2 9.2z" fill="currentColor" fillOpacity="0.16" />
          <path d="M16.5 4.5v3M15 6h3M18.5 9.5l.6 1.2 1.2.6-1.2.6-.6 1.2-.6-1.2-1.2-.6 1.2-.6.6-1.2z" fill="currentColor" stroke="none" />
        </>
      );

    case "wcag-color-contrast":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 010 16V4z" fill="currentColor" fillOpacity="0.28" stroke="none" />
          <path d="M12 4v16" />
        </>
      );

    case "steel-pipe-profile-weight":
      return (
        <>
          <ellipse cx="7.5" cy="12" rx="3" ry="5.5" fill="currentColor" fillOpacity="0.16" />
          <ellipse cx="7.5" cy="12" rx="1.2" ry="2.4" />
          <path d="M7.5 6.5h9a3 5.5 0 010 11h-9" />
          <path d="M12 6.5v11" strokeDasharray="2 1.8" opacity="0.5" />
        </>
      );

    case "daylight-solar-noon":
      return (
        <>
          <path d="M3 16h18" />
          <path d="M6.5 16a5.5 5.5 0 0111 0" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 5v2.5M6.3 7.8l1.7 1.7M17.7 7.8L16 9.5M4 12.5h1.5M18.5 12.5H20" />
          <path d="M7 19h10" opacity="0.6" />
        </>
      );

    case "ovulation-fertile-window":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2.5" />
          <path d="M8 3.5v3M16 3.5v3M4 9.5h16" />
          <path
            d="M12 17.3s-3.4-2.1-3.4-4.2a1.85 1.85 0 013.4-1 1.85 1.85 0 013.4 1c0 2.1-3.4 4.2-3.4 4.2z"
            fill="currentColor"
            fillOpacity="0.28"
          />
        </>
      );

    case "debt-payoff-snowball-avalanche":
      return (
        <>
          <path d="M4 19h16" />
          <rect x="5" y="7" width="3.5" height="12" rx="0.8" fill="currentColor" fillOpacity="0.18" />
          <rect x="10.25" y="11" width="3.5" height="8" rx="0.8" fill="currentColor" fillOpacity="0.18" />
          <rect x="15.5" y="14.5" width="3.5" height="4.5" rx="0.8" fill="currentColor" fillOpacity="0.28" />
          <path d="M5.5 5l6 4 7 3.5M16.5 13.5l2-1-.9-2" />
        </>
      );

    case "zakat-nisab-calculator":
      return (
        <>
          <path d="M12 3v17M7.5 20h9" />
          <path d="M5 7h14" />
          <path d="M5 7l-2.5 5.5a2.7 2.7 0 005 0L5 7z" fill="currentColor" fillOpacity="0.18" />
          <path d="M19 7l-2.5 5.5a2.7 2.7 0 005 0L19 7z" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 4.5l1.2 1.2L12 6.9l-1.2-1.2z" fill="currentColor" stroke="none" />
        </>
      );

    case "gcd-lcm-prime-factors":
      return (
        <>
          <circle cx="8" cy="7" r="2.8" fill="currentColor" fillOpacity="0.18" />
          <circle cx="16" cy="7" r="2.8" fill="currentColor" fillOpacity="0.18" />
          <circle cx="12" cy="17" r="2.8" fill="currentColor" fillOpacity="0.28" />
          <path d="M9.5 9.3L11 14.3M14.5 9.3L13 14.3M10.8 7h2.4" />
        </>
      );

    case "calories-burned-met":
      return (
        <>
          <path
            d="M12.2 3.2c.3 2.5-1.2 4.2-2.2 5.4-.9 1.1-1.3 2.2-1 3.3.1-1 .8-1.9 1.5-2.3.4 2 2.4 2.8 2.4 5.4a4.5 4.5 0 01-4.5 4.5c2.2 1.2 6.6.8 8.3-2.5 1.8-3.6-.1-7.8-2.3-9.8-.5 1.3-1.2 1.9-1.9 2.1.4-2.1-.1-4.2-.3-6.1z"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <path d="M12 20.5a6.5 6.5 0 01-6.5-6.5c0-3.4 2.6-5.5 4.5-7.8" />
        </>
      );

    case "roof-pitch-shingles":
      return (
        <>
          <path d="M2.5 14L12 5l9.5 9" />
          <path d="M5.5 12v7.5h13V12" fill="currentColor" fillOpacity="0.14" />
          <path d="M7.5 11.5l4.5-4.2 4.5 4.2M9.5 19.5v-4.5h5v4.5" />
          <path d="M12 5v4.5" strokeDasharray="1.8 1.6" opacity="0.6" />
        </>
      );

    case "auto-lease-vs-buy":
      return (
        <>
          <path
            d="M4.5 15v-2.2l2-4.3h11l2 4.3V15a1 1 0 01-1 1h-13a1 1 0 01-1-1z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M6.5 12.5h11M7 16v1.8M17 16v1.8" />
          <path d="M8.5 5.2h7M13.5 3.6l2 1.6-2 1.6" />
        </>
      );

    case "child-height-predictor":
      return (
        <>
          <path d="M6 4v16M6 7h2.5M6 10.5h2M6 14h2.5M6 17.5h2" />
          <circle cx="15" cy="7.5" r="2" fill="currentColor" fillOpacity="0.22" />
          <path d="M12.5 12.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5v2.5h-1v5h-3v-5h-1v-2.5z" fill="currentColor" fillOpacity="0.16" />
        </>
      );

    case "savings-goal-calculator":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <path d="M17.5 4.5L13 9M17.5 4.5h-3M17.5 4.5v3" />
        </>
      );

    case "probability-odds-calculator":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3.2" fill="currentColor" fillOpacity="0.14" />
          <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
        </>
      );

    case "mulch-soil-landscape":
      return (
        <>
          <path d="M3 18h18" />
          <path d="M4.5 18l4.2-7.5 3.3 4.2 3.2-5.7 4.3 9H4.5z" fill="currentColor" fillOpacity="0.2" />
          <path d="M8 6.5h8M12 4v2.5" strokeDasharray="1.8 1.5" opacity="0.65" />
        </>
      );

    case "blood-pressure-map":
      return (
        <>
          <path
            d="M12 20s-7-4.4-7-9.6A4.1 4.1 0 0112 7.5a4.1 4.1 0 017 2.9C19 15.6 12 20 12 20z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M6.5 12h2.7l1.3-2.5 2 5 1.3-2.5h3.7" />
        </>
      );

    case "resistor-color-code":
      return (
        <>
          <path d="M2.5 12h3.5M18 12h3.5" />
          <rect x="6" y="8" width="12" height="8" rx="3" fill="currentColor" fillOpacity="0.15" />
          <path d="M9 8.2v7.6M11.6 8.2v7.6M14.2 8.2v7.6M16.2 8.2v7.6" />
        </>
      );

    case "personal-loan-apr":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M8.5 15.5l7-7" />
          <circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="15" cy="15" r="1.2" fill="currentColor" stroke="none" />
          <path d="M12 18v-2" opacity="0.55" />
        </>
      );

    case "roman-numeral-converter":
      return (
        <>
          <path d="M4 6h16M4 18h16" />
          <path d="M7.5 6v12M12.5 6l4 12M16.5 6l-4 12" />
        </>
      );

    case "bac-widmark-calculator":
      return (
        <>
          <path d="M12 3.5c0 0-6 6.8-6 11a6 6 0 0012 0c0-4.2-6-11-6-11z" fill="currentColor" fillOpacity="0.16" />
          <path d="M8.5 14.5h7" />
          <path d="M12 11.5v5.5" opacity="0.65" />
        </>
      );

    case "molarity-dilution-calculator":
      return (
        <>
          <path d="M9 3.5h6M10 3.5v5.2l-5 8.8A2 2 0 006.7 20.5h10.6a2 2 0 001.7-3l-5-8.8V3.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M7.2 15h9.6" />
          <circle cx="10.5" cy="17.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14" cy="16.8" r="0.9" fill="currentColor" stroke="none" />
        </>
      );

    case "heat-index-dew-point":
      return (
        <>
          <path d="M10 14.2V5.5a2 2 0 114 0v8.7a4 4 0 11-4 0z" fill="currentColor" fillOpacity="0.15" />
          <circle cx="12" cy="16.8" r="1.4" fill="currentColor" stroke="none" />
          <path d="M17.5 6.5c0 0-2 2.4-2 3.7a2 2 0 004 0c0-1.3-2-3.7-2-3.7z" opacity="0.7" />
        </>
      );

    case "tire-size-comparison":
      return (
        <>
          <circle cx="12" cy="12" r="8.2" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 3.8v4M12 16.2v4M3.8 12h4M16.2 12h4" opacity="0.65" />
        </>
      );

    case "cbm-container-volume":
      return (
        <>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
        </>
      );

    case "lumen-lux-lighting":
      return (
        <>
          <path d="M9 17.5h6M10 20.5h4" />
          <path
            d="M12 4.5a5.2 5.2 0 00-3.2 9.3c.6.5 1 1.2 1.1 2h4.2c.1-.8.5-1.5 1.1-2A5.2 5.2 0 0012 4.5z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M12 1.5v1.5M4.5 9H3M21 9h-1.5" opacity="0.6" />
        </>
      );

    case "ideal-gas-law":
      return (
        <>
          <rect x="5" y="4.5" width="14" height="15" rx="3" fill="currentColor" fillOpacity="0.12" />
          <circle cx="9.5" cy="9.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="15" cy="10.5" r="1.1" fill="currentColor" stroke="none" opacity="0.7" />
          <circle cx="11.5" cy="15" r="1.3" fill="currentColor" stroke="none" opacity="0.85" />
          <path d="M10.8 10.2l3 .3M10 11l1.2 2.8" strokeDasharray="1.4 1.4" opacity="0.55" />
        </>
      );

    case "ring-size-converter":
      return (
        <>
          <circle cx="12" cy="13.5" r="6.5" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="13.5" r="4" />
          <path d="M10 4.5h4l1 2.2-3 1.8-3-1.8 1-2.2z" fill="currentColor" fillOpacity="0.22" />
        </>
      );

    case "gold-karat-melt-value":
      return (
        <>
          <path d="M4.5 17.5L7.5 10h9l3 7.5H4.5z" fill="currentColor" fillOpacity="0.18" />
          <path d="M8.5 10l1.5-3.5h4L15.5 10" />
          <path d="M8 14h8" opacity="0.6" />
        </>
      );

    case "decibel-spl-distance":
      return (
        <>
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5z" fill="currentColor" fillOpacity="0.16" />
          <path d="M15.5 9a4.5 4.5 0 010 6" />
          <path d="M18.2 6.5a8.5 8.5 0 010 11" opacity="0.65" />
        </>
      );

    case "flesch-readability-score":
      return (
        <>
          <rect x="4.5" y="3.5" width="15" height="17" rx="2.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 8.5h8M8 12h8M8 15.5h5" />
          <circle cx="16.2" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
        </>
      );

    case "kinetic-energy-momentum":
      return (
        <>
          <circle cx="16" cy="12" r="4.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M3.5 9.5h6M2.5 12h7.5M4.5 14.5h5" />
          <path d="M15 9l2.5 3-2.5 3" opacity="0.6" />
        </>
      );

    case "chmod-linux-permissions":
      return (
        <>
          <rect x="4" y="4.5" width="16" height="15" rx="2.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M7.5 9.5l2.5 2.5-2.5 2.5M12 14.5h4.5" />
          <circle cx="16.2" cy="9.2" r="1.1" fill="currentColor" stroke="none" opacity="0.7" />
        </>
      );

    case "fence-material-estimator":
      return (
        <>
          <path d="M5 19V7l1.5-2.5L8 7v12M10.5 19V7L12 4.5 13.5 7v12M16 19V7l1.5-2.5L19 7v12" fill="currentColor" fillOpacity="0.14" />
          <path d="M3.5 10h17M3.5 15.5h17" />
        </>
      );

    case "bpm-delay-reverb":
      return (
        <>
          <path d="M3 12h2.2l1.8-5.5 2.6 11 2.8-13 2.4 10 2-4.5 1.8 2H21" />
          <circle cx="12.4" cy="4.5" r="1" fill="currentColor" stroke="none" opacity="0.6" />
        </>
      );

    case "moon-phase-calculator":
      return (
        <>
          <path
            d="M15.5 14.8A6.8 6.8 0 019.2 5a6.8 6.8 0 109.8 9.2 6.8 6.8 0 01-3.5.6z"
            fill="currentColor"
            fillOpacity="0.2"
          />
          <circle cx="16.8" cy="6.8" r="1" fill="currentColor" stroke="none" opacity="0.65" />
        </>
      );

    case "pizza-value-calculator":
      return (
        <>
          <path
            d="M12 3.5l8 15.5a14 14 0 01-16 0L12 3.5z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M5.4 16.5a12.5 12.5 0 0013.2 0" opacity="0.7" />
          <circle cx="11.2" cy="11.2" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="14.2" cy="14" r="1.1" fill="currentColor" stroke="none" opacity="0.8" />
          <circle cx="9.6" cy="14.8" r="1" fill="currentColor" stroke="none" opacity="0.75" />
        </>
      );

    case "waist-to-hip-ratio":
      return (
        <>
          <path
            d="M7.5 4.5c0 2.5 1.8 4.8 1.8 7.5s-2.6 5-2.6 7.5h10.6c0-2.5-2.6-4.8-2.6-7.5s1.8-5 1.8-7.5"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M9.3 12h5.4M7.2 17h9.6" opacity="0.85" />
        </>
      );

    case "jet-lag-recovery":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 7.2v4.8l3.2 2" />
          <path d="M16.5 4.5l3 1-1.5 2.7" opacity="0.8" />
          <path d="M4.5 17.5A9 9 0 008 20" opacity="0.6" />
        </>
      );

    case "golden-ratio-phi":
      return (
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="1.8" fill="currentColor" fillOpacity="0.12" />
          <path d="M14 5.5v13M14 13h6.5M16.8 13v5.5" opacity="0.8" />
          <path d="M3.5 18.5A10.5 10.5 0 0114 8a6.5 6.5 0 016.5 6.5" opacity="0.95" />
        </>
      );

    case "crypto-impermanent-loss":
      return (
        <>
          <circle cx="9.2" cy="12" r="5" fill="currentColor" fillOpacity="0.16" />
          <circle cx="14.8" cy="12" r="5" fill="currentColor" fillOpacity="0.1" />
          <path d="M6.5 18l3.5-2.8M17.5 6l-3.5 2.8" opacity="0.8" />
        </>
      );

    case "vo2-max-calculator":
      return (
        <>
          <path d="M3 13.5h3.5l2-5.5 3 10 2.6-7 1.8 2.5H21" />
          <circle cx="18.2" cy="7.5" r="2.2" fill="currentColor" fillOpacity="0.18" />
        </>
      );

    case "sourdough-bakers-percentage":
      return (
        <>
          <path
            d="M4.5 16c0-4.8 3.4-8.5 7.5-8.5s7.5 3.7 7.5 8.5c0 1.3-1 2.2-2.2 2.2H6.7c-1.2 0-2.2-.9-2.2-2.2z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M9 10.5l2.5 3.5M12.5 10l2.5 3.5" opacity="0.85" />
        </>
      );

    case "half-life-decay-calculator":
      return (
        <>
          <path d="M4 19h16M4 19V5" opacity="0.6" />
          <path
            d="M5 6.5c2 6 5.5 10 14 11.2"
            strokeWidth="2"
          />
          <circle cx="9.5" cy="13.2" r="1.3" fill="currentColor" stroke="none" opacity="0.8" />
          <circle cx="14" cy="16.2" r="1.2" fill="currentColor" stroke="none" opacity="0.6" />
        </>
      );

    case "wind-chill-calculator":
      return (
        <>
          <path d="M4 9.5h11.5a2.3 2.3 0 10-2.3-2.3" />
          <path d="M3.5 13h14a2.3 2.3 0 11-2.3 2.3" />
          <path d="M6 16.5h6.5a2 2 0 11-2 2" opacity="0.7" />
        </>
      );

    case "great-circle-flight-distance":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.1" />
          <path d="M5.5 15.5c3.5-5.5 9.5-7 13-6.5" strokeDasharray="2 2" />
          <circle cx="6.2" cy="15" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="17.8" cy="9" r="1.5" fill="currentColor" stroke="none" />
        </>
      );

    case "video-file-size-bitrate":
      return (
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M10.2 9.2l5 2.8-5 2.8V9.2z" fill="currentColor" stroke="none" />
        </>
      );

    case "cooking-pan-size-converter":
      return (
        <>
          <circle cx="9.2" cy="12.5" r="4.8" fill="currentColor" fillOpacity="0.15" />
          <rect x="13.5" y="6.8" width="7" height="10.4" rx="1.4" fill="currentColor" fillOpacity="0.12" />
        </>
      );

    case "payment-processing-fee":
      return (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2.4" fill="currentColor" fillOpacity="0.14" />
          <path d="M3 10h18M7 14.5h4" />
          <circle cx="16.8" cy="14.5" r="1.4" fill="currentColor" stroke="none" opacity="0.7" />
        </>
      );

    case "board-foot-lumber-calculator":
      return (
        <>
          <path d="M3.5 14L12 9.5l8.5 4.5L12 18.5 3.5 14z" fill="currentColor" fillOpacity="0.16" />
          <path d="M3.5 14v3L12 21.5 20.5 17v-3" opacity="0.75" />
          <path d="M6.5 9.5L12 6.5l5.5 3" opacity="0.55" />
        </>
      );

    case "z-score-normal-probability":
      return (
        <>
          <path d="M3 18h18" opacity="0.6" />
          <path
            d="M3.5 17.5C6.5 17.5 8 7.5 12 7.5s5.5 10 8.5 10"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M12 7.5V18" strokeDasharray="1.8 1.8" opacity="0.8" />
        </>
      );

    case "paper-weight-gsm-converter":
      return (
        <>
          <rect x="5" y="4" width="12" height="14" rx="1.6" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 19.5h11a1.5 1.5 0 001.5-1.5V7" opacity="0.7" />
          <path d="M8 8.5h6M8 11.5h6M8 14.5h3.5" opacity="0.8" />
        </>
      );

    case "crypto-mining-profitability":
      return (
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" fill="currentColor" fillOpacity="0.14" />
          <circle cx="9.2" cy="12" r="2.8" />
          <circle cx="15" cy="12" r="2.8" opacity="0.75" />
          <path d="M6.5 4v1.5M12 4v1.5M17.5 4v1.5" opacity="0.6" />
        </>
      );

    case "ev-charging-cost-time":
      return (
        <>
          <rect x="4" y="6.5" width="13.5" height="11" rx="2.2" fill="currentColor" fillOpacity="0.14" />
          <path d="M17.5 9.8h1.8a1 1 0 011 1v2.4a1 1 0 01-1 1h-1.8" />
          <path d="M11.6 8.8l-2.6 3.5h2.2l-.8 2.9 2.6-3.5h-2.2l.8-2.9z" fill="currentColor" stroke="none" />
        </>
      );

    case "blood-type-inheritance":
      return (
        <>
          <path
            d="M12 3.8C12 3.8 6.2 10.6 6.2 14.6a5.8 5.8 0 0011.6 0c0-4-5.8-10.8-5.8-10.8z"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path d="M9.6 14.6a2.4 2.4 0 002.4 2.4" opacity="0.75" />
        </>
      );

    case "depth-of-field-hyperfocal":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="12" r="3.4" />
          <path d="M12 4l2.5 5M18.9 8l-5 .5M18.9 16l-3.5-3.8M12 20l-2.5-5M5.1 16l5-.5M5.1 8l3.5 3.8" opacity="0.65" />
        </>
      );

    case "final-grade-needed":
      return (
        <>
          <path d="M12 4l9 4.5-9 4.5-9-4.5L12 4z" fill="currentColor" fillOpacity="0.16" />
          <path d="M6.5 11.2V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.8" />
          <path d="M21 8.5v5.5" />
        </>
      );

    case "ph-poh-concentration":
      return (
        <>
          <path d="M9 3h6M10 3v5.4L5.2 17.2A2.2 2.2 0 007.1 20h9.8a2.2 2.2 0 001.9-2.8L14 8.4V3" fill="currentColor" fillOpacity="0.14" />
          <path d="M7.5 14.5h9" />
          <circle cx="10.2" cy="17.2" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="13.8" cy="16.4" r="1" fill="currentColor" stroke="none" />
        </>
      );

    case "projectile-motion-physics":
      return (
        <>
          <path d="M3 19h18" opacity="0.6" />
          <path d="M4 18.5C6.5 6 14 4.5 19.5 18.5" strokeDasharray="2.2 2" />
          <circle cx="12" cy="8.2" r="1.8" fill="currentColor" fillOpacity="0.25" />
          <path d="M17.2 16l2.3 2.5.7-3.3" />
        </>
      );

    case "bra-size-converter":
      return (
        <>
          <path
            d="M4 12.5c0 3 2.2 5 5 5 1.8 0 2.6-1 3-2 .4 1 1.2 2 3 2 2.8 0 5-2 5-5 0-2-1.4-3.8-3.4-3.8-2 0-3.7 1.6-4.6 3.5-.9-1.9-2.6-3.5-4.6-3.5-2 0-3.4 1.8-3.4 3.8z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M7.5 8.7V6M16.5 8.7V6M3 14.5h18" opacity="0.7" />
        </>
      );

    case "book-spine-width":
      return (
        <>
          <rect x="4" y="4" width="6.5" height="16" rx="1" fill="currentColor" fillOpacity="0.12" />
          <rect x="10.5" y="4" width="3" height="16" fill="currentColor" fillOpacity="0.28" />
          <rect x="13.5" y="4" width="6.5" height="16" rx="1" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 7v10" opacity="0.7" />
        </>
      );

    case "permutations-combinations":
      return (
        <>
          <circle cx="6.5" cy="7.5" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <circle cx="17.5" cy="7.5" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <circle cx="12" cy="17" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <path d="M8.7 7.5h6.6M7.6 9.4l3.3 5.7M16.4 9.4l-3.3 5.7" opacity="0.75" />
        </>
      );

    case "aquarium-volume-heater":
      return (
        <>
          <rect x="3.5" y="6" width="17" height="12.5" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M3.5 10c2.2 1.2 4.5-1.2 6.8 0s4.5-1.2 6.7 0 2.5-.5 3.5 0" />
          <path d="M9.5 14.5c1.5-1.6 3.5-1.6 5 0-1.5 1.6-3.5 1.6-5 0zM14.5 14.5l2-1.3v2.6l-2-1.3z" fill="currentColor" fillOpacity="0.4" />
        </>
      );

    case "dog-chocolate-toxicity":
      return (
        <>
          <rect x="4.5" y="4.5" width="15" height="15" rx="2" fill="currentColor" fillOpacity="0.16" />
          <path d="M4.5 9.5h15M4.5 14.5h15M9.5 4.5v15M14.5 4.5v15" opacity="0.65" />
          <path d="M12 10.2v3.6M12 16h.01" strokeWidth="2" />
        </>
      );

    case "apgar-score-newborn":
      return (
        <>
          <circle cx="12" cy="12" r="8.2" fill="currentColor" fillOpacity="0.12" />
          <path d="M6.5 12.2h2.4l1.5-3.2 2.4 6.2 1.8-3h2.9" />
        </>
      );

    case "gear-ratio-speed":
      return (
        <>
          <circle cx="9.2" cy="14" r="4.5" fill="currentColor" fillOpacity="0.14" />
          <circle cx="9.2" cy="14" r="1.5" />
          <circle cx="16.5" cy="8.5" r="3.2" fill="currentColor" fillOpacity="0.2" />
          <circle cx="16.5" cy="8.5" r="1" />
        </>
      );

    case "turkey-roast-thaw-time":
      return (
        <>
          <path d="M4 17h16" />
          <path d="M5.5 17a6.5 6.5 0 0113 0" fill="currentColor" fillOpacity="0.16" />
          <circle cx="12" cy="9.2" r="1.2" fill="currentColor" stroke="none" />
          <path d="M9.5 7.2c0-1.1.7-1.6.7-2.4M14.5 7.2c0-1.1.7-1.6.7-2.4" opacity="0.7" />
        </>
      );

    case "density-mass-volume":
      return (
        <>
          <path d="M12 3.8l7.5 4.2v8L12 20.2 4.5 16v-8L12 3.8z" fill="currentColor" fillOpacity="0.15" />
          <path d="M4.5 8L12 12.2 19.5 8M12 12.2v8" opacity="0.7" />
        </>
      );

    case "credit-card-payoff":
      return (
        <>
          <rect x="3" y="5.5" width="18" height="13" rx="2.2" fill="currentColor" fillOpacity="0.15" />
          <path d="M3 10h18M7 14.5h4" />
        </>
      );

    case "apr-apy-converter":
      return (
        <>
          <path d="M5 16l5-5 3.5 3.5L19 9" />
          <path d="M15.5 9H19v3.5" />
          <path d="M4 19h16" opacity="0.5" />
        </>
      );

    case "rule-of-72":
      return (
        <>
          <circle cx="9.2" cy="12" r="5" fill="currentColor" fillOpacity="0.16" />
          <circle cx="14.8" cy="12" r="5" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 7.5v9" opacity="0.6" />
        </>
      );

    case "cd-fixed-deposit":
      return (
        <>
          <rect x="4" y="6" width="16" height="14" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 6V4.5h8V6M4 10.5h16" />
          <circle cx="12" cy="15" r="2.2" />
        </>
      );

    case "life-path-number":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 4.5l2.2 5.3 5.3 2.2-5.3 2.2L12 19.5l-2.2-5.3L4.5 12l5.3-2.2L12 4.5z" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </>
      );

    case "deck-board-joist":
      return (
        <>
          <rect x="3.5" y="5" width="17" height="14" rx="1.8" fill="currentColor" fillOpacity="0.14" />
          <path d="M3.5 9.6h17M3.5 14.3h17" />
          <path d="M8.5 5v14M15.5 5v14" opacity="0.55" strokeDasharray="2 2" />
        </>
      );

    case "wavelength-frequency-photon":
      return (
        <>
          <path d="M3 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0" />
          <path d="M3 12h18" opacity="0.35" />
          <path d="M6 6.5h6M6 5v3M12 5v3" opacity="0.75" />
        </>
      );

    case "isbn-check-digit":
      return (
        <>
          <rect x="3.5" y="5" width="17" height="14" rx="1.8" fill="currentColor" fillOpacity="0.14" />
          <path d="M7 8v8M9.5 8v8M12.5 8v8M14.8 8v8M17 8v8" />
          <path d="M6 17.2h12" opacity="0.4" />
        </>
      );

    case "shoe-size-converter":
      return (
        <>
          <path
            d="M4 15.5V11l4 1 3-4.5 2.5 3.5c1.5 1.5 3.5 2 6.5 2.5v3a1.5 1.5 0 01-1.5 1.5H5.5A1.5 1.5 0 014 15.5z"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <path d="M4 15.5h16" />
        </>
      );

    case "pregnancy-due-date":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 3v4M16 3v4M4 10h16" />
          <path
            d="M12 17.5s-3-1.8-3-3.7a1.6 1.6 0 013-.8 1.6 1.6 0 013 .8c0 1.9-3 3.7-3 3.7z"
            fill="currentColor"
            stroke="none"
          />
        </>
      );

    case "heart-rate-zones":
      return (
        <>
          <path
            d="M12 20s-7-4.5-8.5-9.2C2.3 7.4 4.8 4.5 8 4.5c1.8 0 3.3 1 4 2.3.7-1.3 2.2-2.3 4-2.3 3.2 0 5.7 2.9 4.5 6.3C19 15.5 12 20 12 20z"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M6.5 12h2.5l1.5-3 2 6 1.5-3h3.5" />
        </>
      );

    case "btu-ac-sizing":
      return (
        <>
          <rect x="3" y="5" width="18" height="8" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M6 10h12" />
          <path d="M8 16c0 1.5-1 2.5-1 3.5M12 16c0 1.5-1 2.5-1 3.5M16 16c0 1.5-1 2.5-1 3.5" />
        </>
      );

    case "stair-stringer-calculator":
      return (
        <>
          <path d="M4 19h16V5" />
          <path d="M4 19v-4h4v-4h4V7h4V5h4" fill="currentColor" fillOpacity="0.14" />
        </>
      );

    case "pythagorean-triangle":
      return (
        <>
          <polygon points="5,19 19,19 5,5" fill="currentColor" fillOpacity="0.14" />
          <path d="M5 15.5h3.5V19" />
        </>
      );

    case "standard-deviation-calc":
      return (
        <>
          <path d="M3 18h18" />
          <path d="M3.5 18c2.8 0 4.5-12 8.5-12s5.7 12 8.5 12" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 18v-5M12 18V6M16 18v-5" strokeDasharray="1.8 1.8" />
        </>
      );

    case "fraction-decimal-percent":
      return (
        <>
          <path d="M6 12h12" />
          <circle cx="12" cy="7" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <rect x="9.5" y="15" width="5" height="4.5" rx="1" fill="currentColor" fillOpacity="0.2" />
        </>
      );

    case "purchasing-power-inflation":
      return (
        <>
          <path d="M4 19h16" />
          <path d="M5 7l5 4 4-2 5 6" />
          <path d="M16 15h3v-3" />
          <circle cx="8" cy="14.5" r="2.2" fill="currentColor" fillOpacity="0.16" />
        </>
      );

    case "auto-loan-payment":
      return (
        <>
          <path d="M5 15l1.5-5h11L19 15v3h-2v-1H7v1H5v-3z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="8" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="16" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
          <path d="M8 7.5h8" strokeDasharray="2 2" />
        </>
      );

    case "salary-hourly-converter":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 7v5l3.5 2" />
          <path d="M7.5 18.5h9" />
        </>
      );

    case "navy-body-fat":
      return (
        <>
          <circle cx="12" cy="6" r="2.2" fill="currentColor" fillOpacity="0.2" />
          <path d="M8.5 11.5h7l1 8.5h-9l1-8.5z" fill="currentColor" fillOpacity="0.12" />
          <path d="M6 14.5h12" strokeDasharray="2 1.8" />
        </>
      );

    case "body-roundness-index":
      return (
        <>
          <ellipse cx="12" cy="12" rx="6.5" ry="9" fill="currentColor" fillOpacity="0.12" />
          <ellipse cx="12" cy="12" rx="6.5" ry="2.4" strokeDasharray="2 1.5" />
          <path d="M12 3v18" strokeWidth="1.5" />
        </>
      );

    case "ponderal-index":
      return (
        <>
          <path d="M12 3l7 4v10l-7 4-7-4V7l7-4z" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 3v18M5 7l7 4 7-4" />
        </>
      );

    case "metabolic-age-calculator":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 7v5l3 2" />
          <path d="M9 17l1.8-2.2 2 2 2.4-3" />
        </>
      );

    case "body-adiposity-index":
      return (
        <>
          <circle cx="12" cy="5.5" r="2" fill="currentColor" fillOpacity="0.2" />
          <path d="M8 10h8l2 4.5-1.5 6H7.5L6 14.5 8 10z" fill="currentColor" fillOpacity="0.12" />
          <path d="M6 14.5h12" strokeDasharray="2 1.5" />
        </>
      );

    case "lean-body-mass-lbm":
      return (
        <>
          <circle cx="12" cy="5.5" r="2" fill="currentColor" fillOpacity="0.2" />
          <path d="M7.5 10.5l4.5-1 4.5 1 1 5.5-2.5 5H9l-2.5-5 1-5.5z" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 9.5V21" strokeDasharray="2 1.5" />
        </>
      );

    case "ffmi-muscle-index":
      return (
        <>
          <rect x="4" y="9" width="3" height="6" rx="1" fill="currentColor" fillOpacity="0.2" />
          <rect x="17" y="9" width="3" height="6" rx="1" fill="currentColor" fillOpacity="0.2" />
          <path d="M7 12h10" strokeWidth="2" />
          <path d="M2 12h2M20 12h2" />
          <path d="M9 17l3-3 3 3" strokeDasharray="1.8 1.5" />
        </>
      );

    case "body-frame-size":
      return (
        <>
          <rect x="4" y="10" width="16" height="4" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 10v2.5M12 10v3.5M16 10v2.5" />
          <path d="M5 7h14M5 17h14" strokeDasharray="2 1.5" />
        </>
      );

    case "resting-metabolic-rate-compare":
      return (
        <>
          <path d="M4 19V5M4 19h16" />
          <rect x="6.5" y="11" width="2.5" height="8" rx="0.6" fill="currentColor" fillOpacity="0.25" />
          <rect x="10.5" y="8" width="2.5" height="11" rx="0.6" fill="currentColor" fillOpacity="0.4" />
          <rect x="14.5" y="6" width="2.5" height="13" rx="0.6" fill="currentColor" fillOpacity="0.6" />
        </>
      );

    case "macros-goal-calculator":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.1" />
          <path d="M12 12V3.5A8.5 8.5 0 0 1 19.4 16.2Z" fill="currentColor" fillOpacity="0.3" />
          <path d="M12 12l7.4 4.2M12 12L4.6 16.2" />
        </>
      );

    case "daily-protein-intake":
      return (
        <>
          <path d="M12 3.5c-3.5 0-6.5 4.2-6.5 8.8a6.5 6.5 0 0 0 13 0c0-4.6-3-8.8-6.5-8.8z" fill="currentColor" fillOpacity="0.12" />
          <path d="M9.5 13.5l2 2 3.5-4" />
        </>
      );

    case "daily-fiber-intake":
      return (
        <>
          <path d="M12 20V7" />
          <path d="M12 11c-3.2 0-5.5-2-5.5-5 3.2 0 5.5 2 5.5 5z" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 14c3.2 0 5.5-2 5.5-5-3.2 0-5.5 2-5.5 5z" fill="currentColor" fillOpacity="0.3" />
          <path d="M7 20h10" />
        </>
      );

    case "daily-sugar-intake-limit":
      return (
        <>
          <rect x="6" y="8" width="6.5" height="6.5" rx="1" fill="currentColor" fillOpacity="0.2" />
          <rect x="11.5" y="11" width="6.5" height="6.5" rx="1" fill="currentColor" fillOpacity="0.35" />
          <path d="M4.5 19.5l15-15" strokeWidth="1.8" />
        </>
      );

    case "nutrient-density-calculator":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.1" />
          <path d="M12 7.2c-2.6 0-4.2 2.4-4.2 4.8 0 2.7 1.9 4.8 4.2 4.8s4.2-2.1 4.2-4.8c0-2.4-1.6-4.8-4.2-4.8z" fill="currentColor" fillOpacity="0.24" />
          <path d="M12 7.2V16.8M9.5 12h5" />
        </>
      );

    case "glycemic-load-calculator":
      return (
        <>
          <path d="M4 18.5h16" />
          <path d="M4.5 15.5c2.2 0 3.2-7.5 5.2-7.5s2.8 6.5 4.8 6.5 2.6-3.5 5-3.5" strokeWidth="1.8" />
          <circle cx="9.7" cy="8" r="1.4" fill="currentColor" />
          <circle cx="19.5" cy="11" r="1.3" fill="currentColor" fillOpacity="0.6" />
        </>
      );

    case "caffeine-half-life-calculator":
      return (
        <>
          <path d="M5 10h10v4.5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V10z" fill="currentColor" fillOpacity="0.2" />
          <path d="M15 11h1.8a2.2 2.2 0 0 1 0 4.4H15" />
          <path d="M4 20h13M8 7c0-1 .8-1.5.8-2.5M11.5 7c0-1 .8-1.5.8-2.5" />
        </>
      );

    case "daily-sodium-potassium-ratio":
      return (
        <>
          <path d="M12 5v14M6 9h12" />
          <path d="M6 9l-2.3 5a2.4 2.4 0 0 0 4.6 0L6 9zM18 9l-2.3 5a2.4 2.4 0 0 0 4.6 0L18 9z" fill="currentColor" fillOpacity="0.2" />
          <path d="M8.5 19h7" />
        </>
      );

    case "blood-type-compatibility":
      return (
        <>
          <path d="M12 3.5c-3.8 4.8-6.2 7.8-6.2 11a6.2 6.2 0 0 0 12.4 0c0-3.2-2.4-6.2-6.2-11z" fill="currentColor" fillOpacity="0.22" />
          <path d="M12 11.5v5M9.5 14h5" strokeWidth="1.8" />
        </>
      );

    case "electrolyte-sweat-calculator":
      return (
        <>
          <path d="M13 3L5.5 13h6l-1 8L18.5 11h-6L13 3z" fill="currentColor" fillOpacity="0.24" />
        </>
      );

    case "sweat-rate-calculator":
      return (
        <>
          <path d="M8.5 4.5c-2 2.8-3.3 4.6-3.3 6.5a3.3 3.3 0 0 0 6.6 0c0-1.9-1.3-3.7-3.3-6.5z" fill="currentColor" fillOpacity="0.22" />
          <path d="M16 10c-1.8 2.4-2.8 4-2.8 5.6a2.8 2.8 0 0 0 5.6 0c0-1.6-1-3.2-2.8-5.6z" fill="currentColor" fillOpacity="0.35" />
          <path d="M4 20h16" />
        </>
      );

    case "fluid-maintenance-calculator":
      return (
        <>
          <rect x="7" y="4" width="10" height="12" rx="2" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 4V2.5M14 4V2.5M12 16v3M9.5 19h5" />
          <path d="M7 10.5c2 1 3-1 5 0s3-1 5 0" />
        </>
      );

    case "vitamin-d-dosage-calculator":
      return (
        <>
          <circle cx="12" cy="12" r="4.5" fill="currentColor" fillOpacity="0.28" />
          <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" />
        </>
      );

    case "iron-intake-anemia-risk":
      return (
        <>
          <path d="M12 3.5c-3.8 4.8-6.2 7.8-6.2 11a6.2 6.2 0 0 0 12.4 0c0-3.2-2.4-6.2-6.2-11z" fill="currentColor" fillOpacity="0.2" />
          <path d="M9.5 14h5M11.5 11.5L9.5 14l2 2.5" />
        </>
      );

    case "calcium-magnesium-calculator":
      return (
        <>
          <path d="M7 17L17 7" strokeWidth="2.2" />
          <circle cx="6.2" cy="15.8" r="1.8" fill="currentColor" fillOpacity="0.25" />
          <circle cx="8.2" cy="17.8" r="1.8" fill="currentColor" fillOpacity="0.25" />
          <circle cx="15.8" cy="6.2" r="1.8" fill="currentColor" fillOpacity="0.25" />
          <circle cx="17.8" cy="8.2" r="1.8" fill="currentColor" fillOpacity="0.25" />
        </>
      );

    case "omega3-epa-dha-calculator":
      return (
        <>
          <rect x="6" y="7.5" width="12" height="9" rx="4.5" fill="currentColor" fillOpacity="0.2" transform="rotate(-35 12 12)" />
          <path d="M8.5 15.5l7-7" />
        </>
      );

    case "pregnancy-week-by-week":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.14" />
          <circle cx="11.5" cy="10.2" r="2.6" fill="currentColor" fillOpacity="0.26" />
          <path d="M9 15.2c1.2 1.8 4.4 2 5.7-.1.7-1.1.4-2.5-.5-3.4" />
        </>
      );

    case "pregnancy-weight-gain-calories":
      return (
        <>
          <rect x="4" y="4.5" width="16" height="15" rx="3" fill="currentColor" fillOpacity="0.14" />
          <path d="M8.5 9.5a3.5 3.5 0 0 1 7 0M12 9.5l1.6-1.8" />
          <path d="M7.5 15.5l2.5-2.2 2.4 1.8 4.1-3.3" />
        </>
      );

    case "postpartum-breastfeeding-calories":
      return (
        <>
          <path d="M12 20s-7-4.4-7-9.8A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.2C19 15.6 12 20 12 20z" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 11.2v3.6M10.2 13h3.6" />
        </>
      );

    case "fetal-weight-percentile":
      return (
        <>
          <path d="M4 19h16M4 19V5" />
          <path d="M6.5 16.5c3-1 5.5-3.5 7.8-6.4 1.4-1.8 2.8-3.1 4.2-3.6" strokeWidth="2" />
          <circle cx="14.3" cy="10.1" r="1.8" fill="currentColor" fillOpacity="0.32" />
        </>
      );

    case "who-child-growth-percentiles":
      return (
        <>
          <path d="M4 19h16M4 19V5" />
          <path d="M6.5 17c3.5-2.5 6.5-6 11-10" strokeWidth="2" />
          <path d="M6.5 14c3.5-2 6.5-4.5 11-7" strokeOpacity="0.45" />
          <circle cx="12" cy="12" r="2" fill="currentColor" fillOpacity="0.32" />
        </>
      );

    case "pediatric-fever-dosage":
      return (
        <>
          <rect x="6" y="8" width="12" height="12" rx="2.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M9.5 8V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3" />
          <path d="M12 11.5v5M9.5 14h5" strokeWidth="2" />
        </>
      );

    case "childhood-immunization-schedule":
      return (
        <>
          <rect x="3.5" y="5.5" width="17" height="14.5" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
          <path d="M9.2 14.8l1.9 1.9 3.8-3.8" strokeWidth="2" />
        </>
      );

    case "baby-milk-hydration-calculator":
      return (
        <>
          <rect x="8" y="8" width="8" height="12" rx="2.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M9.5 8V6.2c0-.9 1.1-1.7 2.5-1.7s2.5.8 2.5 1.7V8M12 4.5V3" />
          <path d="M8 13.5h8M10 16.5h2" />
        </>
      );

    case "lung-capacity-spo2":
      return (
        <>
          <path d="M12 3.5v8" strokeWidth="1.8" />
          <path d="M12 9.5C9.5 9 6 10.5 5 14.5c-.6 2.5.3 5 2.5 5.5 1.8.4 3.5-.8 3.5-3.2V11" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 9.5c2.5-.5 6 1 7 5 .6 2.5-.3 5-2.5 5.5-1.8.4-3.5-.8-3.5-3.2V11" fill="currentColor" fillOpacity="0.16" />
          <circle cx="17.5" cy="6.5" r="2.2" fill="currentColor" fillOpacity="0.22" />
        </>
      );

    case "cardiovascular-risk-cholesterol":
      return (
        <>
          <path d="M12 20s-7-4.4-8.2-9C3 7.5 5.4 5 8.4 5c1.7 0 3 .9 3.6 2 .6-1.1 1.9-2 3.6-2 3 0 5.4 2.5 4.6 6-1.2 4.6-8.2 9-8.2 9z" fill="currentColor" fillOpacity="0.15" />
          <path d="M5.5 12h3l1.6-2.8 2.2 5.4 1.6-2.6h4.2" strokeWidth="1.8" />
        </>
      );

    case "heart-rate-recovery-score":
      return (
        <>
          <path d="M4 17l4.5-6 3.5 3 4-7 4 4" strokeWidth="1.8" />
          <path d="M4 20h16" />
          <path d="M17 11l3-4v4" fill="currentColor" fillOpacity="0.2" />
          <circle cx="8.5" cy="11" r="1.4" fill="currentColor" />
        </>
      );

    case "respiratory-rate-breathing-pace":
      return (
        <>
          <path d="M3 10h9.5c1.7 0 3-1.2 3-2.8S14.2 4.5 12.6 4.5c-1.2 0-2.2.7-2.6 1.7" strokeWidth="1.8" />
          <path d="M3 14h14c1.9 0 3.2 1.2 3.2 2.8S18.9 19.5 17 19.5c-1.3 0-2.3-.7-2.7-1.8" strokeWidth="1.8" />
          <path d="M3 12h6.5" strokeWidth="1.6" strokeOpacity="0.6" />
        </>
      );

    case "a1c-blood-sugar-converter":
      return (
        <>
          <path d="M12 3.5c3.5 4.2 6 7.4 6 10.6a6 6 0 11-12 0c0-3.2 2.5-6.4 6-10.6z" fill="currentColor" fillOpacity="0.16" />
          <path d="M8.5 14h7M11 11.5l2.5 2.5-2.5 2.5" strokeWidth="1.8" />
        </>
      );

    case "diabetes-risk-basal-insulin":
      return (
        <>
          <path d="M12 3l8 3.6v5.2c0 4.6-3.3 8.1-8 9.2-4.7-1.1-8-4.6-8-9.2V6.6L12 3z" fill="currentColor" fillOpacity="0.15" />
          <path d="M12 8.2v6.6M8.7 11.5h6.6" strokeWidth="2" />
        </>
      );

    case "egfr-kidney-function":
      return (
        <>
          <path d="M8.8 5.2C5.9 5.2 4 7.7 4 11.3c0 4.1 2.2 7.5 4.9 7.5 1.8 0 2.5-1.4 2.5-3.1 0-1.6-.9-2.2-.9-3.7 0-1.4.9-2.1.9-3.7 0-1.7-.9-3.1-2.6-3.1z" fill="currentColor" fillOpacity="0.16" />
          <path d="M15.2 5.2c2.9 0 4.8 2.5 4.8 6.1 0 4.1-2.2 7.5-4.9 7.5-1.8 0-2.5-1.4-2.5-3.1 0-1.6.9-2.2.9-3.7 0-1.4-.9-2.1-.9-3.7 0-1.7.9-3.1 2.6-3.1z" fill="currentColor" fillOpacity="0.16" />
        </>
      );

    case "homa-ir-insulin-resistance":
      return (
        <>
          <path d="M4 18.5h16" strokeWidth="1.6" />
          <path d="M5.5 15.5l4-5 3.5 3.2 5.5-7.2" strokeWidth="1.9" />
          <circle cx="9.5" cy="10.5" r="1.4" fill="currentColor" />
          <circle cx="13" cy="13.7" r="1.4" fill="currentColor" />
          <circle cx="18.5" cy="6.5" r="1.4" fill="currentColor" />
        </>
      );

    case "sleep-debt-quality-index":
      return (
        <>
          <path d="M18.5 14.5A7.5 7.5 0 019.5 5.5a7.5 7.5 0 109 9z" fill="currentColor" fillOpacity="0.18" />
          <path d="M14.5 6h3.5l-3.5 4h3.5" strokeWidth="1.6" />
        </>
      );

    case "stress-level-wellness-score":
      return (
        <>
          <circle cx="12" cy="12" r="8.2" fill="currentColor" fillOpacity="0.12" />
          <path d="M8.5 14.8c1-1.5 2.2-2.2 3.5-2.2s2.5.7 3.5 2.2" strokeWidth="1.8" />
          <path d="M12 6.8v3.5M9.5 8.5l2.5 1.8 2.5-1.8" strokeWidth="1.6" />
        </>
      );

    case "smoking-quit-recovery-cost":
      return (
        <>
          <rect x="3.5" y="12.5" width="13.5" height="3.8" rx="1" fill="currentColor" fillOpacity="0.16" />
          <path d="M13.5 12.5v3.8M19.5 12.5v3.8" />
          <path d="M4.5 4.5l15 15" strokeWidth="1.9" />
          <path d="M19.5 9.5c0-1.6-1-2.5-1.8-3.3" strokeWidth="1.5" />
        </>
      );

    case "burnout-fatigue-risk":
      return (
        <>
          <rect x="3.5" y="7" width="15" height="10" rx="2.2" fill="currentColor" fillOpacity="0.14" />
          <path d="M18.5 10.2h2v3.6h-2" strokeWidth="1.8" />
          <path d="M6.8 10.2v3.6M10 10.2v3.6" strokeWidth="2.1" />
          <path d="M13.2 12l2-2-1 2 1.2 1.8" strokeWidth="1.4" />
        </>
      );

    case "strength-warmup-calculator":
      return (
        <>
          <path d="M3 12h18" strokeWidth="1.9" />
          <rect x="5" y="7.5" width="2.4" height="9" rx="0.9" fill="currentColor" fillOpacity="0.22" />
          <rect x="2.8" y="9" width="2.2" height="6" rx="0.8" fill="currentColor" fillOpacity="0.16" />
          <rect x="16.6" y="7.5" width="2.4" height="9" rx="0.9" fill="currentColor" fillOpacity="0.22" />
          <rect x="19" y="9" width="2.2" height="6" rx="0.8" fill="currentColor" fillOpacity="0.16" />
          <path d="M9.5 6.5l2.5-2.5 2.5 2.5" strokeWidth="1.6" />
        </>
      );

    case "dumbbell-weight-calculator":
      return (
        <>
          <path d="M7.5 12h9" strokeWidth="2.1" />
          <rect x="4" y="8" width="3.5" height="8" rx="1.2" fill="currentColor" fillOpacity="0.2" />
          <rect x="16.5" y="8" width="3.5" height="8" rx="1.2" fill="currentColor" fillOpacity="0.2" />
          <path d="M2.5 9.8v4.4M21.5 9.8v4.4" strokeWidth="1.8" />
        </>
      );

    case "body-measurements-tracker":
      return (
        <>
          <circle cx="11" cy="11" r="6.2" fill="currentColor" fillOpacity="0.14" />
          <path d="M11 17.2h9.5v-3.4H14" />
          <path d="M15.5 14v1.8M18 14v1.8M8.5 11h5M11 8.5v5" strokeWidth="1.5" />
        </>
      );

    case "training-volume-progressive-overload":
      return (
        <>
          <path d="M4 18.5h16" strokeWidth="1.6" />
          <rect x="5" y="13" width="3" height="5.5" rx="0.8" fill="currentColor" fillOpacity="0.16" />
          <rect x="10.5" y="9.5" width="3" height="9" rx="0.8" fill="currentColor" fillOpacity="0.22" />
          <rect x="16" y="5.5" width="3" height="13" rx="0.8" fill="currentColor" fillOpacity="0.3" />
          <path d="M5 10l6-3.5 6.5-3" strokeWidth="1.6" />
        </>
      );

    case "visual-acuity-snellen":
      return (
        <>
          <path d="M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="12" r="3" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </>
      );

    case "grip-bone-density-posture":
      return (
        <>
          <path d="M7 5.5c-1.5 0-2.5 1-2.5 2.4 0 .9.5 1.7 1.2 2.1l8.6 8.6c.4.7 1.2 1.2 2.1 1.2 1.4 0 2.4-1 2.4-2.5 0-1-.6-1.8-1.4-2.2.8-.4 1.4-1.2 1.4-2.2 0-1.4-1-2.4-2.4-2.4" strokeWidth="1.7" />
          <path d="M7.5 10l6.5 6.5" strokeWidth="2.1" />
        </>
      );

    case "allergy-dental-score":
      return (
        <>
          <path d="M7.5 4.5c-2.2 0-3.8 1.9-3.5 4.4.4 3.2 1.8 9.6 3.5 10.6 1 .6 1.8-.9 2.3-3 .4-1.6 1-2.3 2.2-2.3s1.8.7 2.2 2.3c.5 2.1 1.3 3.6 2.3 3 1.7-1 3.1-7.4 3.5-10.6.3-2.5-1.3-4.4-3.5-4.4-1.5 0-2.8.8-4.5.8s-3-.8-4.5-.8z" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 8.5v4M10 10.5h4" strokeWidth="1.6" />
        </>
      );

    case "medical-tourism-longevity-budget":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M3.8 12h16.4M12 3.5a12 12 0 0 1 0 17M12 3.5a12 12 0 0 0 0 17" strokeWidth="1.4" />
          <path d="M12 8.8v6.4M8.8 12h6.4" strokeWidth="2.1" />
        </>
      );

    case "brick-block-mortar":
      return (
        <>
          <rect x="3" y="5" width="18" height="14" rx="1.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M12 9.7v4.6M9 14.3V19M15 14.3V19" />
        </>
      );

    case "geometry-area-volume":
      return (
        <>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
        </>
      );

    case "budget-50-30-20":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 3.5V12l6.8 5" />
          <path d="M12 12L4.2 15.2" />
        </>
      );

    default: {
      if (category === "education") {
        return (
          <>
            <path d="M2.5 9.5L12 5l9.5 4.5L12 14 2.5 9.5z" fill="currentColor" fillOpacity="0.16" />
            <path d="M6.5 11.6v4.6c1.5 1.3 3.4 2 5.5 2s4-.7 5.5-2v-4.6" />
          </>
        );
      }
      if (category === "tech") {
        return (
          <>
            <rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor" fillOpacity="0.14" />
            <path d="M9 10l-2 2 2 2M15 10l2 2-2 2M13 9l-2 6" />
          </>
        );
      }
      if (category === "finance" || category === "trending") {
        return (
          <>
            <path d="M4 18h16M6 15l4-4 3 2.5 5-6" />
            <circle cx="18" cy="7.5" r="1.4" fill="currentColor" stroke="none" />
          </>
        );
      }
      if (category === "practical") {
        return (
          <>
            <rect x="5" y="4" width="14" height="16" rx="2" fill="currentColor" fillOpacity="0.14" />
            <path d="M8.5 9h7M8.5 13h7M8.5 17h4" />
          </>
        );
      }
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 9h8M8 13h3M13 13h3M8 17h3M13 17h3" />
        </>
      );
    }
  }
}

export function CalculatorIcon({
  slug,
  category,
  size = "md",
  active = false,
}: {
  slug: string;
  category: CategoryId;
  size?: "sm" | "md" | "lg";
  active?: boolean;
}) {
  const boxClass =
    size === "sm"
      ? "h-8 w-8 rounded-lg"
      : size === "lg"
        ? "h-12 w-12 rounded-xl"
        : "h-10 w-10 rounded-xl";
  const svgClass = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-[19px] w-[19px]";
  const toneClass = active ? ACTIVE_TONES[category] : CATEGORY_TONES[category];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border transition-colors duration-150 ${boxClass} ${toneClass}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={svgClass}
      >
        {renderGlyph(slug, category)}
      </svg>
    </span>
  );
}
