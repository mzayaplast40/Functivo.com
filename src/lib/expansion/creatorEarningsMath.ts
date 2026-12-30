/**
 * Pure TypeScript calculation engine for YouTube, Shorts, TikTok, and Instagram creator earnings.
 * No hardcoded RPM/CPM rates: defaults come from creatorRates.ts.
 */
import {
  AUDIENCE_GEO_MULTIPLIERS,
  CREATOR_CURRENCY_RATES,
  INSTAGRAM_DEFAULTS,
  SHORTS_RPM_RANGE,
  TIKTOK_REWARDS_DEFAULTS,
  YOUTUBE_CREATOR_SHARE_DEFAULT,
  type AudienceGeoTier,
  type CreatorViewMode,
} from "./creatorRates";

export type RangeEstimate = {
  low: number;
  mid: number;
  high: number;
};

export interface CreatorEarningsInput {
  // Platform toggles
  includeYoutube: boolean;
  includeShorts: boolean;
  includeTiktok: boolean;
  includeInstagram: boolean;

  // YouTube Long-Form
  viewMode: CreatorViewMode;
  dailyViews: number;
  viewsPerVideo: number;
  videosPerMonth: number;
  monthlyViews: number;
  ytRateMode: "rpm" | "cpm";
  ytRpm: number;
  ytCpm: number;
  monetizedSharePct: number; // 0..100
  creatorSharePct: number; // 0..100 (default 55)
  adBlockPct: number; // 0..100

  // YouTube Shorts
  shortsMonthlyViews: number;
  shortsRpm: number;

  // TikTok Creator Rewards
  tiktokMonthlyViews: number;
  tiktokQualifiedPct: number; // 0..100
  tiktokRpm: number;

  // Instagram Reels & Sponsorships
  igMonthlyViews: number;
  igBonusRpm: number;
  igSponsorCpm: number;
  igDealsPerMonth: number;
  includeFacebookCrosspost: boolean;

  // Global modifiers
  geoTier: AudienceGeoTier;
  monthlyGrowthPct: number; // 0..100
  taxPct: number; // 0..80
  targetMonthlyUsd: number;
  daysPerMonth?: number;
}

export interface GrowthProjectionPoint {
  month: number;
  monthlyUsd: number;
  cumulativeUsd: number;
}

export interface PlatformMixResult {
  youtubeLong: RangeEstimate;
  youtubeShorts: RangeEstimate;
  tiktok: RangeEstimate;
  instagramBonus: RangeEstimate;
  instagramSponsor: RangeEstimate;
  facebookCrosspost: RangeEstimate;
  totalMonthlyGross: RangeEstimate;
  totalMonthlyNet: RangeEstimate;
  totalYearlyGross: RangeEstimate;
  totalYearlyNet: RangeEstimate;
  perVideoGross: RangeEstimate;
  effectiveBlendedRpm: number;
  goalViewsNeeded: {
    youtubeLong: number;
    youtubeShorts: number;
    tiktok: number;
    instagramBonus: number;
  };
  projection12m: GrowthProjectionPoint[];
  normalizedMonthlyViews: number;
}

export const DAYS_PER_MONTH = 30.4;

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function normalizeMonthlyViews(
  mode: CreatorViewMode,
  dailyViews: number,
  viewsPerVideo: number,
  videosPerMonth: number,
  monthlyViews: number,
  daysPerMonth = DAYS_PER_MONTH
): number {
  const safeDays = clampNumber(daysPerMonth, 1, 31);
  if (mode === "daily") {
    return clampNumber(dailyViews, 0, 1e12) * safeDays;
  }
  if (mode === "perVideo") {
    return clampNumber(viewsPerVideo, 0, 1e12) * clampNumber(videosPerMonth, 0, 10000);
  }
  return clampNumber(monthlyViews, 0, 1e12);
}

/**
 * Simple RPM calculation: views * (rpm / 1000).
 * Guaranteed: 100,000 views @ $3 RPM = $300.00.
 */
export function calcRpmEarnings(views: number, rpm: number): number {
  const safeViews = clampNumber(views, 0, 1e12);
  const safeRpm = clampNumber(rpm, 0, 200);
  return (safeViews / 1000) * safeRpm;
}

/**
 * CPM calculation: views * monetizedShare * (1 - adBlockShare) * (cpm / 1000) * creatorShare.
 * Guaranteed: 1,000,000 views @ $10 CPM, 100% monetized, 0% adBlock, 55% share = $5,500.00.
 */
export function calcCpmEarnings(
  views: number,
  cpm: number,
  monetizedSharePct = 100,
  creatorSharePct = YOUTUBE_CREATOR_SHARE_DEFAULT * 100,
  adBlockPct = 0
): number {
  const safeViews = clampNumber(views, 0, 1e12);
  const safeCpm = clampNumber(cpm, 0, 200);
  const mon = clampNumber(monetizedSharePct, 0, 100) / 100;
  const share = clampNumber(creatorSharePct, 0, 100) / 100;
  const adBlock = clampNumber(adBlockPct, 0, 100) / 100;
  return (safeViews / 1000) * safeCpm * mon * (1 - adBlock) * share;
}

function makeRange(mid: number, lowFactor = 0.65, highFactor = 1.45): RangeEstimate {
  const safeMid = Math.max(0, Number.isFinite(mid) ? mid : 0);
  return {
    low: safeMid * lowFactor,
    mid: safeMid,
    high: safeMid * highFactor,
  };
}

export function build12MonthGrowthProjection(
  startingMonthlyUsd: number,
  monthlyGrowthPct: number
): GrowthProjectionPoint[] {
  const base = Math.max(0, Number.isFinite(startingMonthlyUsd) ? startingMonthlyUsd : 0);
  const rate = clampNumber(monthlyGrowthPct, 0, 100) / 100;
  const points: GrowthProjectionPoint[] = [];
  let cumulative = 0;

  for (let m = 1; m <= 12; m++) {
    // Month 1 = base, month m = base * (1 + r)^(m - 1)
    const monthlyUsd = base * Math.pow(1 + rate, m - 1);
    cumulative += monthlyUsd;
    points.push({ month: m, monthlyUsd, cumulativeUsd: cumulative });
  }
  return points;
}

export function convertUsdToCurrency(
  amountUsd: number,
  currency: string,
  rates: Record<string, number> = CREATOR_CURRENCY_RATES
): number {
  const rate = rates[currency] ?? CREATOR_CURRENCY_RATES[currency] ?? 1;
  return amountUsd * rate;
}

export function convertCurrencyToUsd(
  amountLocal: number,
  currency: string,
  rates: Record<string, number> = CREATOR_CURRENCY_RATES
): number {
  const rate = rates[currency] ?? CREATOR_CURRENCY_RATES[currency] ?? 1;
  return rate > 0 ? amountLocal / rate : amountLocal;
}

export function calculateCreatorEarnings(input: CreatorEarningsInput): PlatformMixResult {
  const geoMult = AUDIENCE_GEO_MULTIPLIERS[input.geoTier] ?? 1;
  const taxRate = clampNumber(input.taxPct, 0, 80) / 100;
  const netMult = 1 - taxRate;
  const days = clampNumber(input.daysPerMonth ?? DAYS_PER_MONTH, 1, 31);

  const ytMonthlyViews = normalizeMonthlyViews(
    input.viewMode,
    input.dailyViews,
    input.viewsPerVideo,
    input.videosPerMonth,
    input.monthlyViews,
    days
  );

  // YouTube long-form
  const ytBaseMid =
    input.ytRateMode === "rpm"
      ? calcRpmEarnings(ytMonthlyViews, input.ytRpm * geoMult) *
        (1 - clampNumber(input.adBlockPct, 0, 100) / 100)
      : calcCpmEarnings(
          ytMonthlyViews,
          input.ytCpm * geoMult,
          input.monetizedSharePct,
          input.creatorSharePct,
          input.adBlockPct
        );
  const youtubeLong = input.includeYoutube
    ? makeRange(ytBaseMid, 0.65, 1.45)
    : { low: 0, mid: 0, high: 0 };

  // YouTube Shorts (uses RPM range relative to chosen shortsRpm)
  const shortsEffectiveRpm = clampNumber(input.shortsRpm, 0, 200) * geoMult;
  const shortsMid = input.includeShorts
    ? calcRpmEarnings(input.shortsMonthlyViews, shortsEffectiveRpm)
    : 0;
  const shortsRatioLow = SHORTS_RPM_RANGE.low / SHORTS_RPM_RANGE.mid;
  const shortsRatioHigh = SHORTS_RPM_RANGE.high / SHORTS_RPM_RANGE.mid;
  const youtubeShorts = input.includeShorts
    ? makeRange(shortsMid, Math.min(0.9, shortsRatioLow), Math.max(1.2, shortsRatioHigh))
    : { low: 0, mid: 0, high: 0 };

  // TikTok Creator Rewards
  const ttQualifiedViews =
    clampNumber(input.tiktokMonthlyViews, 0, 1e12) *
    (clampNumber(input.tiktokQualifiedPct, 0, 100) / 100);
  const ttMid = input.includeTiktok
    ? calcRpmEarnings(ttQualifiedViews, clampNumber(input.tiktokRpm, 0, 200) * geoMult)
    : 0;
  const ttRatioLow = TIKTOK_REWARDS_DEFAULTS.rpmLow / TIKTOK_REWARDS_DEFAULTS.rpmMid;
  const ttRatioHigh = TIKTOK_REWARDS_DEFAULTS.rpmHigh / TIKTOK_REWARDS_DEFAULTS.rpmMid;
  const tiktok = input.includeTiktok
    ? makeRange(ttMid, Math.min(0.9, ttRatioLow), Math.max(1.2, ttRatioHigh))
    : { low: 0, mid: 0, high: 0 };

  // Instagram Reels bonus + sponsorship + optional Facebook crosspost
  const igViews = clampNumber(input.igMonthlyViews, 0, 1e12);
  const igBonusMid = input.includeInstagram
    ? calcRpmEarnings(igViews, clampNumber(input.igBonusRpm, 0, 200) * geoMult)
    : 0;
  const igBonusRatioLow = INSTAGRAM_DEFAULTS.bonusRpmLow / INSTAGRAM_DEFAULTS.bonusRpmMid;
  const igBonusRatioHigh = INSTAGRAM_DEFAULTS.bonusRpmHigh / INSTAGRAM_DEFAULTS.bonusRpmMid;
  const instagramBonus = input.includeInstagram
    ? makeRange(igBonusMid, Math.min(0.9, igBonusRatioLow), Math.max(1.2, igBonusRatioHigh))
    : { low: 0, mid: 0, high: 0 };

  const igDeals = clampNumber(input.igDealsPerMonth, 0, 100);
  const igSponsorMid = input.includeInstagram
    ? (igViews / 1000) * clampNumber(input.igSponsorCpm, 0, 200) * geoMult * Math.min(1, igDeals * 0.5)
    : 0;
  const instagramSponsor = input.includeInstagram
    ? makeRange(igSponsorMid, 0.65, 1.5)
    : { low: 0, mid: 0, high: 0 };

  const fbCrosspostMid =
    input.includeInstagram && input.includeFacebookCrosspost
      ? calcRpmEarnings(
          igViews * INSTAGRAM_DEFAULTS.facebookCrosspostRatio,
          INSTAGRAM_DEFAULTS.facebookCrosspostRpm * geoMult
        )
      : 0;
  const facebookCrosspost =
    input.includeInstagram && input.includeFacebookCrosspost
      ? makeRange(fbCrosspostMid, 0.6, 1.4)
      : { low: 0, mid: 0, high: 0 };

  // Totals
  const totalMonthlyGross: RangeEstimate = {
    low:
      youtubeLong.low +
      youtubeShorts.low +
      tiktok.low +
      instagramBonus.low +
      instagramSponsor.low +
      facebookCrosspost.low,
    mid:
      youtubeLong.mid +
      youtubeShorts.mid +
      tiktok.mid +
      instagramBonus.mid +
      instagramSponsor.mid +
      facebookCrosspost.mid,
    high:
      youtubeLong.high +
      youtubeShorts.high +
      tiktok.high +
      instagramBonus.high +
      instagramSponsor.high +
      facebookCrosspost.high,
  };

  const totalMonthlyNet: RangeEstimate = {
    low: totalMonthlyGross.low * netMult,
    mid: totalMonthlyGross.mid * netMult,
    high: totalMonthlyGross.high * netMult,
  };

  const totalYearlyGross: RangeEstimate = {
    low: totalMonthlyGross.low * 12,
    mid: totalMonthlyGross.mid * 12,
    high: totalMonthlyGross.high * 12,
  };

  const totalYearlyNet: RangeEstimate = {
    low: totalMonthlyNet.low * 12,
    mid: totalMonthlyNet.mid * 12,
    high: totalMonthlyNet.high * 12,
  };

  const videosMo = Math.max(1, clampNumber(input.videosPerMonth, 1, 10000));
  const perVideoGross: RangeEstimate = {
    low: youtubeLong.low / videosMo,
    mid: youtubeLong.mid / videosMo,
    high: youtubeLong.high / videosMo,
  };

  const totalViewsAcrossEnabled =
    (input.includeYoutube ? ytMonthlyViews : 0) +
    (input.includeShorts ? clampNumber(input.shortsMonthlyViews, 0, 1e12) : 0) +
    (input.includeTiktok ? clampNumber(input.tiktokMonthlyViews, 0, 1e12) : 0) +
    (input.includeInstagram ? igViews : 0);

  const effectiveBlendedRpm =
    totalViewsAcrossEnabled > 0 ? (totalMonthlyGross.mid / totalViewsAcrossEnabled) * 1000 : 0;

  // Goal mode: views needed per month to reach targetMonthlyUsd
  const goal = clampNumber(input.targetMonthlyUsd, 0, 1e9);
  const effectiveYtRpm =
    input.ytRateMode === "rpm"
      ? input.ytRpm * geoMult * (1 - clampNumber(input.adBlockPct, 0, 100) / 100)
      : input.ytCpm *
        geoMult *
        (clampNumber(input.monetizedSharePct, 0, 100) / 100) *
        (1 - clampNumber(input.adBlockPct, 0, 100) / 100) *
        (clampNumber(input.creatorSharePct, 0, 100) / 100);
  const effectiveTtRpm =
    clampNumber(input.tiktokRpm, 0, 200) *
    geoMult *
    (clampNumber(input.tiktokQualifiedPct, 0, 100) / 100);
  const effectiveIgRpm = clampNumber(input.igBonusRpm, 0, 200) * geoMult;

  const goalViewsNeeded = {
    youtubeLong: effectiveYtRpm > 0 ? Math.ceil((goal / effectiveYtRpm) * 1000) : 0,
    youtubeShorts: shortsEffectiveRpm > 0 ? Math.ceil((goal / shortsEffectiveRpm) * 1000) : 0,
    tiktok: effectiveTtRpm > 0 ? Math.ceil((goal / effectiveTtRpm) * 1000) : 0,
    instagramBonus: effectiveIgRpm > 0 ? Math.ceil((goal / effectiveIgRpm) * 1000) : 0,
  };

  const projection12m = build12MonthGrowthProjection(totalMonthlyGross.mid, input.monthlyGrowthPct);

  return {
    youtubeLong,
    youtubeShorts,
    tiktok,
    instagramBonus,
    instagramSponsor,
    facebookCrosspost,
    totalMonthlyGross,
    totalMonthlyNet,
    totalYearlyGross,
    totalYearlyNet,
    perVideoGross,
    effectiveBlendedRpm,
    goalViewsNeeded,
    projection12m,
    normalizedMonthlyViews: ytMonthlyViews,
  };
}
