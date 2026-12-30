"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase8Bundle } from "@/i18n/viral/phase8";
import { FX_CURRENCY_EVENT, FX_CURRENCY_STORAGE_KEY } from "@/i18n/world-currencies";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { DonutChart, type SimpleChartSegment } from "@/components/viral/SimpleChart";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  APPLIANCE_PRESETS,
  GRID_CO2_PRESETS,
  type ApplianceCategory,
  type ElectricitySubPresetMeta,
} from "@/lib/viral/electricityConfig";
import {
  calculateElectricityEstimate,
  calculateWhatIfUpgrade,
  DEFAULT_BILLING_DAYS,
  serializeElectricityCsv,
  type ApplianceRowInput,
  type ComputedApplianceRow,
  type TariffTierInput,
} from "@/lib/viral/electricityMath";
import {
  ampsVoltsToWatts,
  btuPerHourToWatts,
  hpToWatts,
} from "@/lib/viral/unitConstants";
import { roundDecimal, safeParseNumber } from "@/lib/viral/percentMath";

const STORAGE_KEY = "functivo:viral:electricity:v1";

const CHART_COLORS = [
  "#f59e0b",
  "#0ea5e9",
  "#10b981",
  "#a855f7",
  "#ec4899",
  "#64748b",
];

const CATEGORIES: readonly ApplianceCategory[] = [
  "cooling",
  "kitchen",
  "laundry",
  "electronics",
  "lighting",
  "tools",
  "wellness",
];

interface EditableApplianceRow {
  id: string;
  presetId?: string;
  name: string;
  powerRaw: string;
  powerUnit: "W" | "kW";
  qtyRaw: string;
  hoursRaw: string;
  daysRaw: string;
  dutyRaw: string;
  standbyWRaw: string;
  standbyHoursRaw: string;
}

interface EditableTierRow {
  id: string;
  upToRaw: string;
  priceRaw: string;
}

function buildDefaultRows(
  copyNames: Record<string, string>,
  preset?: ElectricitySubPresetMeta
): EditableApplianceRow[] {
  if (preset) {
    return [
      {
        id: `row-${preset.id}`,
        presetId: preset.applianceId,
        name: copyNames[preset.applianceId] ?? preset.id,
        powerRaw: String(preset.watts),
        powerUnit: "W",
        qtyRaw: String(preset.qty),
        hoursRaw: String(preset.hoursPerDay),
        daysRaw: String(preset.daysPerWeek),
        dutyRaw: String(preset.dutyCyclePct),
        standbyWRaw: String(preset.standbyWatts),
        standbyHoursRaw: String(preset.standbyHours),
      },
    ];
  }

  return [
    {
      id: "row-ac",
      presetId: "ac-split-15t",
      name: copyNames["ac-split-15t"] ?? "Split AC (1.5 Ton)",
      powerRaw: "1500",
      powerUnit: "W",
      qtyRaw: "1",
      hoursRaw: "8",
      daysRaw: "7",
      dutyRaw: "70",
      standbyWRaw: "3",
      standbyHoursRaw: "16",
    },
    {
      id: "row-fridge",
      presetId: "fridge-standard",
      name: copyNames["fridge-standard"] ?? "Standard Refrigerator",
      powerRaw: "180",
      powerUnit: "W",
      qtyRaw: "1",
      hoursRaw: "24",
      daysRaw: "7",
      dutyRaw: "38",
      standbyWRaw: "0",
      standbyHoursRaw: "0",
    },
    {
      id: "row-pc",
      presetId: "gaming-pc",
      name: copyNames["gaming-pc"] ?? "Gaming PC Tower",
      powerRaw: "450",
      powerUnit: "W",
      qtyRaw: "1",
      hoursRaw: "5",
      daysRaw: "7",
      dutyRaw: "100",
      standbyWRaw: "8",
      standbyHoursRaw: "19",
    },
  ];
}

const DEFAULT_TIERS: EditableTierRow[] = [
  { id: "tier-1", upToRaw: "200", priceRaw: "0.10" },
  { id: "tier-2", upToRaw: "600", priceRaw: "0.18" },
  { id: "tier-3", upToRaw: "", priceRaw: "0.26" },
];

export function ElectricityCostEnhanced({
  locale,
  initialPreset,
}: {
  locale: LocaleCode;
  initialPreset?: ElectricitySubPresetMeta;
}) {
  const badge = getViralBundle(locale).section.badgeEnhanced;
  const copy = getViralPhase8Bundle(locale).electricity;
  const meta = LOCALES[locale];
  const intlTag = meta.intlTag;

  const [currency, setCurrency] = useState<string>(meta.defaultCurrency);
  const [pricingMode, setPricingMode] = useState<"flat" | "tiered">("flat");
  const [flatRateRaw, setFlatRateRaw] = useState<string>("0.18");
  const [fixedChargeRaw, setFixedChargeRaw] = useState<string>("0");
  const [taxRateRaw, setTaxRateRaw] = useState<string>("0");
  const [billingDaysRaw, setBillingDaysRaw] = useState<string>(
    String(DEFAULT_BILLING_DAYS)
  );
  const [gridPresetId, setGridPresetId] = useState<string>("world");
  const [co2FactorRaw, setCo2FactorRaw] = useState<string>("0.47");
  const [tiers, setTiers] = useState<EditableTierRow[]>(DEFAULT_TIERS);

  const [rows, setRows] = useState<EditableApplianceRow[]>(() =>
    buildDefaultRows(copy.applianceNames, initialPreset)
  );

  // Preset browser
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<ApplianceCategory | "all">("all");

  // Unit helper
  const [helperAmps, setHelperAmps] = useState<string>("10");
  const [helperVolts, setHelperVolts] = useState<string>("220");
  const [helperHp, setHelperHp] = useState<string>("1.5");
  const [helperBtu, setHelperBtu] = useState<string>("12000");

  // What-If Upgrade
  const [whatIfOldW, setWhatIfOldW] = useState<string>(
    initialPreset ? String(initialPreset.watts) : "1500"
  );
  const [whatIfNewW, setWhatIfNewW] = useState<string>(
    initialPreset ? String(Math.round(initialPreset.watts * 0.6)) : "900"
  );
  const [whatIfPrice, setWhatIfPrice] = useState<string>("450");
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Sync currency
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FX_CURRENCY_STORAGE_KEY);
      if (stored) setCurrency(stored);
    } catch {
      // ignore storage errors
    }
    const onCurrency = (ev: Event) => {
      const custom = ev as CustomEvent<{ currency?: string }>;
      if (custom.detail?.currency) setCurrency(custom.detail.currency);
    };
    window.addEventListener(FX_CURRENCY_EVENT, onCurrency);
    return () => window.removeEventListener(FX_CURRENCY_EVENT, onCurrency);
  }, []);

  // Hydrate URL query (?s=) or localStorage on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const sharedState = params.get("s");
      if (sharedState) {
        const parsed = JSON.parse(sharedState) as {
          pm?: "flat" | "tiered";
          r?: string;
          fc?: string;
          tx?: string;
          bd?: string;
          co2?: string;
          rows?: EditableApplianceRow[];
        };
        if (parsed.pm) setPricingMode(parsed.pm);
        if (typeof parsed.r === "string") setFlatRateRaw(parsed.r);
        if (typeof parsed.fc === "string") setFixedChargeRaw(parsed.fc);
        if (typeof parsed.tx === "string") setTaxRateRaw(parsed.tx);
        if (typeof parsed.bd === "string") setBillingDaysRaw(parsed.bd);
        if (typeof parsed.co2 === "string") setCo2FactorRaw(parsed.co2);
        if (Array.isArray(parsed.rows) && parsed.rows.length > 0) {
          setRows(parsed.rows.slice(0, 25));
        }
        return;
      }

      if (!initialPreset) {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as {
            pricingMode?: "flat" | "tiered";
            flatRateRaw?: string;
            fixedChargeRaw?: string;
            taxRateRaw?: string;
            billingDaysRaw?: string;
            gridPresetId?: string;
            co2FactorRaw?: string;
            tiers?: EditableTierRow[];
            rows?: EditableApplianceRow[];
          };
          if (saved.pricingMode) setPricingMode(saved.pricingMode);
          if (typeof saved.flatRateRaw === "string") setFlatRateRaw(saved.flatRateRaw);
          if (typeof saved.fixedChargeRaw === "string") setFixedChargeRaw(saved.fixedChargeRaw);
          if (typeof saved.taxRateRaw === "string") setTaxRateRaw(saved.taxRateRaw);
          if (typeof saved.billingDaysRaw === "string") setBillingDaysRaw(saved.billingDaysRaw);
          if (typeof saved.gridPresetId === "string") setGridPresetId(saved.gridPresetId);
          if (typeof saved.co2FactorRaw === "string") setCo2FactorRaw(saved.co2FactorRaw);
          if (Array.isArray(saved.tiers) && saved.tiers.length > 0) setTiers(saved.tiers.slice(0, 5));
          if (Array.isArray(saved.rows) && saved.rows.length > 0) setRows(saved.rows.slice(0, 25));
        }
      }
    } catch {
      // ignore invalid storage or URL payload
    }
  }, [initialPreset]);

  // Autosave
  useEffect(() => {
    if (initialPreset) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          pricingMode,
          flatRateRaw,
          fixedChargeRaw,
          taxRateRaw,
          billingDaysRaw,
          gridPresetId,
          co2FactorRaw,
          tiers,
          rows,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    initialPreset,
    pricingMode,
    flatRateRaw,
    fixedChargeRaw,
    taxRateRaw,
    billingDaysRaw,
    gridPresetId,
    co2FactorRaw,
    tiers,
    rows,
  ]);

  const formatMoney = (amount: number, decimals = 2): string => {
    const safe = Number.isFinite(amount) ? amount : 0;
    try {
      return new Intl.NumberFormat(intlTag, {
        style: "currency",
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(safe);
    } catch {
      return `${currency} ${safe.toFixed(decimals)}`;
    }
  };

  const formatNum = (val: number, maxDigits = 2): string => {
    const safe = Number.isFinite(val) ? val : 0;
    return new Intl.NumberFormat(intlTag, {
      maximumFractionDigits: maxDigits,
    }).format(safe);
  };

  const normalizedRows: ApplianceRowInput[] = useMemo(
    () =>
      rows.map((r) => ({
        id: r.id,
        name: r.name.trim() || copy.applianceNameLabel,
        powerValue: Math.max(0, safeParseNumber(r.powerRaw) || 0),
        powerUnit: r.powerUnit,
        quantity: Math.max(0, safeParseNumber(r.qtyRaw) || 0),
        hoursPerDay: Math.max(0, safeParseNumber(r.hoursRaw) || 0),
        daysPerWeek: Math.max(0, safeParseNumber(r.daysRaw) || 0),
        dutyCyclePct: Math.max(0, safeParseNumber(r.dutyRaw) || 0),
        standbyWatts: Math.max(0, safeParseNumber(r.standbyWRaw) || 0),
        standbyHoursPerDay: Math.max(0, safeParseNumber(r.standbyHoursRaw) || 0),
      })),
    [rows, copy.applianceNameLabel]
  );

  const normalizedTiers: TariffTierInput[] = useMemo(
    () =>
      tiers.map((t, idx) => {
        const isLast = idx === tiers.length - 1;
        const parsedUpTo = safeParseNumber(t.upToRaw);
        return {
          id: t.id,
          upToKwh: isLast || !Number.isFinite(parsedUpTo) || parsedUpTo <= 0 ? null : parsedUpTo,
          pricePerKwh: Math.max(0, safeParseNumber(t.priceRaw) || 0),
        };
      }),
    [tiers]
  );

  const estimate = useMemo(
    () =>
      calculateElectricityEstimate({
        appliances: normalizedRows,
        pricingMode,
        flatRatePerKwh: Math.max(0, safeParseNumber(flatRateRaw) || 0),
        tiers: normalizedTiers,
        fixedMonthlyCharge: Math.max(0, safeParseNumber(fixedChargeRaw) || 0),
        taxRatePct: Math.max(0, safeParseNumber(taxRateRaw) || 0),
        billingDays: safeParseNumber(billingDaysRaw) || DEFAULT_BILLING_DAYS,
        co2KgPerKwh: Math.max(0, safeParseNumber(co2FactorRaw) || 0),
      }),
    [
      normalizedRows,
      pricingMode,
      flatRateRaw,
      normalizedTiers,
      fixedChargeRaw,
      taxRateRaw,
      billingDaysRaw,
      co2FactorRaw,
    ]
  );

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APPLIANCE_PRESETS.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (!q) return true;
      const localized = (copy.applianceNames[p.id] ?? p.id).toLowerCase();
      return localized.includes(q) || p.id.toLowerCase().includes(q) || `${p.watts}w`.includes(q);
    });
  }, [searchQuery, categoryFilter, copy.applianceNames]);

  const whatIf = useMemo(() => {
    const leadRow = normalizedRows[0];
    return calculateWhatIfUpgrade({
      oldWatts: Math.max(0, safeParseNumber(whatIfOldW) || 0),
      newWatts: Math.max(0, safeParseNumber(whatIfNewW) || 0),
      quantity: leadRow?.quantity || 1,
      hoursPerDay: leadRow?.hoursPerDay || 8,
      daysPerWeek: leadRow?.daysPerWeek || 7,
      dutyCyclePct: leadRow?.dutyCyclePct ?? 100,
      ratePerKwh: estimate.effectiveBlendedRate,
      upgradeCost: Math.max(0, safeParseNumber(whatIfPrice) || 0),
      co2KgPerKwh: Math.max(0, safeParseNumber(co2FactorRaw) || 0),
    });
  }, [
    normalizedRows,
    whatIfOldW,
    whatIfNewW,
    whatIfPrice,
    estimate.effectiveBlendedRate,
    co2FactorRaw,
  ]);

  const chartSegments: SimpleChartSegment[] = useMemo(() => {
    const sorted = estimate.appliances;
    if (sorted.length === 0) return [];
    const top = sorted.slice(0, 5);
    const rest = sorted.slice(5);
    const segs: SimpleChartSegment[] = top.map((r, i) => ({
      label: r.name,
      value: Math.max(0.0001, r.billingCost),
      displayValue: formatMoney(r.billingCost),
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
    if (rest.length > 0) {
      const restSum = rest.reduce((acc, r) => acc + r.billingCost, 0);
      segs.push({
        label: `+${rest.length}`,
        value: Math.max(0.0001, restSum),
        displayValue: formatMoney(restSum),
        color: CHART_COLORS[5],
      });
    }
    return segs;
  }, [estimate.appliances, currency, intlTag]);

  const addPresetRow = (presetId: string) => {
    const preset = APPLIANCE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        presetId: preset.id,
        name: copy.applianceNames[preset.id] ?? preset.id,
        powerRaw: String(preset.watts),
        powerUnit: "W",
        qtyRaw: "1",
        hoursRaw: String(preset.defaultHoursPerDay),
        daysRaw: String(preset.defaultDaysPerWeek),
        dutyRaw: String(preset.dutyCyclePct),
        standbyWRaw: String(preset.standbyWatts),
        standbyHoursRaw: String(Math.max(0, roundDecimal(24 - preset.defaultHoursPerDay, 2))),
      },
    ]);
  };

  const addCustomRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${copy.applianceNameLabel} #${prev.length + 1}`,
        powerRaw: "100",
        powerUnit: "W",
        qtyRaw: "1",
        hoursRaw: "4",
        daysRaw: "7",
        dutyRaw: "100",
        standbyWRaw: "0",
        standbyHoursRaw: "0",
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<EditableApplianceRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const applyConvertedWatts = (watts: number) => {
    const rounded = String(roundDecimal(Math.max(0, watts), 1));
    if (rows.length === 0) {
      setRows([
        {
          id: `row-${Date.now()}`,
          name: copy.applianceNameLabel,
          powerRaw: rounded,
          powerUnit: "W",
          qtyRaw: "1",
          hoursRaw: "4",
          daysRaw: "7",
          dutyRaw: "100",
          standbyWRaw: "0",
          standbyHoursRaw: "0",
        },
      ]);
      return;
    }
    updateRow(rows[0].id, { powerRaw: rounded, powerUnit: "W" });
  };

  const handleGridChange = (id: string) => {
    setGridPresetId(id);
    const found = GRID_CO2_PRESETS.find((g) => g.id === id);
    if (found) setCo2FactorRaw(String(found.kgPerKwh));
  };

  const handleExportCsv = () => {
    const csv = serializeElectricityCsv(estimate.appliances);
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "functivo-electricity-cost.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const summary = [
      copy.title,
      `${copy.billingKwhLabel}: ${formatNum(estimate.billingKwh, 1)} kWh`,
      `${copy.billingCostLabel}: ${formatMoney(estimate.billingTotalWithExtras)}`,
      `${copy.yearlyCostLabel}: ${formatMoney(estimate.yearlyTotalWithExtras)}`,
      `${copy.co2YearlyLabel}: ${formatNum(estimate.yearlyCo2Kg, 1)} kg CO2`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    const payload = JSON.stringify({
      pm: pricingMode,
      r: flatRateRaw,
      fc: fixedChargeRaw,
      tx: taxRateRaw,
      bd: billingDaysRaw,
      co2: co2FactorRaw,
      rows: rows.slice(0, 12),
    });
    const url = new URL(window.location.href);
    url.searchParams.set("s", payload);
    return url.toString();
  };

  const handleReset = () => {
    setPricingMode("flat");
    setFlatRateRaw("0.18");
    setFixedChargeRaw("0");
    setTaxRateRaw("0");
    setBillingDaysRaw(String(DEFAULT_BILLING_DAYS));
    setGridPresetId("world");
    setCo2FactorRaw("0.47");
    setTiers(DEFAULT_TIERS);
    setRows(buildDefaultRows(copy.applianceNames, initialPreset));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const columns: DataTableColumn<ComputedApplianceRow>[] = [
    {
      key: "name",
      header: copy.colAppliance,
      sortValue: (r) => r.name,
      csvValue: (r) => r.name,
      render: (r) => <span className="font-semibold text-slate-900 dark:text-white">{r.name}</span>,
    },
    {
      key: "watts",
      header: copy.colPower,
      align: "end",
      sortValue: (r) => r.watts,
      csvValue: (r) => r.watts,
      render: (r) => <bdi dir="ltr">{formatNum(r.watts, 0)} W</bdi>,
    },
    {
      key: "billingKwh",
      header: copy.colMonthlyKwh,
      align: "end",
      sortValue: (r) => r.billingKwh,
      csvValue: (r) => roundDecimal(r.billingKwh, 2),
      render: (r) => <bdi dir="ltr">{formatNum(r.billingKwh, 1)} kWh</bdi>,
    },
    {
      key: "billingCost",
      header: copy.colMonthlyCost,
      align: "end",
      sortValue: (r) => r.billingCost,
      csvValue: (r) => roundDecimal(r.billingCost, 2),
      render: (r) => <bdi dir="ltr" className="font-semibold">{formatMoney(r.billingCost)}</bdi>,
    },
    {
      key: "yearlyCost",
      header: copy.colYearlyCost,
      align: "end",
      sortValue: (r) => r.yearlyCost,
      csvValue: (r) => roundDecimal(r.yearlyCost, 2),
      render: (r) => <bdi dir="ltr">{formatMoney(r.yearlyCost)}</bdi>,
    },
    {
      key: "share",
      header: copy.colShare,
      align: "end",
      sortValue: (r) => r.sharePct,
      csvValue: (r) => roundDecimal(r.sharePct, 1),
      render: (r) => <bdi dir="ltr">{formatNum(r.sharePct, 1)}%</bdi>,
    },
  ];

  const hasExtras =
    estimate.fixedMonthlyCharge > 0 || estimate.taxAmount > 0;

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={badge}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400"
          >
            {copy.exportCsvLabel}
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400"
          >
            {copiedSummary ? copy.copiedLabel : copy.copySummaryLabel}
          </button>
          <ShareButton
            label={copy.shareLinkLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.title}
            getShareUrl={getShareUrl}
          />
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
          >
            {copy.resetLabel}
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          {/* Tariff Mode & Utility Rates */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <SegmentedControl<"flat" | "tiered">
              ariaLabel={copy.pricingModeFlat}
              value={pricingMode}
              onChange={setPricingMode}
              options={[
                { value: "flat", label: copy.pricingModeFlat },
                { value: "tiered", label: copy.pricingModeTiered },
              ]}
            />

            {pricingMode === "flat" ? (
              <NumberField
                id="elec-flat-rate"
                label={copy.flatRateLabel}
                value={flatRateRaw}
                onChange={setFlatRateRaw}
                min={0}
                step="0.01"
                suffix={`${currency}/kWh`}
              />
            ) : (
              <div className="space-y-2">
                {tiers.map((t, idx) => {
                  const isLast = idx === tiers.length - 1;
                  return (
                    <div key={t.id} className="grid grid-cols-12 items-end gap-2">
                      <div className="col-span-5">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {copy.tierThresholdLabel}
                        </label>
                        {isLast ? (
                          <div className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-300">
                            {copy.tierUnlimitedLabel}
                          </div>
                        ) : (
                          <input
                            type="number"
                            dir="ltr"
                            min={1}
                            value={t.upToRaw}
                            onChange={(e) =>
                              setTiers((prev) =>
                                prev.map((x) =>
                                  x.id === t.id ? { ...x, upToRaw: e.target.value } : x
                                )
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                          />
                        )}
                      </div>
                      <div className="col-span-5">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {copy.tierPriceLabel}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          step="0.01"
                          value={t.priceRaw}
                          onChange={(e) =>
                            setTiers((prev) =>
                              prev.map((x) =>
                                x.id === t.id ? { ...x, priceRaw: e.target.value } : x
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                        />
                      </div>
                      <div className="col-span-2 flex justify-end">
                        {tiers.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setTiers((prev) => prev.filter((x) => x.id !== t.id))
                            }
                            aria-label={copy.removeLabel}
                            className="rounded-lg border border-slate-300 px-2 py-2 text-xs font-bold text-slate-500 hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {tiers.length < 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      setTiers((prev) => {
                        const beforeLast = prev.slice(0, -1);
                        const last = prev[prev.length - 1];
                        const nextCap = String((beforeLast.length + 1) * 250);
                        return [
                          ...beforeLast,
                          {
                            id: `tier-${Date.now()}`,
                            upToRaw: nextCap,
                            priceRaw: last?.priceRaw || "0.20",
                          },
                          last,
                        ];
                      })
                    }
                    className="rounded-lg border border-dashed border-amber-500/60 px-2.5 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
                  >
                    + {copy.addTierButton}
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <NumberField
                id="elec-fixed-charge"
                label={copy.fixedChargeLabel}
                value={fixedChargeRaw}
                onChange={setFixedChargeRaw}
                min={0}
                step="0.5"
                suffix={currency}
              />
              <NumberField
                id="elec-tax-vat"
                label={copy.taxVatLabel}
                value={taxRateRaw}
                onChange={setTaxRateRaw}
                min={0}
                max={100}
                step="0.5"
                suffix="%"
              />
              <NumberField
                id="elec-billing-days"
                label={copy.billingDaysLabel}
                value={billingDaysRaw}
                onChange={setBillingDaysRaw}
                min={1}
                max={366}
                step="0.01"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="elec-grid-preset"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {copy.gridCountryLabel}
                </label>
                <select
                  id="elec-grid-preset"
                  value={gridPresetId}
                  onChange={(e) => handleGridChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                >
                  {GRID_CO2_PRESETS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {copy.gridCountries[g.id] ?? g.id} ({g.kgPerKwh})
                    </option>
                  ))}
                </select>
              </div>
              <NumberField
                id="elec-co2-factor"
                label={copy.gridCo2Label}
                value={co2FactorRaw}
                onChange={setCo2FactorRaw}
                min={0}
                step="0.01"
              />
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {copy.topUpNote}
            </p>
          </div>

          {/* Quick 64-Appliance Preset Library */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.presetSearchPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  categoryFilter === "all"
                    ? "bg-amber-500 text-slate-950"
                    : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-300"
                }`}
              >
                {copy.allCategoriesLabel} ({APPLIANCE_PRESETS.length})
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    categoryFilter === cat
                      ? "bg-amber-500 text-slate-950"
                      : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-300"
                  }`}
                >
                  {copy.categories[cat]}
                </button>
              ))}
            </div>
            <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto pe-1 sm:grid-cols-2">
              {filteredPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addPresetRow(p.id)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-start text-[11px] transition-colors hover:border-amber-500 hover:bg-amber-500/5 dark:border-slate-700 dark:bg-[#0d1924] dark:hover:border-amber-400"
                >
                  <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                    {copy.applianceNames[p.id] ?? p.id}
                  </span>
                  <span className="shrink-0 font-bold text-amber-700 dark:text-amber-300">
                    <bdi dir="ltr">{p.watts}W +</bdi>
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {copy.approxApplianceNote}
            </p>
          </div>

          {/* Quick Wattage Converter Helper */}
          <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
            <summary className="cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
              {copy.unitHelperTitle}
            </summary>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-end gap-2">
                <div className="w-20">
                  <label className="mb-1 block text-[10px] text-slate-500">
                    {copy.helperAmpsLabel}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    value={helperAmps}
                    onChange={(e) => setHelperAmps(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924]"
                  />
                </div>
                <div className="w-20">
                  <label className="mb-1 block text-[10px] text-slate-500">
                    {copy.helperVoltsLabel}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    value={helperVolts}
                    onChange={(e) => setHelperVolts(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    applyConvertedWatts(
                      ampsVoltsToWatts(
                        safeParseNumber(helperAmps) || 0,
                        safeParseNumber(helperVolts) || 0
                      )
                    )
                  }
                  className="rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950"
                >
                  {copy.applyHelperLabel} (
                  {formatNum(
                    ampsVoltsToWatts(
                      safeParseNumber(helperAmps) || 0,
                      safeParseNumber(helperVolts) || 0
                    ),
                    0
                  )}
                  W)
                </button>
              </div>

              <div className="flex flex-wrap items-end gap-2">
                <div className="w-28">
                  <label className="mb-1 block text-[10px] text-slate-500">
                    {copy.helperHpLabel}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    value={helperHp}
                    onChange={(e) => setHelperHp(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    applyConvertedWatts(hpToWatts(safeParseNumber(helperHp) || 0))
                  }
                  className="rounded-lg border border-amber-500/60 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                >
                  {copy.applyHelperLabel} (
                  {formatNum(hpToWatts(safeParseNumber(helperHp) || 0), 0)}W)
                </button>
              </div>

              <div className="flex flex-wrap items-end gap-2">
                <div className="w-28">
                  <label className="mb-1 block text-[10px] text-slate-500">
                    {copy.helperBtuLabel}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    value={helperBtu}
                    onChange={(e) => setHelperBtu(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    applyConvertedWatts(
                      btuPerHourToWatts(safeParseNumber(helperBtu) || 0)
                    )
                  }
                  className="rounded-lg border border-amber-500/60 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                >
                  {copy.applyHelperLabel} (
                  {formatNum(
                    btuPerHourToWatts(safeParseNumber(helperBtu) || 0),
                    0
                  )}
                  W)
                </button>
              </div>
            </div>
          </details>
        </div>
      }
      resultsPanel={
        <div className="space-y-5">
          {/* Editable Appliance Rows */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {copy.tableCaption} ({rows.length})
              </span>
              <button
                type="button"
                onClick={addCustomRow}
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
              >
                + {copy.addApplianceButton}
              </button>
            </div>

            {rows.length === 0 ? (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {copy.errorNoAppliances}
              </p>
            ) : (
              <div className="space-y-2.5">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        aria-label={copy.applianceNameLabel}
                        value={row.name}
                        onChange={(e) =>
                          updateRow(row.id, { name: e.target.value })
                        }
                        className="min-w-[140px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          step="any"
                          aria-label={copy.powerLabel}
                          value={row.powerRaw}
                          onChange={(e) =>
                            updateRow(row.id, { powerRaw: e.target.value })
                          }
                          className="w-20 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                        />
                        <select
                          aria-label={copy.powerLabel}
                          value={row.powerUnit}
                          onChange={(e) =>
                            updateRow(row.id, {
                              powerUnit: e.target.value as "W" | "kW",
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-slate-50 px-1.5 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-[#08111a]"
                        >
                          <option value="W">W</option>
                          <option value="kW">kW</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        aria-label={`${copy.removeLabel} ${row.name}`}
                        className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold text-slate-500 hover:border-rose-500 hover:text-rose-600 dark:border-slate-700"
                      >
                        ×
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      <div>
                        <label className="block text-[10px] text-slate-500">
                          {copy.qtyLabel}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={1}
                          step={1}
                          value={row.qtyRaw}
                          onChange={(e) =>
                            updateRow(row.id, { qtyRaw: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">
                          {copy.hoursDayLabel}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          max={24}
                          step="0.25"
                          value={row.hoursRaw}
                          onChange={(e) =>
                            updateRow(row.id, { hoursRaw: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">
                          {copy.daysWeekLabel}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          max={7}
                          step={1}
                          value={row.daysRaw}
                          onChange={(e) =>
                            updateRow(row.id, { daysRaw: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">
                          {copy.dutyCycleLabel}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          max={100}
                          step={5}
                          value={row.dutyRaw}
                          onChange={(e) =>
                            updateRow(row.id, { dutyRaw: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">
                          {copy.standbyWattsLabel}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          step="0.5"
                          value={row.standbyWRaw}
                          onChange={(e) =>
                            updateRow(row.id, { standbyWRaw: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500">
                          {copy.standbyHoursLabel}
                        </label>
                        <input
                          type="number"
                          dir="ltr"
                          min={0}
                          max={24}
                          step="0.5"
                          value={row.standbyHoursRaw}
                          onChange={(e) =>
                            updateRow(row.id, {
                              standbyHoursRaw: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Primary KPI Cards */}
          {estimate.valid && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  highlight
                  label={copy.billingCostLabel}
                  value={formatMoney(estimate.billingTotalWithExtras)}
                  subtext={
                    hasExtras
                      ? `${copy.fixedAndTaxSummaryLabel}: ${formatMoney(
                          estimate.fixedMonthlyCharge + estimate.taxAmount
                        )}`
                      : `${formatNum(estimate.billingKwh, 1)} kWh`
                  }
                />
                <ResultCard
                  tone="emerald"
                  label={copy.yearlyCostLabel}
                  value={formatMoney(estimate.yearlyTotalWithExtras)}
                  subtext={`${formatNum(estimate.yearlyKwh, 1)} kWh`}
                />
                <ResultCard
                  label={copy.dailyCostLabel}
                  value={formatMoney(estimate.dailyEnergyCost)}
                  subtext={`${formatNum(estimate.dailyKwh, 2)} kWh`}
                />
                <ResultCard
                  tone="sky"
                  label={copy.weeklyCostLabel}
                  value={formatMoney(estimate.weeklyEnergyCost)}
                  subtext={`${formatNum(estimate.weeklyKwh, 2)} kWh`}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <ResultCard
                  label={copy.dailyKwhLabel}
                  value={`${formatNum(estimate.dailyKwh, 2)} kWh`}
                />
                <ResultCard
                  label={copy.billingKwhLabel}
                  value={`${formatNum(estimate.billingKwh, 1)} kWh`}
                />
                <ResultCard
                  label={copy.co2YearlyLabel}
                  value={`${formatNum(estimate.yearlyCo2Kg, 1)} kg CO2`}
                />
              </div>

              {/* Tier Breakdown (if tiered) */}
              {pricingMode === "tiered" && estimate.tierBreakdown.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="mb-2 font-bold text-slate-800 dark:text-slate-200">
                    {copy.pricingModeTiered}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {estimate.tierBreakdown.map((tb) => (
                      <div
                        key={tb.tierIndex}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-[#0d1924]"
                      >
                        <div className="text-[11px] text-slate-500">
                          <bdi dir="ltr">
                            {tb.fromKwh}–{tb.toKwh ?? "∞"} kWh @ {formatMoney(tb.rate, 3)}
                          </bdi>
                        </div>
                        <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                          <bdi dir="ltr">
                            {formatNum(tb.kwhInTier, 1)} kWh = {formatMoney(tb.cost)}
                          </bdi>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Standby Vampire Power */}
              {estimate.standbyYearlyKwh > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/50 bg-amber-500/10 p-3.5 text-xs dark:border-amber-500/30">
                  <div className="space-y-0.5">
                    <div className="font-bold text-amber-900 dark:text-amber-300">
                      {copy.standbyKillerTitle}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      {copy.standbyKillerBody}
                    </p>
                  </div>
                  <div className="text-end font-extrabold text-amber-950 dark:text-amber-200">
                    <bdi dir="ltr">
                      {formatNum(estimate.standbyYearlyKwh, 1)} kWh/yr ·{" "}
                      {formatMoney(estimate.standbyYearlyCost)}
                    </bdi>
                  </div>
                </div>
              )}

              {/* Donut Chart + Table */}
              {chartSegments.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {copy.chartTitle}
                  </h3>
                  <DonutChart
                    segments={chartSegments}
                    centerLabel={copy.billingCostLabel}
                    centerValue={formatMoney(estimate.billingEnergyCost)}
                    ariaLabel={copy.chartTitle}
                  />
                </div>
              )}

              <DataTable
                caption={copy.tableCaption}
                columns={columns}
                rows={estimate.appliances}
                rowKey={(r) => r.id}
                exportLabel={copy.exportCsvLabel}
                exportFilename="functivo-appliances-kwh.csv"
              />
            </>
          )}
        </div>
      }
      footerSlot={
        <div className="grid gap-5 lg:grid-cols-12">
          {/* What-If Upgrade Simulator */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75 lg:col-span-7">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {copy.whatIfTitle}
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <NumberField
                id="whatif-old-w"
                label={copy.whatIfOldWattsLabel}
                value={whatIfOldW}
                onChange={setWhatIfOldW}
                min={0}
                suffix="W"
              />
              <NumberField
                id="whatif-new-w"
                label={copy.whatIfNewWattsLabel}
                value={whatIfNewW}
                onChange={setWhatIfNewW}
                min={0}
                suffix="W"
              />
              <NumberField
                id="whatif-price"
                label={copy.whatIfPurchasePriceLabel}
                value={whatIfPrice}
                onChange={setWhatIfPrice}
                min={0}
                suffix={currency}
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <ResultCard
                label={copy.whatIfSavedKwhLabel}
                value={`${formatNum(whatIf.yearlyKwhSaved, 1)} kWh`}
              />
              <ResultCard
                tone="emerald"
                label={copy.whatIfSavedMoneyLabel}
                value={formatMoney(whatIf.yearlyMoneySaved)}
              />
              <ResultCard
                tone="sky"
                label={copy.whatIfPaybackLabel}
                value={
                  whatIf.paybackYears !== null
                    ? `${formatNum(whatIf.paybackYears, 1)} yr (${formatNum(
                        whatIf.paybackMonths ?? 0,
                        0
                      )} mo)`
                    : copy.whatIfNoPaybackLabel
                }
              />
            </div>
          </div>

          {/* Solar Offset CTA */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 lg:col-span-5">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                {copy.solarOffsetTitle}
              </h3>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {copy.solarOffsetBody}
              </p>
            </div>
            <Link
              href={`/${locale}/calculators/solar-pv-sizing?monthlyKwh=${Math.max(
                1,
                Math.round(estimate.billingKwh || 300)
              )}&tariff=${Math.max(0.01, roundDecimal(estimate.effectiveBlendedRate, 3))}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
            >
              <span>{copy.solarOffsetCta}</span>
              <span aria-hidden="true" className={meta.dir === "rtl" ? "rotate-180" : ""}>
                →
              </span>
            </Link>
          </div>
        </div>
      }
    />
  );
}
