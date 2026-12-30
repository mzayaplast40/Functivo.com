"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase1Bundle } from "@/i18n/expansion/phase1";
import {
  CREATOR_CURRENCIES,
  CREATOR_RATES_LAST_UPDATED,
  CREATOR_SUBROUTES,
  INSTAGRAM_DEFAULTS,
  SHORTS_RPM_RANGE,
  TIKTOK_REWARDS_DEFAULTS,
  YOUTUBE_CREATOR_SHARE_DEFAULT,
  YOUTUBE_NICHE_PRESETS,
  getNichePreset,
  type AudienceGeoTier,
  type CreatorPlatformTab,
  type CreatorViewMode,
} from "@/lib/expansion/creatorRates";
import {
  calculateCreatorEarnings,
  convertUsdToCurrency,
  type GrowthProjectionPoint,
} from "@/lib/expansion/creatorEarningsMath";

const STORAGE_KEY = "fx-creator-earnings-v1";

interface CreatorEarningsEnhancedProps {
  locale: LocaleCode;
  defaultTab?: CreatorPlatformTab;
}

interface CreatorUiState {
  currency: string;
  niche: string;
  geoTier: AudienceGeoTier;
  includeYoutube: boolean;
  includeShorts: boolean;
  includeTiktok: boolean;
  includeInstagram: boolean;
  viewMode: CreatorViewMode;
  dailyViews: string;
  viewsPerVideo: string;
  videosPerMonth: string;
  monthlyViews: string;
  ytRateMode: "rpm" | "cpm";
  ytRpm: string;
  ytCpm: string;
  monetizedSharePct: string;
  creatorSharePct: string;
  adBlockPct: string;
  shortsMonthlyViews: string;
  shortsRpm: string;
  tiktokMonthlyViews: string;
  tiktokQualifiedPct: string;
  tiktokRpm: string;
  igMonthlyViews: string;
  igBonusRpm: string;
  igSponsorCpm: string;
  igDealsPerMonth: string;
  includeFacebookCrosspost: boolean;
  monthlyGrowthPct: string;
  taxPct: string;
  targetMonthlyUsd: string;
}

const DEFAULT_STATE: CreatorUiState = {
  currency: "USD",
  niche: "general",
  geoTier: "tier1",
  includeYoutube: true,
  includeShorts: true,
  includeTiktok: true,
  includeInstagram: true,
  viewMode: "monthly",
  dailyViews: "3500",
  viewsPerVideo: "12500",
  videosPerMonth: "8",
  monthlyViews: "100000",
  ytRateMode: "rpm",
  ytRpm: String(getNichePreset("general").rpmMid),
  ytCpm: String(getNichePreset("general").cpmMid),
  monetizedSharePct: "65",
  creatorSharePct: String(YOUTUBE_CREATOR_SHARE_DEFAULT * 100),
  adBlockPct: "15",
  shortsMonthlyViews: "250000",
  shortsRpm: String(SHORTS_RPM_RANGE.mid),
  tiktokMonthlyViews: "300000",
  tiktokQualifiedPct: String(TIKTOK_REWARDS_DEFAULTS.qualifiedSharePct),
  tiktokRpm: String(TIKTOK_REWARDS_DEFAULTS.rpmMid),
  igMonthlyViews: "150000",
  igBonusRpm: String(INSTAGRAM_DEFAULTS.bonusRpmMid),
  igSponsorCpm: String(getNichePreset("general").igSponsorCpmMid),
  igDealsPerMonth: String(INSTAGRAM_DEFAULTS.sponsorDealsPerMonth),
  includeFacebookCrosspost: false,
  monthlyGrowthPct: "5",
  taxPct: "20",
  targetMonthlyUsd: "3000",
};

function parseNum(v: string, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function formatMoney(value: number, currency: string, locale: LocaleCode): string {
  const safe = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat(LOCALES[locale]?.intlTag || locale, {
      style: "currency",
      currency,
      minimumFractionDigits: safe >= 1000 || currency === "JPY" || currency === "KRW" ? 0 : 2,
      maximumFractionDigits: safe >= 1000 || currency === "JPY" || currency === "KRW" ? 0 : 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(2)}`;
  }
}

function formatCompact(value: number, locale: LocaleCode): string {
  try {
    return new Intl.NumberFormat(LOCALES[locale]?.intlTag || locale, {
      maximumFractionDigits: 0,
    }).format(Math.round(value));
  } catch {
    return Math.round(value).toLocaleString("en-US");
  }
}

export function CreatorEarningsEnhanced({
  locale,
  defaultTab = "youtube",
}: CreatorEarningsEnhancedProps) {
  const dir = LOCALES[locale].dir;
  const bundle = getExpansionPhase1Bundle(locale);
  const copy = bundle.creatorEarnings;

  const [tab, setTab] = useState<CreatorPlatformTab>(defaultTab);
  const [state, setState] = useState<CreatorUiState>(() => ({
    ...DEFAULT_STATE,
    currency: (CREATOR_CURRENCIES as readonly string[]).includes(LOCALES[locale].defaultCurrency)
      ? LOCALES[locale].defaultCurrency
      : "USD",
  }));

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  // Restore saved inputs or URL query params
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("v");
      if (fromUrl) {
        const parsed = JSON.parse(decodeURIComponent(fromUrl)) as Partial<CreatorUiState>;
        if (parsed && typeof parsed === "object") {
          setState((prev) => ({ ...prev, ...parsed }));
          return;
        }
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<CreatorUiState>;
        if (saved && typeof saved === "object") {
          setState((prev) => ({ ...prev, ...saved }));
        }
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  // Persist inputs locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const updateField = <K extends keyof CreatorUiState>(key: K, value: CreatorUiState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const applyNiche = (nicheId: string) => {
    const preset = getNichePreset(nicheId);
    setState((prev) => ({
      ...prev,
      niche: nicheId,
      ytRpm: String(preset.rpmMid),
      ytCpm: String(preset.cpmMid),
      igSponsorCpm: String(preset.igSponsorCpmMid),
    }));
  };

  const loadExample = () => {
    const finance = getNichePreset("finance");
    setState((prev) => ({
      ...DEFAULT_STATE,
      currency: prev.currency,
      niche: "finance",
      monthlyViews: "250000",
      ytRpm: String(finance.rpmMid),
      ytCpm: String(finance.cpmMid),
      shortsMonthlyViews: "500000",
      tiktokMonthlyViews: "400000",
      igMonthlyViews: "200000",
      igSponsorCpm: String(finance.igSponsorCpmMid),
      igDealsPerMonth: "3",
      monthlyGrowthPct: "7",
    }));
  };

  const resetAll = () => {
    setState({
      ...DEFAULT_STATE,
      currency: (CREATOR_CURRENCIES as readonly string[]).includes(LOCALES[locale].defaultCurrency)
        ? LOCALES[locale].defaultCurrency
        : "USD",
    });
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const result = useMemo(
    () =>
      calculateCreatorEarnings({
        includeYoutube: state.includeYoutube,
        includeShorts: state.includeShorts,
        includeTiktok: state.includeTiktok,
        includeInstagram: state.includeInstagram,
        viewMode: state.viewMode,
        dailyViews: parseNum(state.dailyViews, 0),
        viewsPerVideo: parseNum(state.viewsPerVideo, 0),
        videosPerMonth: parseNum(state.videosPerMonth, 8),
        monthlyViews: parseNum(state.monthlyViews, 0),
        ytRateMode: state.ytRateMode,
        ytRpm: parseNum(state.ytRpm, 3.5),
        ytCpm: parseNum(state.ytCpm, 7),
        monetizedSharePct: parseNum(state.monetizedSharePct, 65),
        creatorSharePct: parseNum(state.creatorSharePct, 55),
        adBlockPct: parseNum(state.adBlockPct, 15),
        shortsMonthlyViews: parseNum(state.shortsMonthlyViews, 0),
        shortsRpm: parseNum(state.shortsRpm, SHORTS_RPM_RANGE.mid),
        tiktokMonthlyViews: parseNum(state.tiktokMonthlyViews, 0),
        tiktokQualifiedPct: parseNum(state.tiktokQualifiedPct, 50),
        tiktokRpm: parseNum(state.tiktokRpm, TIKTOK_REWARDS_DEFAULTS.rpmMid),
        igMonthlyViews: parseNum(state.igMonthlyViews, 0),
        igBonusRpm: parseNum(state.igBonusRpm, INSTAGRAM_DEFAULTS.bonusRpmMid),
        igSponsorCpm: parseNum(state.igSponsorCpm, 18),
        igDealsPerMonth: parseNum(state.igDealsPerMonth, 2),
        includeFacebookCrosspost: state.includeFacebookCrosspost,
        geoTier: state.geoTier,
        monthlyGrowthPct: parseNum(state.monthlyGrowthPct, 5),
        taxPct: parseNum(state.taxPct, 20),
        targetMonthlyUsd: parseNum(state.targetMonthlyUsd, 3000),
      }),
    [state]
  );

  const fx = (usd: number) => convertUsdToCurrency(usd, state.currency);
  const fmtC = (usd: number) => formatMoney(fx(usd), state.currency, locale);

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.searchParams.set("v", encodeURIComponent(JSON.stringify(state)));
    return url.toString();
  };

  const tabOptions: Array<{ value: CreatorPlatformTab; label: string }> = [
    { value: "youtube", label: copy.tabs.youtube },
    { value: "shorts", label: copy.tabs.shorts },
    { value: "tiktok", label: copy.tabs.tiktok },
    { value: "instagram", label: copy.tabs.instagram },
    { value: "mix", label: copy.tabs.mix },
  ];

  const activePlatformEstimate =
    tab === "youtube"
      ? result.youtubeLong
      : tab === "shorts"
      ? result.youtubeShorts
      : tab === "tiktok"
      ? result.tiktok
      : tab === "instagram"
      ? {
          low: result.instagramBonus.low + result.instagramSponsor.low + result.facebookCrosspost.low,
          mid: result.instagramBonus.mid + result.instagramSponsor.mid + result.facebookCrosspost.mid,
          high: result.instagramBonus.high + result.instagramSponsor.high + result.facebookCrosspost.high,
        }
      : result.totalMonthlyGross;

  const mixSegments = [
    {
      label: copy.labels.youtubeLongLabel,
      value: result.youtubeLong.mid,
      displayValue: fmtC(result.youtubeLong.mid),
      color: "#ef4444",
    },
    {
      label: copy.labels.youtubeShortsLabel,
      value: result.youtubeShorts.mid,
      displayValue: fmtC(result.youtubeShorts.mid),
      color: "#f97316",
    },
    {
      label: copy.labels.tiktokLabel,
      value: result.tiktok.mid,
      displayValue: fmtC(result.tiktok.mid),
      color: "#06b6d4",
    },
    {
      label: copy.labels.igSponsorLabel,
      value: result.instagramBonus.mid + result.instagramSponsor.mid,
      displayValue: fmtC(result.instagramBonus.mid + result.instagramSponsor.mid),
      color: "#ec4899",
    },
    ...(state.includeFacebookCrosspost
      ? [
          {
            label: copy.labels.fbCrosspostLabel,
            value: result.facebookCrosspost.mid,
            displayValue: fmtC(result.facebookCrosspost.mid),
            color: "#3b82f6",
          },
        ]
      : []),
  ].filter((s) => s.value > 0);

  const projectionColumns: DataTableColumn<GrowthProjectionPoint>[] = [
    {
      key: "month",
      header: copy.labels.monthCol,
      sortValue: (r) => r.month,
      csvValue: (r) => r.month,
      render: (r) => <bdi dir="ltr" className="font-semibold">{r.month}</bdi>,
    },
    {
      key: "monthly",
      header: copy.labels.monthlyCol,
      align: "end",
      sortValue: (r) => r.monthlyUsd,
      csvValue: (r) => fx(r.monthlyUsd).toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums font-semibold">{fmtC(r.monthlyUsd)}</bdi>,
    },
    {
      key: "cumulative",
      header: copy.labels.cumulativeCol,
      align: "end",
      sortValue: (r) => r.cumulativeUsd,
      csvValue: (r) => fx(r.cumulativeUsd).toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums text-amber-700 dark:text-amber-300 font-bold">{fmtC(r.cumulativeUsd)}</bdi>,
    },
  ];

  // Lightweight 12-month bar chart SVG (RTL-aware order)
  const maxMonthVal = Math.max(1, ...result.projection12m.map((p) => p.monthlyUsd));
  const chartPoints = dir === "rtl" ? [...result.projection12m].reverse() : result.projection12m;

  const inputsPanel = (
    <div className="space-y-4">
      <SegmentedControl<CreatorPlatformTab>
        options={tabOptions}
        value={tab}
        onChange={setTab}
        ariaLabel={copy.heading}
        compact
      />

      {/* Global selectors */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {copy.labels.currency}
          </label>
          <select
            value={state.currency}
            onChange={(e) => updateField("currency", e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {CREATOR_CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {copy.labels.audienceGeo}
          </label>
          <select
            value={state.geoTier}
            onChange={(e) => updateField("geoTier", e.target.value as AudienceGeoTier)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            <option value="tier1">{copy.geoTiers.tier1}</option>
            <option value="tier2">{copy.geoTiers.tier2}</option>
            <option value="tier3">{copy.geoTiers.tier3}</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {copy.labels.nichePreset}
        </label>
        <select
          value={state.niche}
          onChange={(e) => applyNiche(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
        >
          {YOUTUBE_NICHE_PRESETS.map((n) => (
            <option key={n.id} value={n.id}>
              {copy.niches[n.id as keyof typeof copy.niches]}
            </option>
          ))}
        </select>
      </div>

      {/* Tab-specific inputs */}
      {tab === "youtube" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={state.includeYoutube}
                onChange={(e) => updateField("includeYoutube", e.target.checked)}
                className="h-4 w-4 rounded accent-amber-500"
              />
              {copy.labels.includePlatform}
            </label>
            <SegmentedControl
              options={[
                { value: "rpm" as const, label: copy.rateModes.rpm },
                { value: "cpm" as const, label: copy.rateModes.cpm },
              ]}
              value={state.ytRateMode}
              onChange={(v) => updateField("ytRateMode", v)}
              ariaLabel="Rate mode"
              compact
            />
          </div>

          <SegmentedControl
            options={[
              { value: "daily" as const, label: copy.viewModes.daily },
              { value: "perVideo" as const, label: copy.viewModes.perVideo },
              { value: "monthly" as const, label: copy.viewModes.monthly },
            ]}
            value={state.viewMode}
            onChange={(v) => updateField("viewMode", v)}
            ariaLabel="View mode"
            compact
          />

          {state.viewMode === "daily" && (
            <NumberField
              id="ce-daily-views"
              label={copy.labels.dailyViews}
              value={state.dailyViews}
              onChange={(v) => updateField("dailyViews", v)}
              min={0}
              max={1e12}
            />
          )}
          {state.viewMode === "perVideo" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField
                id="ce-views-vid"
                label={copy.labels.viewsPerVideo}
                value={state.viewsPerVideo}
                onChange={(v) => updateField("viewsPerVideo", v)}
                min={0}
                max={1e12}
              />
              <NumberField
                id="ce-vids-mo"
                label={copy.labels.videosPerMonth}
                value={state.videosPerMonth}
                onChange={(v) => updateField("videosPerMonth", v)}
                min={1}
                max={1000}
              />
            </div>
          )}
          {state.viewMode === "monthly" && (
            <NumberField
              id="ce-monthly-views"
              label={copy.labels.monthlyViews}
              value={state.monthlyViews}
              onChange={(v) => updateField("monthlyViews", v)}
              min={0}
              max={1e12}
            />
          )}

          {state.ytRateMode === "rpm" ? (
            <NumberField
              id="ce-yt-rpm"
              label={copy.labels.rpmUsd}
              value={state.ytRpm}
              onChange={(v) => updateField("ytRpm", v)}
              min={0}
              max={200}
              step="0.1"
              prefix="$"
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField
                id="ce-yt-cpm"
                label={copy.labels.cpmUsd}
                value={state.ytCpm}
                onChange={(v) => updateField("ytCpm", v)}
                min={0}
                max={200}
                step="0.1"
                prefix="$"
              />
              <NumberField
                id="ce-yt-mon"
                label={copy.labels.monetizedShare}
                value={state.monetizedSharePct}
                onChange={(v) => updateField("monetizedSharePct", v)}
                min={0}
                max={100}
                suffix="%"
              />
              <NumberField
                id="ce-yt-share"
                label={copy.labels.creatorShare}
                value={state.creatorSharePct}
                onChange={(v) => updateField("creatorSharePct", v)}
                min={0}
                max={100}
                suffix="%"
              />
              <NumberField
                id="ce-yt-adblock"
                label={copy.labels.adBlockPct}
                value={state.adBlockPct}
                onChange={(v) => updateField("adBlockPct", v)}
                min={0}
                max={100}
                suffix="%"
              />
            </div>
          )}
        </div>
      )}

      {tab === "shorts" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={state.includeShorts}
              onChange={(e) => updateField("includeShorts", e.target.checked)}
              className="h-4 w-4 rounded accent-amber-500"
            />
            {copy.labels.includePlatform}
          </label>
          <NumberField
            id="ce-shorts-views"
            label={copy.labels.shortsViews}
            value={state.shortsMonthlyViews}
            onChange={(v) => updateField("shortsMonthlyViews", v)}
            min={0}
            max={1e12}
          />
          <NumberField
            id="ce-shorts-rpm"
            label={copy.labels.shortsRpm}
            value={state.shortsRpm}
            onChange={(v) => updateField("shortsRpm", v)}
            min={0}
            max={5}
            step="0.01"
            prefix="$"
          />
        </div>
      )}

      {tab === "tiktok" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={state.includeTiktok}
              onChange={(e) => updateField("includeTiktok", e.target.checked)}
              className="h-4 w-4 rounded accent-amber-500"
            />
            {copy.labels.includePlatform}
          </label>
          <NumberField
            id="ce-tt-views"
            label={copy.labels.tiktokViews}
            value={state.tiktokMonthlyViews}
            onChange={(v) => updateField("tiktokMonthlyViews", v)}
            min={0}
            max={1e12}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              id="ce-tt-qual"
              label={copy.labels.tiktokQualifiedPct}
              value={state.tiktokQualifiedPct}
              onChange={(v) => updateField("tiktokQualifiedPct", v)}
              min={0}
              max={100}
              suffix="%"
            />
            <NumberField
              id="ce-tt-rpm"
              label={copy.labels.tiktokRpm}
              value={state.tiktokRpm}
              onChange={(v) => updateField("tiktokRpm", v)}
              min={0}
              max={20}
              step="0.05"
              prefix="$"
            />
          </div>
        </div>
      )}

      {tab === "instagram" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={state.includeInstagram}
              onChange={(e) => updateField("includeInstagram", e.target.checked)}
              className="h-4 w-4 rounded accent-amber-500"
            />
            {copy.labels.includePlatform}
          </label>
          <NumberField
            id="ce-ig-views"
            label={copy.labels.igViews}
            value={state.igMonthlyViews}
            onChange={(v) => updateField("igMonthlyViews", v)}
            min={0}
            max={1e12}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <NumberField
              id="ce-ig-bonus"
              label={copy.labels.igBonusRpm}
              value={state.igBonusRpm}
              onChange={(v) => updateField("igBonusRpm", v)}
              min={0}
              max={20}
              step="0.01"
              prefix="$"
            />
            <NumberField
              id="ce-ig-sponsor"
              label={copy.labels.igSponsorCpm}
              value={state.igSponsorCpm}
              onChange={(v) => updateField("igSponsorCpm", v)}
              min={0}
              max={200}
              step="0.5"
              prefix="$"
            />
            <NumberField
              id="ce-ig-deals"
              label={copy.labels.igDeals}
              value={state.igDealsPerMonth}
              onChange={(v) => updateField("igDealsPerMonth", v)}
              min={0}
              max={50}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={state.includeFacebookCrosspost}
              onChange={(e) => updateField("includeFacebookCrosspost", e.target.checked)}
              className="h-4 w-4 rounded accent-amber-500"
            />
            {copy.labels.fbCrosspost}
          </label>
        </div>
      )}

      {/* Global tax / growth / goal inputs */}
      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField
          id="ce-growth"
          label={copy.labels.monthlyGrowth}
          value={state.monthlyGrowthPct}
          onChange={(v) => updateField("monthlyGrowthPct", v)}
          min={0}
          max={100}
          suffix="%"
        />
        <NumberField
          id="ce-tax"
          label={copy.labels.taxPct}
          value={state.taxPct}
          onChange={(v) => updateField("taxPct", v)}
          min={0}
          max={80}
          suffix="%"
        />
        <NumberField
          id="ce-goal"
          label={copy.labels.targetMonthlyIncome}
          value={state.targetMonthlyUsd}
          onChange={(v) => updateField("targetMonthlyUsd", v)}
          min={0}
          max={1e7}
          prefix="$"
        />
      </div>
    </div>
  );

  const resultsPanel = (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <ResultCard
          label={`${copy.tabs[tab]} • ${copy.labels.low}`}
          value={fmtC(activePlatformEstimate.low)}
        />
        <ResultCard
          label={`${copy.tabs[tab]} • ${copy.labels.expected}`}
          value={fmtC(activePlatformEstimate.mid)}
          highlight
        />
        <ResultCard
          label={`${copy.tabs[tab]} • ${copy.labels.high}`}
          value={fmtC(activePlatformEstimate.high)}
          tone="emerald"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ResultCard
          label={copy.labels.monthlyGross}
          value={fmtC(result.totalMonthlyGross.mid)}
          tone="sky"
        />
        <ResultCard
          label={copy.labels.monthlyNet}
          value={fmtC(result.totalMonthlyNet.mid)}
          tone="emerald"
        />
        <ResultCard
          label={copy.labels.yearlyGross}
          value={fmtC(result.totalYearlyGross.mid)}
        />
        <ResultCard
          label={copy.labels.blendedRpm}
          value={fmtC(result.effectiveBlendedRpm)}
        />
      </div>

      {mixSegments.length > 0 && (
        <DonutChart
          segments={mixSegments}
          centerLabel={copy.labels.expected}
          centerValue={fmtC(result.totalMonthlyGross.mid)}
          ariaLabel={copy.labels.platformMixTitle}
        />
      )}

      {/* 12-Month Growth Bar Chart */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white">
            {copy.labels.growthChartTitle}
          </h3>
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            <bdi dir="ltr">
              {fmtC(result.projection12m[11]?.cumulativeUsd ?? 0)}
            </bdi>
          </span>
        </div>
        <div className="grid h-32 grid-cols-12 items-end gap-1.5 pt-2">
          {chartPoints.map((pt) => {
            const pct = Math.max(6, (pt.monthlyUsd / maxMonthVal) * 100);
            return (
              <div key={pt.month} className="flex h-full flex-col items-center justify-end gap-1">
                <div
                  className="w-full rounded-t bg-amber-500/85 transition-all dark:bg-amber-400/85"
                  style={{ height: `${pct}%` }}
                  title={`M${pt.month}: ${fmtC(pt.monthlyUsd)}`}
                />
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {pt.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Goal Mode Summary */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
        <h3 className="mb-2 text-xs font-bold text-slate-900 dark:text-white">
          {copy.labels.goalHeading} (<bdi dir="ltr">{fmtC(parseNum(state.targetMonthlyUsd, 3000))}</bdi>)
        </h3>
        <div className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1924]">
            <div className="text-[10px] text-slate-500">{copy.tabs.youtube}</div>
            <div className="font-bold tabular-nums text-slate-900 dark:text-white">
              <bdi dir="ltr">{formatCompact(result.goalViewsNeeded.youtubeLong, locale)}</bdi>
            </div>
          </div>
          <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1924]">
            <div className="text-[10px] text-slate-500">{copy.tabs.shorts}</div>
            <div className="font-bold tabular-nums text-slate-900 dark:text-white">
              <bdi dir="ltr">{formatCompact(result.goalViewsNeeded.youtubeShorts, locale)}</bdi>
            </div>
          </div>
          <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1924]">
            <div className="text-[10px] text-slate-500">{copy.tabs.tiktok}</div>
            <div className="font-bold tabular-nums text-slate-900 dark:text-white">
              <bdi dir="ltr">{formatCompact(result.goalViewsNeeded.tiktok, locale)}</bdi>
            </div>
          </div>
          <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1924]">
            <div className="text-[10px] text-slate-500">{copy.tabs.instagram}</div>
            <div className="font-bold tabular-nums text-slate-900 dark:text-white">
              <bdi dir="ltr">{formatCompact(result.goalViewsNeeded.instagramBonus, locale)}</bdi>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const footerSlot = (
    <div className="space-y-5">
      <DataTable
        caption={copy.labels.projectionTableTitle}
        columns={projectionColumns}
        rows={result.projection12m}
        rowKey={(r) => String(r.month)}
        exportLabel={copy.exportCsvLabel}
        exportFilename="creator-earnings-12m.csv"
      />

      {/* Dedicated sub-route links */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {copy.labels.subroutesHeading}
        </h3>
        <div className="flex flex-wrap gap-2">
          {CREATOR_SUBROUTES.map((sub) => (
            <Link
              key={sub}
              href={`/${locale}/calculators/creator-earnings-calculator/${sub}`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
            >
              {copy.subroutes[sub].h1}
            </Link>
          ))}
        </div>
      </div>

      {/* Visible disclaimer & lastUpdated */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-[11px] text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
        <span>{copy.disclaimer}</span>
        <span className="shrink-0 font-semibold">
          {copy.lastUpdatedLabel}: <bdi dir="ltr">{CREATOR_RATES_LAST_UPDATED}</bdi>
        </span>
      </div>
    </div>
  );

  return (
    <CalculatorShell
      dir={dir}
      badge={copy.badge}
      title={copy.heading}
      subtitle={copy.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={loadExample}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copy.exampleLabel}
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.resetLabel}
          </button>
          <ShareButton
            label={copy.shareLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.heading}
            getShareUrl={getShareUrl}
          />
        </>
      }
      inputsPanel={inputsPanel}
      resultsPanel={resultsPanel}
      footerSlot={footerSlot}
    />
  );
}
