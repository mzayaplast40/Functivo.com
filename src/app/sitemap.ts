import type { MetadataRoute } from "next";
import { LOCALE_CODES } from "@/i18n/translations";
import { GLOBAL_CALCULATORS } from "@/lib/calculators";
import { ARCADE_CATALOG, PUZZLES_CATALOG } from "@/lib/games-and-puzzles";
import { getPublicOrigin } from "@/lib/seo";
import { INDEXABLE_COUNTDOWN_PRESETS } from "@/lib/viral/countdownMath";
import { INDEXABLE_TIMEZONE_PAIR_PRESETS } from "@/lib/viral/timezoneCities";
import { INDEXABLE_ELECTRICITY_PRESETS } from "@/lib/viral/electricityConfig";
import { INDEXABLE_AREA_PRESETS } from "@/lib/viral/areaPaintTileConfig";
import { INDEXABLE_RANDOM_PRESETS } from "@/lib/viral/randomPickerMath";
import { INDEXABLE_PASSWORD_PRESETS } from "@/lib/viral/passwordMath";
import { INDEXABLE_PROFIT_PRESETS } from "@/lib/viral/profitMarginConfig";
import { INDEXABLE_ASPECT_PRESETS } from "@/lib/viral/aspectRatioConfig";
import { CREATOR_SUBROUTES } from "@/lib/expansion/creatorRates";
import { AI_SUBROUTES } from "@/lib/expansion/llmPricing";
import { FREELANCE_SUBROUTES } from "@/lib/expansion/freelanceConfig";
import { PAYMENT_SUBROUTES } from "@/lib/expansion/paymentFees";
import { RENT_VS_BUY_SUBROUTES } from "@/lib/expansion/rentVsBuyConfig";
import { DTI_SUBROUTES } from "@/lib/expansion/dtiConfig";
import { CARD_PAYOFF_SUBROUTES } from "@/lib/expansion/cardPayoffConfig";
import { CAR_TCO_SUBROUTES } from "@/lib/expansion/carTcoConfig";

function buildAlternates(origin: string, pathWithoutLocale: string) {
  const languages: Record<string, string> = {};
  for (const loc of LOCALE_CODES) {
    languages[loc] = `${origin}/${loc}${pathWithoutLocale}`;
  }
  languages["x-default"] = `${origin}/en${pathWithoutLocale}`;
  return { languages };
}

const MODERN_2027_CALC_SLUGS = new Set([
  "marketplace-seller-profit",
  "unit-converter",
  "scientific-functions",
  "statistics-normal",
  "concrete-slab",
  "ev-charging-cost-time",
  "emergency-fund",
  "net-worth-calculator",
  "high-yield-savings-calculator",
  "roi-cagr",
  "currency-converter",
  "solar-pv-sizing",
  "travel-budget",
  "fire-monte-carlo-simulator",
  "enterprise-loan-amortization-apr-simulator",
  "precision-tdee-recomp-simulator",
  "ecommerce-unit-economics-roas-simulator",
]);

const MODERN_2026_CALC_SLUGS = new Set([
  "bmi-body-fat",
  "global-vat-gst",
  "personal-loan-apr",
  "savings-goal-calculator",
  "retirement-fire",
  "purchasing-power-inflation",
]);

const MODERN_2027_GAME_SLUGS = new Set(["iq-test"]);

const LASTMOD_2027 = new Date("2027-01-01T00:00:00.000Z");
const LASTMOD_2026 = new Date("2026-12-31T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getPublicOrigin() || "https://functivo.app";
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];
  const seenUrls = new Set<string>();

  const pushEntry = (
    url: string,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number,
    alternates: ReturnType<typeof buildAlternates>,
    lastModified: Date = now
  ) => {
    if (seenUrls.has(url)) return;
    seenUrls.add(url);
    entries.push({ url, lastModified, changeFrequency, priority, alternates });
  };

  const coreSections: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/calculators", changeFrequency: "daily", priority: 0.9 },
    { path: "/top-viral-daily-calculators", changeFrequency: "daily", priority: 0.95 },
    { path: "/calculators/random-picker-wheel-dice", changeFrequency: "weekly", priority: 0.9 },
    { path: "/games", changeFrequency: "weekly", priority: 0.8 },
    { path: "/puzzles", changeFrequency: "weekly", priority: 0.8 },
    { path: "/saved", changeFrequency: "weekly", priority: 0.6 },
    { path: "/about", changeFrequency: "monthly", priority: 0.4 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
  ];

  const viralPresetPaths: string[] = [
    ...INDEXABLE_COUNTDOWN_PRESETS.map((p) => `/calculators/countdown-to-event/${p}`),
    ...INDEXABLE_TIMEZONE_PAIR_PRESETS.map((p) => `/calculators/timezone-converter/${p.id}`),
    ...INDEXABLE_ELECTRICITY_PRESETS.map((p) => `/calculators/electricity-cost/${p.id}`),
    ...INDEXABLE_AREA_PRESETS.map((p) => `/calculators/paint-coverage/${p.id}`),
    ...INDEXABLE_RANDOM_PRESETS.map((p) => `/calculators/random-picker-wheel-dice/${p}`),
    ...INDEXABLE_PASSWORD_PRESETS.map((p) => `/calculators/password-entropy/${p}`),
    ...INDEXABLE_PROFIT_PRESETS.map((p) => `/calculators/margin-breakeven/${p}`),
    ...INDEXABLE_ASPECT_PRESETS.map((p) => `/calculators/aspect-ratio/${p}`),
    ...CREATOR_SUBROUTES.map((p) => `/calculators/creator-earnings-calculator/${p}`),
    ...AI_SUBROUTES.map((p) => `/calculators/ai-token-cost/${p}`),
    ...FREELANCE_SUBROUTES.map((p) => `/calculators/freelance-rate/${p}`),
    ...PAYMENT_SUBROUTES.map((p) => `/calculators/payment-processing-fee/${p}`),
    ...RENT_VS_BUY_SUBROUTES.map((p) => `/calculators/rent-vs-buy/${p}`),
    ...DTI_SUBROUTES.map((p) => `/calculators/debt-to-income/${p}`),
    ...CARD_PAYOFF_SUBROUTES.map((p) => `/calculators/credit-card-payoff/${p}`),
    ...CAR_TCO_SUBROUTES.map((p) => `/calculators/car-ownership-cost/${p}`),
  ];

  // Precompute alternates once per unique path for speed and lower allocations.
  const sectionAlternates = coreSections.map((s) => ({
    ...s,
    alternates: buildAlternates(origin, s.path),
  }));

  const viralPresetAlternates = viralPresetPaths.map((path) => ({
    path,
    alternates: buildAlternates(origin, path),
  }));

  const calcItems = GLOBAL_CALCULATORS.map((calc) => ({
    path: `/calculators/${calc.slug}`,
    lastModified: MODERN_2027_CALC_SLUGS.has(calc.slug)
      ? LASTMOD_2027
      : MODERN_2026_CALC_SLUGS.has(calc.slug)
        ? LASTMOD_2026
        : now,
    alternates: buildAlternates(origin, `/calculators/${calc.slug}`),
    examples: calc.examples.map((ex) => ({
      path: `/calculators/${calc.slug}/examples/${ex.slug}`,
      alternates: buildAlternates(origin, `/calculators/${calc.slug}/examples/${ex.slug}`),
    })),
  }));

  const gameItems = ARCADE_CATALOG.map((game) => ({
    path: `/games/${game.slug}`,
    lastModified: MODERN_2027_GAME_SLUGS.has(game.slug) ? LASTMOD_2027 : now,
    alternates: buildAlternates(origin, `/games/${game.slug}`),
  }));

  const puzzleItems = PUZZLES_CATALOG.map((puzzle) => ({
    path: `/puzzles/${puzzle.slug}`,
    alternates: buildAlternates(origin, `/puzzles/${puzzle.slug}`),
  }));

  for (const locale of LOCALE_CODES) {
    for (const section of sectionAlternates) {
      pushEntry(`${origin}/${locale}${section.path}`, section.changeFrequency, section.priority, section.alternates);
    }

    for (const preset of viralPresetAlternates) {
      pushEntry(`${origin}/${locale}${preset.path}`, "weekly", 0.8, preset.alternates);
    }

    for (const calc of calcItems) {
      pushEntry(`${origin}/${locale}${calc.path}`, "weekly", 0.9, calc.alternates, calc.lastModified);
      for (const ex of calc.examples) {
        pushEntry(`${origin}/${locale}${ex.path}`, "monthly", 0.7, ex.alternates, calc.lastModified);
      }
    }

    for (const game of gameItems) {
      pushEntry(`${origin}/${locale}${game.path}`, "weekly", 0.7, game.alternates, game.lastModified);
    }

    for (const puzzle of puzzleItems) {
      pushEntry(`${origin}/${locale}${puzzle.path}`, "monthly", 0.7, puzzle.alternates);
    }
  }

  return entries;
}
