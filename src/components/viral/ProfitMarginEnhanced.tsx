"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { SimpleChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase10Bundle } from "@/i18n/viral/phase10";
import {
  DEFAULT_EXAMPLE_ORDER,
  PLATFORM_FEE_PRESETS,
  SUPPORTED_PROFIT_CURRENCIES,
  type PlatformPresetId,
  type ProfitToolTab,
} from "@/lib/viral/profitMarginConfig";
import {
  buildPriceVsMarginTable,
  calculateBreakEven,
  calculateOrderProfit,
  marginToMarkupPct,
  markupToMarginPct,
  MAX_COMPARISON_PRODUCTS,
  solveTargetPrice,
  type PriceMarginPoint,
  type ProductComparisonItem,
  type PsychologicalRounding,
  type SensitivityRow,
} from "@/lib/viral/profitMarginMath";

const STORAGE_KEY = "fx-viral-profit-v1";

interface ProfitMarginEnhancedProps {
  locale: LocaleCode;
  defaultTab?: ProfitToolTab;
  initialPlatform?: PlatformPresetId;
}

function parseNum(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatMoney(value: number, currency: string, locale: LocaleCode): string {
  const safe = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(2)}`;
  }
}

function formatPct(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}%`;
}

function formatNum(value: number | null, digits = 0): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toFixed(digits);
}

interface SavedState {
  currency: string;
  platform: PlatformPresetId;
  sellingPrice: string;
  shippingCharged: string;
  cogs: string;
  shippingCost: string;
  packagingCost: string;
  marketplacePct: string;
  marketplaceFixed: string;
  paymentPct: string;
  paymentFixed: string;
  adCostCac: string;
  returnRatePct: string;
  returnHandlingCost: string;
  vatRatePct: string;
  priceIncludesVat: boolean;
  otherCosts: string;
  compareList: ProductComparisonItem[];
}

export function ProfitMarginEnhanced({
  locale,
  defaultTab = "order",
  initialPlatform,
}: ProfitMarginEnhancedProps) {
  const dir = LOCALES[locale].dir;
  const copy = getViralPhase10Bundle(locale).profit;

  const initialPreset = useMemo(() => {
    if (!initialPlatform) return null;
    return PLATFORM_FEE_PRESETS.find((p) => p.id === initialPlatform) ?? null;
  }, [initialPlatform]);

  const [tab, setTab] = useState<ProfitToolTab>(defaultTab);
  const [currency, setCurrency] = useState<string>("USD");
  const [platform, setPlatform] = useState<PlatformPresetId>(
    initialPlatform ?? "amazonFba"
  );

  // Order profit fields
  const [sellingPrice, setSellingPrice] = useState<string>(
    String(DEFAULT_EXAMPLE_ORDER.sellingPrice)
  );
  const [shippingCharged, setShippingCharged] = useState<string>(
    String(DEFAULT_EXAMPLE_ORDER.shippingCharged)
  );
  const [cogs, setCogs] = useState<string>(String(DEFAULT_EXAMPLE_ORDER.cogs));
  const [shippingCost, setShippingCost] = useState<string>(
    String(initialPreset?.defaultShippingCost ?? DEFAULT_EXAMPLE_ORDER.shippingCost)
  );
  const [packagingCost, setPackagingCost] = useState<string>(
    String(initialPreset?.defaultPackagingCost ?? DEFAULT_EXAMPLE_ORDER.packagingCost)
  );
  const [marketplacePct, setMarketplacePct] = useState<string>(
    String(initialPreset?.marketplacePct ?? DEFAULT_EXAMPLE_ORDER.marketplacePct)
  );
  const [marketplaceFixed, setMarketplaceFixed] = useState<string>(
    String(initialPreset?.marketplaceFixed ?? DEFAULT_EXAMPLE_ORDER.marketplaceFixed)
  );
  const [paymentPct, setPaymentPct] = useState<string>(
    String(initialPreset?.paymentPct ?? DEFAULT_EXAMPLE_ORDER.paymentPct)
  );
  const [paymentFixed, setPaymentFixed] = useState<string>(
    String(initialPreset?.paymentFixed ?? DEFAULT_EXAMPLE_ORDER.paymentFixed)
  );
  const [adCostCac, setAdCostCac] = useState<string>(
    String(DEFAULT_EXAMPLE_ORDER.adCostCac)
  );
  const [returnRatePct, setReturnRatePct] = useState<string>(
    String(DEFAULT_EXAMPLE_ORDER.returnRatePct)
  );
  const [returnHandlingCost, setReturnHandlingCost] = useState<string>(
    String(DEFAULT_EXAMPLE_ORDER.returnHandlingCost)
  );
  const [vatRatePct, setVatRatePct] = useState<string>(
    String(DEFAULT_EXAMPLE_ORDER.vatRatePct)
  );
  const [priceIncludesVat, setPriceIncludesVat] = useState<boolean>(
    DEFAULT_EXAMPLE_ORDER.priceIncludesVat
  );
  const [otherCosts, setOtherCosts] = useState<string>(
    String(DEFAULT_EXAMPLE_ORDER.otherCosts)
  );

  // Pricing tab fields
  const [pricingMode, setPricingMode] = useState<"margin" | "markup">("margin");
  const [pricingUnitCost, setPricingUnitCost] = useState<string>("20");
  const [pricingTargetPct, setPricingTargetPct] = useState<string>("35");
  const [pricingRounding, setPricingRounding] = useState<PsychologicalRounding>("99");

  // Break-even tab fields
  const [fixedCosts, setFixedCosts] = useState<string>("10000");
  const [unitPrice, setUnitPrice] = useState<string>("50");
  const [variableCost, setVariableCost] = useState<string>("25");
  const [projectedUnits, setProjectedUnits] = useState<string>("600");
  const [targetProfit, setTargetProfit] = useState<string>("2000");

  // Converter tab fields
  const [convMargin, setConvMargin] = useState<string>("33.33");
  const [convMarkup, setConvMarkup] = useState<string>("50");

  // Product comparison
  const [productName, setProductName] = useState<string>("");
  const [compareList, setCompareList] = useState<ProductComparisonItem[]>([]);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedState>;
        if (parsed.currency && (SUPPORTED_PROFIT_CURRENCIES as readonly string[]).includes(parsed.currency)) {
          setCurrency(parsed.currency);
        }
        if (!initialPlatform && parsed.platform) {
          setPlatform(parsed.platform);
        }
        if (typeof parsed.sellingPrice === "string") setSellingPrice(parsed.sellingPrice);
        if (typeof parsed.shippingCharged === "string") setShippingCharged(parsed.shippingCharged);
        if (typeof parsed.cogs === "string") setCogs(parsed.cogs);
        if (!initialPlatform) {
          if (typeof parsed.shippingCost === "string") setShippingCost(parsed.shippingCost);
          if (typeof parsed.packagingCost === "string") setPackagingCost(parsed.packagingCost);
          if (typeof parsed.marketplacePct === "string") setMarketplacePct(parsed.marketplacePct);
          if (typeof parsed.marketplaceFixed === "string") setMarketplaceFixed(parsed.marketplaceFixed);
          if (typeof parsed.paymentPct === "string") setPaymentPct(parsed.paymentPct);
          if (typeof parsed.paymentFixed === "string") setPaymentFixed(parsed.paymentFixed);
        }
        if (typeof parsed.adCostCac === "string") setAdCostCac(parsed.adCostCac);
        if (typeof parsed.returnRatePct === "string") setReturnRatePct(parsed.returnRatePct);
        if (typeof parsed.returnHandlingCost === "string") setReturnHandlingCost(parsed.returnHandlingCost);
        if (typeof parsed.vatRatePct === "string") setVatRatePct(parsed.vatRatePct);
        if (typeof parsed.priceIncludesVat === "boolean") setPriceIncludesVat(parsed.priceIncludesVat);
        if (typeof parsed.otherCosts === "string") setOtherCosts(parsed.otherCosts);
        if (Array.isArray(parsed.compareList)) {
          setCompareList(parsed.compareList.slice(0, MAX_COMPARISON_PRODUCTS));
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [initialPlatform]);

  useEffect(() => {
    if (!hydrated) return;
    const payload: SavedState = {
      currency,
      platform,
      sellingPrice,
      shippingCharged,
      cogs,
      shippingCost,
      packagingCost,
      marketplacePct,
      marketplaceFixed,
      paymentPct,
      paymentFixed,
      adCostCac,
      returnRatePct,
      returnHandlingCost,
      vatRatePct,
      priceIncludesVat,
      otherCosts,
      compareList,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [
    hydrated,
    currency,
    platform,
    sellingPrice,
    shippingCharged,
    cogs,
    shippingCost,
    packagingCost,
    marketplacePct,
    marketplaceFixed,
    paymentPct,
    paymentFixed,
    adCostCac,
    returnRatePct,
    returnHandlingCost,
    vatRatePct,
    priceIncludesVat,
    otherCosts,
    compareList,
  ]);

  const applyPlatformPreset = (id: PlatformPresetId) => {
    setPlatform(id);
    const p = PLATFORM_FEE_PRESETS.find((item) => item.id === id);
    if (!p) return;
    setMarketplacePct(String(p.marketplacePct));
    setMarketplaceFixed(String(p.marketplaceFixed));
    setPaymentPct(String(p.paymentPct));
    setPaymentFixed(String(p.paymentFixed));
    setShippingCost(String(p.defaultShippingCost));
    setPackagingCost(String(p.defaultPackagingCost));
  };

  const handleLoadExample = () => {
    setPlatform("amazonFba");
    setSellingPrice(String(DEFAULT_EXAMPLE_ORDER.sellingPrice));
    setShippingCharged(String(DEFAULT_EXAMPLE_ORDER.shippingCharged));
    setCogs(String(DEFAULT_EXAMPLE_ORDER.cogs));
    setShippingCost(String(DEFAULT_EXAMPLE_ORDER.shippingCost));
    setPackagingCost(String(DEFAULT_EXAMPLE_ORDER.packagingCost));
    setMarketplacePct(String(DEFAULT_EXAMPLE_ORDER.marketplacePct));
    setMarketplaceFixed(String(DEFAULT_EXAMPLE_ORDER.marketplaceFixed));
    setPaymentPct(String(DEFAULT_EXAMPLE_ORDER.paymentPct));
    setPaymentFixed(String(DEFAULT_EXAMPLE_ORDER.paymentFixed));
    setAdCostCac(String(DEFAULT_EXAMPLE_ORDER.adCostCac));
    setReturnRatePct(String(DEFAULT_EXAMPLE_ORDER.returnRatePct));
    setReturnHandlingCost(String(DEFAULT_EXAMPLE_ORDER.returnHandlingCost));
    setVatRatePct(String(DEFAULT_EXAMPLE_ORDER.vatRatePct));
    setPriceIncludesVat(DEFAULT_EXAMPLE_ORDER.priceIncludesVat);
    setOtherCosts(String(DEFAULT_EXAMPLE_ORDER.otherCosts));
  };

  const handleReset = () => {
    setPlatform("custom");
    setSellingPrice("0");
    setShippingCharged("0");
    setCogs("0");
    setShippingCost("0");
    setPackagingCost("0");
    setMarketplacePct("0");
    setMarketplaceFixed("0");
    setPaymentPct("2.9");
    setPaymentFixed("0.3");
    setAdCostCac("0");
    setReturnRatePct("0");
    setReturnHandlingCost("0");
    setVatRatePct("0");
    setPriceIncludesVat(false);
    setOtherCosts("0");
    setPricingUnitCost("20");
    setPricingTargetPct("35");
    setFixedCosts("10000");
    setUnitPrice("50");
    setVariableCost("25");
    setProjectedUnits("600");
    setTargetProfit("2000");
    setConvMargin("33.33");
    setConvMarkup("50");
  };

  const orderResult = useMemo(
    () =>
      calculateOrderProfit({
        sellingPrice: parseNum(sellingPrice),
        shippingCharged: parseNum(shippingCharged),
        cogs: parseNum(cogs),
        shippingCost: parseNum(shippingCost),
        packagingCost: parseNum(packagingCost),
        marketplacePct: parseNum(marketplacePct),
        marketplaceFixed: parseNum(marketplaceFixed),
        paymentPct: parseNum(paymentPct),
        paymentFixed: parseNum(paymentFixed),
        adCostCac: parseNum(adCostCac),
        returnRatePct: parseNum(returnRatePct),
        returnHandlingCost: parseNum(returnHandlingCost),
        vatRatePct: parseNum(vatRatePct),
        priceIncludesVat,
        otherCosts: parseNum(otherCosts),
      }),
    [
      sellingPrice,
      shippingCharged,
      cogs,
      shippingCost,
      packagingCost,
      marketplacePct,
      marketplaceFixed,
      paymentPct,
      paymentFixed,
      adCostCac,
      returnRatePct,
      returnHandlingCost,
      vatRatePct,
      priceIncludesVat,
      otherCosts,
    ]
  );

  const targetResult = useMemo(
    () =>
      solveTargetPrice({
        mode: pricingMode,
        unitCost: parseNum(pricingUnitCost),
        targetPct: parseNum(pricingTargetPct),
        marketplacePct: parseNum(marketplacePct),
        marketplaceFixed: parseNum(marketplaceFixed),
        paymentPct: parseNum(paymentPct),
        paymentFixed: parseNum(paymentFixed),
        vatRatePct: parseNum(vatRatePct),
        priceIncludesVat,
        rounding: pricingRounding,
      }),
    [
      pricingMode,
      pricingUnitCost,
      pricingTargetPct,
      marketplacePct,
      marketplaceFixed,
      paymentPct,
      paymentFixed,
      vatRatePct,
      priceIncludesVat,
      pricingRounding,
    ]
  );

  const priceTable = useMemo(() => {
    const center =
      targetResult.ok === true
        ? targetResult.roundedShelfPrice
        : Math.max(10, parseNum(pricingUnitCost) * 2);
    return buildPriceVsMarginTable({
      unitCost: parseNum(pricingUnitCost),
      marketplacePct: parseNum(marketplacePct),
      marketplaceFixed: parseNum(marketplaceFixed),
      paymentPct: parseNum(paymentPct),
      paymentFixed: parseNum(paymentFixed),
      vatRatePct: parseNum(vatRatePct),
      priceIncludesVat,
      centerPrice: center,
    });
  }, [
    targetResult,
    pricingUnitCost,
    marketplacePct,
    marketplaceFixed,
    paymentPct,
    paymentFixed,
    vatRatePct,
    priceIncludesVat,
  ]);

  const breakEvenResult = useMemo(
    () =>
      calculateBreakEven({
        fixedCosts: parseNum(fixedCosts),
        unitPrice: parseNum(unitPrice),
        variableCostPerUnit: parseNum(variableCost),
        projectedUnits: parseNum(projectedUnits),
        targetProfit: parseNum(targetProfit),
      }),
    [fixedCosts, unitPrice, variableCost, projectedUnits, targetProfit]
  );

  const handleConvMarginChange = (v: string) => {
    setConvMargin(v);
    const m = marginToMarkupPct(parseNum(v));
    setConvMarkup(m === null ? "" : String(Number(m.toFixed(2))));
  };

  const handleConvMarkupChange = (v: string) => {
    setConvMarkup(v);
    const m = markupToMarginPct(parseNum(v));
    setConvMargin(m === null ? "" : String(Number(m.toFixed(2))));
  };

  const handleAddToCompare = () => {
    if (orderResult.ok === false) return;
    if (compareList.length >= MAX_COMPARISON_PRODUCTS) return;
    const label = productName.trim() || `#${compareList.length + 1}`;
    const item: ProductComparisonItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: label,
      sellingPrice: parseNum(sellingPrice),
      totalUnitCost: orderResult.totalVariableCost,
      netProfit: orderResult.netProfit,
      marginPct: orderResult.profitMarginPct,
      markupPct: orderResult.markupPct,
      breakEvenRoas: orderResult.breakEvenRoas,
    };
    setCompareList((prev) => [...prev, item].slice(0, MAX_COMPARISON_PRODUCTS));
    setProductName("");
  };

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    url.searchParams.set("currency", currency);
    url.searchParams.set("platform", platform);
    return url.toString();
  };

  const priceColumns: readonly DataTableColumn<PriceMarginPoint>[] = [
    {
      key: "price",
      header: copy.colPrice,
      align: "end",
      sortValue: (r) => r.price,
      csvValue: (r) => r.price.toFixed(2),
      render: (r) => <bdi dir="ltr" className="font-semibold tabular-nums">{formatMoney(r.price, currency, locale)}</bdi>,
    },
    {
      key: "netRev",
      header: copy.colNetRev,
      align: "end",
      sortValue: (r) => r.netRevenue,
      csvValue: (r) => r.netRevenue.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{formatMoney(r.netRevenue, currency, locale)}</bdi>,
    },
    {
      key: "fees",
      header: copy.colFees,
      align: "end",
      sortValue: (r) => r.fees,
      csvValue: (r) => r.fees.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{formatMoney(r.fees, currency, locale)}</bdi>,
    },
    {
      key: "profit",
      header: copy.colProfit,
      align: "end",
      sortValue: (r) => r.profit,
      csvValue: (r) => r.profit.toFixed(2),
      render: (r) => (
        <bdi
          dir="ltr"
          className={`font-semibold tabular-nums ${
            r.profit >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
          }`}
        >
          {formatMoney(r.profit, currency, locale)}
        </bdi>
      ),
    },
    {
      key: "margin",
      header: copy.colMargin,
      align: "end",
      sortValue: (r) => r.marginPct,
      csvValue: (r) => r.marginPct.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.marginPct.toFixed(2)}%</bdi>,
    },
    {
      key: "markup",
      header: copy.colMarkup,
      align: "end",
      sortValue: (r) => r.markupPct,
      csvValue: (r) => r.markupPct.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.markupPct.toFixed(2)}%</bdi>,
    },
  ];

  const sensitivityColumns: readonly DataTableColumn<SensitivityRow>[] = [
    {
      key: "scenario",
      header: copy.colScenario,
      csvValue: (r) => `P ${r.priceDeltaPct >= 0 ? "+" : ""}${r.priceDeltaPct}% / C ${r.costDeltaPct >= 0 ? "+" : ""}${r.costDeltaPct}%`,
      render: (r) => (
        <bdi dir="ltr" className="font-mono text-[11px] font-semibold">
          {`P ${r.priceDeltaPct >= 0 ? "+" : ""}${r.priceDeltaPct}% / C ${r.costDeltaPct >= 0 ? "+" : ""}${r.costDeltaPct}%`}
        </bdi>
      ),
    },
    {
      key: "price",
      header: copy.colPrice,
      align: "end",
      sortValue: (r) => r.price,
      csvValue: (r) => r.price.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{formatMoney(r.price, currency, locale)}</bdi>,
    },
    {
      key: "contrib",
      header: copy.colContribution,
      align: "end",
      sortValue: (r) => r.contribution,
      csvValue: (r) => r.contribution.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{formatMoney(r.contribution, currency, locale)}</bdi>,
    },
    {
      key: "beUnits",
      header: copy.colBeUnits,
      align: "end",
      sortValue: (r) => r.breakEvenUnits ?? Number.MAX_SAFE_INTEGER,
      csvValue: (r) => (r.breakEvenUnits === null ? "N/A" : r.breakEvenUnits),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.breakEvenUnits ?? "—"}</bdi>,
    },
    {
      key: "profit",
      header: copy.colProfit,
      align: "end",
      sortValue: (r) => r.projectedProfit,
      csvValue: (r) => r.projectedProfit.toFixed(2),
      render: (r) => (
        <bdi
          dir="ltr"
          className={`font-semibold tabular-nums ${
            r.projectedProfit >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
          }`}
        >
          {formatMoney(r.projectedProfit, currency, locale)}
        </bdi>
      ),
    },
  ];

  const orderErrorMsg =
    orderResult.ok === false
      ? orderResult.error === "negativeValue"
        ? copy.errNegative
        : orderResult.error === "invalidReturnRate"
          ? copy.errReturnRate
          : orderResult.error === "invalidFeePct"
            ? copy.errFeePct
            : copy.errVat
      : null;

  const targetErrorMsg =
    targetResult.ok === false
      ? targetResult.error === "negativeValue"
        ? copy.errNegative
        : targetResult.error === "marginTooHigh"
          ? copy.errMargin100
          : copy.errFeesExceed
      : null;

  const breakEvenErrorMsg =
    breakEvenResult.ok === false
      ? breakEvenResult.error === "negativeValue"
        ? copy.errNegative
        : copy.errZeroPrice
      : null;

  // Break-even SVG coordinates
  const beChartData = useMemo(() => {
    if (breakEvenResult.ok === false) return null;
    const beU = breakEvenResult.breakEvenUnitsExact ?? 0;
    const projU = parseNum(projectedUnits);
    const maxUnits = Math.max(10, Math.ceil(Math.max(beU * 1.6, projU * 1.25, 100)));
    const fc = parseNum(fixedCosts);
    const up = parseNum(unitPrice);
    const vc = parseNum(variableCost);
    const maxY = Math.max(10, maxUnits * up, fc + maxUnits * vc);
    const padL = 56;
    const padR = 16;
    const padT = 18;
    const padB = 34;
    const w = 520;
    const h = 230;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const sx = (u: number) => padL + (u / maxUnits) * plotW;
    const sy = (y: number) => padT + plotH - (y / maxY) * plotH;
    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      maxUnits,
      maxY,
      revX1: sx(0),
      revY1: sy(0),
      revX2: sx(maxUnits),
      revY2: sy(maxUnits * up),
      costX1: sx(0),
      costY1: sy(fc),
      costX2: sx(maxUnits),
      costY2: sy(fc + maxUnits * vc),
      beX: breakEvenResult.breakEvenUnitsExact !== null && beU <= maxUnits ? sx(beU) : null,
      beY: breakEvenResult.breakEvenRevenue !== null && beU <= maxUnits ? sy(breakEvenResult.breakEvenRevenue) : null,
      fcY: sy(fc),
    };
  }, [breakEvenResult, fixedCosts, unitPrice, variableCost, projectedUnits]);

  return (
    <CalculatorShell
      dir={dir}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleLoadExample}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copy.loadExampleBtn}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-rose-400 dark:hover:text-rose-300"
          >
            {copy.resetBtn}
          </button>
          <ShareButton
            label={copy.shareBtn}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.title}
            getShareUrl={getShareUrl}
          />
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          <SegmentedControl<ProfitToolTab>
            ariaLabel={copy.title}
            value={tab}
            onChange={setTab}
            options={[
              { value: "order", label: copy.tabOrder },
              { value: "pricing", label: copy.tabPricing },
              { value: "breakeven", label: copy.tabBreakeven },
              { value: "converter", label: copy.tabConverter },
            ]}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="pm-currency" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.currencyLabel}
              </label>
              <select
                id="pm-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                dir="ltr"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                {SUPPORTED_PROFIT_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pm-platform" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.platformPresetLabel}
              </label>
              <select
                id="pm-platform"
                value={platform}
                onChange={(e) => applyPlatformPreset(e.target.value as PlatformPresetId)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                {PLATFORM_FEE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {copy.platforms[p.id]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {tab === "order" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <NumberField id="pm-sell" label={copy.sellingPriceLabel} value={sellingPrice} onChange={setSellingPrice} min={0} />
                <NumberField id="pm-ship-in" label={copy.shippingChargedLabel} value={shippingCharged} onChange={setShippingCharged} min={0} />
                <NumberField id="pm-cogs" label={copy.cogsLabel} value={cogs} onChange={setCogs} min={0} />
                <NumberField id="pm-ship-out" label={copy.shippingCostLabel} value={shippingCost} onChange={setShippingCost} min={0} />
                <NumberField id="pm-pack" label={copy.packagingLabel} value={packagingCost} onChange={setPackagingCost} min={0} />
                <NumberField id="pm-other" label={copy.otherCostsLabel} value={otherCosts} onChange={setOtherCosts} min={0} />
                <NumberField id="pm-mkt-pct" label={copy.marketplacePctLabel} value={marketplacePct} onChange={setMarketplacePct} min={0} max={99} suffix="%" />
                <NumberField id="pm-mkt-fix" label={copy.marketplaceFixedLabel} value={marketplaceFixed} onChange={setMarketplaceFixed} min={0} />
                <NumberField id="pm-pay-pct" label={copy.paymentPctLabel} value={paymentPct} onChange={setPaymentPct} min={0} max={99} suffix="%" />
                <NumberField id="pm-pay-fix" label={copy.paymentFixedLabel} value={paymentFixed} onChange={setPaymentFixed} min={0} />
                <NumberField id="pm-cac" label={copy.adCostLabel} value={adCostCac} onChange={setAdCostCac} min={0} />
                <NumberField id="pm-vat" label={copy.vatRateLabel} value={vatRatePct} onChange={setVatRatePct} min={0} max={100} suffix="%" />
                <NumberField id="pm-ret-rate" label={copy.returnRateLabel} value={returnRatePct} onChange={setReturnRatePct} min={0} max={100} suffix="%" />
                <NumberField id="pm-ret-cost" label={copy.returnCostLabel} value={returnHandlingCost} onChange={setReturnHandlingCost} min={0} />
              </div>

              <SegmentedControl<"excl" | "incl">
                ariaLabel={copy.vatRateLabel}
                compact
                value={priceIncludesVat ? "incl" : "excl"}
                onChange={(v) => setPriceIncludesVat(v === "incl")}
                options={[
                  { value: "excl", label: copy.vatExclLabel },
                  { value: "incl", label: copy.vatInclLabel },
                ]}
              />
              {orderErrorMsg && (
                <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {orderErrorMsg}
                </p>
              )}
            </div>
          )}

          {tab === "pricing" && (
            <div className="space-y-3">
              <SegmentedControl<"margin" | "markup">
                ariaLabel={copy.tabPricing}
                compact
                value={pricingMode}
                onChange={setPricingMode}
                options={[
                  { value: "margin", label: copy.pricingModeMargin },
                  { value: "markup", label: copy.pricingModeMarkup },
                ]}
              />
              <div className="grid grid-cols-2 gap-3">
                <NumberField id="pm-p-cost" label={copy.pricingUnitCostLabel} value={pricingUnitCost} onChange={setPricingUnitCost} min={0} />
                <NumberField id="pm-p-target" label={copy.pricingTargetPctLabel} value={pricingTargetPct} onChange={setPricingTargetPct} min={0} suffix="%" />
                <NumberField id="pm-p-mkt" label={copy.marketplacePctLabel} value={marketplacePct} onChange={setMarketplacePct} min={0} max={99} suffix="%" />
                <NumberField id="pm-p-pay" label={copy.paymentPctLabel} value={paymentPct} onChange={setPaymentPct} min={0} max={99} suffix="%" />
                <NumberField id="pm-p-vat" label={copy.vatRateLabel} value={vatRatePct} onChange={setVatRatePct} min={0} max={100} suffix="%" />
              </div>
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.pricingRoundingLabel}
                </span>
                <SegmentedControl<PsychologicalRounding>
                  ariaLabel={copy.pricingRoundingLabel}
                  compact
                  value={pricingRounding}
                  onChange={setPricingRounding}
                  options={[
                    { value: "none", label: copy.roundNone },
                    { value: "99", label: copy.round99 },
                    { value: "95", label: copy.round95 },
                    { value: "00", label: copy.round00 },
                  ]}
                />
              </div>
              <SegmentedControl<"excl" | "incl">
                ariaLabel={copy.vatRateLabel}
                compact
                value={priceIncludesVat ? "incl" : "excl"}
                onChange={(v) => setPriceIncludesVat(v === "incl")}
                options={[
                  { value: "excl", label: copy.vatExclLabel },
                  { value: "incl", label: copy.vatInclLabel },
                ]}
              />
              {targetErrorMsg && (
                <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {targetErrorMsg}
                </p>
              )}
            </div>
          )}

          {tab === "breakeven" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <NumberField id="pm-be-fixed" label={copy.fixedCostsLabel} value={fixedCosts} onChange={setFixedCosts} min={0} />
                <NumberField id="pm-be-price" label={copy.unitPriceLabel} value={unitPrice} onChange={setUnitPrice} min={0} />
                <NumberField id="pm-be-var" label={copy.variableCostLabel} value={variableCost} onChange={setVariableCost} min={0} />
                <NumberField id="pm-be-proj" label={copy.projectedUnitsLabel} value={projectedUnits} onChange={setProjectedUnits} min={0} />
              </div>
              <NumberField id="pm-be-target" label={copy.targetProfitLabel} value={targetProfit} onChange={setTargetProfit} min={0} />
              {breakEvenErrorMsg && (
                <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {breakEvenErrorMsg}
                </p>
              )}
            </div>
          )}

          {tab === "converter" && (
            <div className="space-y-3">
              <NumberField
                id="pm-conv-margin"
                label={copy.convMarginLabel}
                value={convMargin}
                onChange={handleConvMarginChange}
                suffix="%"
              />
              <NumberField
                id="pm-conv-markup"
                label={copy.convMarkupLabel}
                value={convMarkup}
                onChange={handleConvMarkupChange}
                suffix="%"
              />
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300">
                <bdi dir="ltr" className="font-mono text-[11px]">{copy.convFormulaNote}</bdi>
              </p>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {copy.feesDisclaimer}
          </p>
        </div>
      }
      resultsPanel={
        <div className="space-y-4">
          {tab === "order" && orderResult.ok === true && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  highlight
                  tone={orderResult.netProfit >= 0 ? "emerald" : "rose"}
                  label={copy.netProfitLabel}
                  value={formatMoney(orderResult.netProfit, currency, locale)}
                  subtext={`${copy.profitMarginLabel}: ${formatPct(orderResult.profitMarginPct)}`}
                />
                <ResultCard
                  highlight
                  tone="amber"
                  label={copy.profitMarginLabel}
                  value={formatPct(orderResult.profitMarginPct)}
                  subtext={`${copy.markupLabel}: ${formatPct(orderResult.markupPct)}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <ResultCard label={copy.markupLabel} value={formatPct(orderResult.markupPct)} />
                <ResultCard label={copy.roiLabel} value={formatPct(orderResult.roiPct)} subtext={copy.roiNote} />
                <ResultCard
                  label={copy.breakEvenRoasLabel}
                  value={orderResult.breakEvenRoas !== null ? `${orderResult.breakEvenRoas.toFixed(2)}x` : "—"}
                  tone="sky"
                />
                <ResultCard label={copy.revenueExclVatLabel} value={formatMoney(orderResult.revenueExclVat, currency, locale)} />
                <ResultCard label={copy.vatAmountLabel} value={formatMoney(orderResult.vatAmount, currency, locale)} />
                <ResultCard label={copy.totalFeesLabel} value={formatMoney(orderResult.totalFees, currency, locale)} />
                <ResultCard label={copy.expectedReturnLabel} value={formatMoney(orderResult.expectedReturnCost, currency, locale)} />
                <ResultCard label={copy.totalCostLabel} value={formatMoney(orderResult.totalVariableCost, currency, locale)} />
                <ResultCard
                  label={copy.breakEvenPriceLabel}
                  value={orderResult.breakEvenPriceShelf !== null ? formatMoney(orderResult.breakEvenPriceShelf, currency, locale) : "—"}
                />
                <ResultCard
                  label={copy.contributionBeforeAdsLabel}
                  value={formatMoney(orderResult.contributionBeforeAds, currency, locale)}
                />
              </div>

              <SimpleChart
                ariaLabel={copy.totalCostLabel}
                segments={[
                  {
                    label: copy.cogsLabel,
                    value: parseNum(cogs) + parseNum(shippingCost) + parseNum(packagingCost) + parseNum(otherCosts),
                    displayValue: formatMoney(
                      parseNum(cogs) + parseNum(shippingCost) + parseNum(packagingCost) + parseNum(otherCosts),
                      currency,
                      locale
                    ),
                    color: "#0ea5e9",
                  },
                  {
                    label: copy.totalFeesLabel,
                    value: orderResult.totalFees,
                    displayValue: formatMoney(orderResult.totalFees, currency, locale),
                    color: "#f59e0b",
                  },
                  {
                    label: copy.expectedReturnLabel,
                    value: orderResult.expectedReturnCost,
                    displayValue: formatMoney(orderResult.expectedReturnCost, currency, locale),
                    color: "#a855f7",
                  },
                  {
                    label: copy.adCostLabel,
                    value: parseNum(adCostCac),
                    displayValue: formatMoney(parseNum(adCostCac), currency, locale),
                    color: "#f97316",
                  },
                  {
                    label: copy.netProfitLabel,
                    value: Math.max(0, orderResult.netProfit),
                    displayValue: formatMoney(orderResult.netProfit, currency, locale),
                    color: "#10b981",
                  },
                ]}
              />

              {/* Compare up to 5 products */}
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {copy.compareTitle} ({compareList.length}/{MAX_COMPARISON_PRODUCTS})
                  </h3>
                  {compareList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCompareList([])}
                      className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                    >
                      {copy.clearCompareBtn}
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder={copy.productNamePlaceholder}
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                  <button
                    type="button"
                    disabled={compareList.length >= MAX_COMPARISON_PRODUCTS}
                    onClick={handleAddToCompare}
                    className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
                  >
                    {copy.addToCompareBtn}
                  </button>
                </div>
                {compareList.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                          <th className="py-1.5 text-start font-semibold">#</th>
                          <th className="py-1.5 text-end font-semibold">{copy.colPrice}</th>
                          <th className="py-1.5 text-end font-semibold">{copy.colProfit}</th>
                          <th className="py-1.5 text-end font-semibold">{copy.colMargin}</th>
                          <th className="py-1.5 text-end font-semibold">{copy.breakEvenRoasLabel}</th>
                          <th className="py-1.5 text-end font-semibold" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {compareList.map((item) => (
                          <tr key={item.id}>
                            <td className="py-1.5 font-semibold text-slate-900 dark:text-white">{item.name}</td>
                            <td className="py-1.5 text-end tabular-nums"><bdi dir="ltr">{formatMoney(item.sellingPrice, currency, locale)}</bdi></td>
                            <td className={`py-1.5 text-end font-semibold tabular-nums ${item.netProfit >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              <bdi dir="ltr">{formatMoney(item.netProfit, currency, locale)}</bdi>
                            </td>
                            <td className="py-1.5 text-end tabular-nums"><bdi dir="ltr">{formatPct(item.marginPct)}</bdi></td>
                            <td className="py-1.5 text-end tabular-nums"><bdi dir="ltr">{item.breakEvenRoas !== null ? `${item.breakEvenRoas.toFixed(2)}x` : "—"}</bdi></td>
                            <td className="py-1.5 text-end">
                              <button
                                type="button"
                                onClick={() => setCompareList((prev) => prev.filter((x) => x.id !== item.id))}
                                className="text-[10px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                              >
                                {copy.removeLabel}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "pricing" && targetResult.ok === true && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  highlight
                  tone="amber"
                  label={copy.roundedPriceLabel}
                  value={formatMoney(targetResult.roundedShelfPrice, currency, locale)}
                  subtext={`${copy.rawPriceLabel}: ${formatMoney(targetResult.rawShelfPrice, currency, locale)}`}
                />
                <ResultCard
                  highlight
                  tone="emerald"
                  label={copy.resultingMarginLabel}
                  value={formatPct(targetResult.resultingMarginPct)}
                  subtext={`${copy.resultingMarkupLabel}: ${formatPct(targetResult.resultingMarkupPct)}`}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <ResultCard label={copy.rawPriceLabel} value={formatMoney(targetResult.rawShelfPrice, currency, locale)} />
                <ResultCard label={copy.resultingMarkupLabel} value={formatPct(targetResult.resultingMarkupPct)} />
              </div>
              <DataTable
                caption={copy.priceTableTitle}
                columns={priceColumns}
                rows={priceTable}
                rowKey={(r) => String(r.price)}
                exportLabel={copy.exportCsvBtn}
                exportFilename="functivo-price-vs-margin.csv"
              />
            </>
          )}

          {tab === "breakeven" && breakEvenResult.ok === true && (
            <>
              {breakEvenResult.contributionPerUnit <= 0 ? (
                <div role="alert" className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm font-semibold text-rose-700 dark:text-rose-300">
                  {copy.unprofitableLabel}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    tone="amber"
                    label={copy.beUnitsLabel}
                    value={formatNum(breakEvenResult.breakEvenUnits, 0)}
                    subtext={
                      breakEvenResult.breakEvenRevenue !== null
                        ? `${copy.beRevenueLabel}: ${formatMoney(breakEvenResult.breakEvenRevenue, currency, locale)}`
                        : undefined
                    }
                  />
                  <ResultCard
                    highlight
                    tone={breakEvenResult.projectedProfit >= 0 ? "emerald" : "rose"}
                    label={copy.forecastProfitLabel}
                    value={formatMoney(breakEvenResult.projectedProfit, currency, locale)}
                    subtext={`${copy.marginOfSafetyLabel}: ${formatPct(breakEvenResult.marginOfSafetyPct)}`}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <ResultCard
                  label={copy.beRevenueLabel}
                  value={breakEvenResult.breakEvenRevenue !== null ? formatMoney(breakEvenResult.breakEvenRevenue, currency, locale) : "—"}
                />
                <ResultCard label={copy.contributionRatioLabel} value={formatPct(breakEvenResult.contributionMarginRatioPct)} />
                <ResultCard label={copy.marginOfSafetyLabel} value={formatPct(breakEvenResult.marginOfSafetyPct)} />
                <ResultCard label={copy.targetUnitsLabel} value={formatNum(breakEvenResult.targetProfitUnits, 0)} />
              </div>

              {beChartData && (
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.beChartTitle}</h3>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {copy.chartRevenueLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                        {copy.chartTotalCostLabel}
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox={`0 0 ${beChartData.w} ${beChartData.h}`}
                    className="w-full"
                    role="img"
                    aria-label={copy.beChartTitle}
                  >
                    <line
                      x1={beChartData.padL}
                      y1={beChartData.padT}
                      x2={beChartData.padL}
                      y2={beChartData.h - beChartData.padB}
                      stroke="currentColor"
                      className="text-slate-300 dark:text-slate-700"
                    />
                    <line
                      x1={beChartData.padL}
                      y1={beChartData.h - beChartData.padB}
                      x2={beChartData.w - beChartData.padR}
                      y2={beChartData.h - beChartData.padB}
                      stroke="currentColor"
                      className="text-slate-300 dark:text-slate-700"
                    />
                    <line
                      x1={beChartData.padL}
                      y1={beChartData.fcY}
                      x2={beChartData.w - beChartData.padR}
                      y2={beChartData.fcY}
                      stroke="currentColor"
                      strokeDasharray="4 4"
                      className="text-slate-300 dark:text-slate-700"
                    />
                    <line
                      x1={beChartData.costX1}
                      y1={beChartData.costY1}
                      x2={beChartData.costX2}
                      y2={beChartData.costY2}
                      stroke="#ef4444"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={beChartData.revX1}
                      y1={beChartData.revY1}
                      x2={beChartData.revX2}
                      y2={beChartData.revY2}
                      stroke="#10b981"
                      strokeWidth="2.5"
                    />
                    {beChartData.beX !== null && beChartData.beY !== null && (
                      <>
                        <line
                          x1={beChartData.beX}
                          y1={beChartData.beY}
                          x2={beChartData.beX}
                          y2={beChartData.h - beChartData.padB}
                          stroke="#f59e0b"
                          strokeDasharray="3 3"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={beChartData.beX}
                          cy={beChartData.beY}
                          r="5"
                          fill="#f59e0b"
                          stroke="#0f172a"
                          strokeWidth="1.5"
                        />
                        <text
                          x={beChartData.beX}
                          y={Math.max(14, beChartData.beY - 10)}
                          textAnchor="middle"
                          className="fill-amber-600 text-[10px] font-bold dark:fill-amber-300"
                        >
                          {breakEvenResult.breakEvenUnits}
                        </text>
                      </>
                    )}
                    <text
                      x={beChartData.padL + (beChartData.w - beChartData.padL - beChartData.padR) / 2}
                      y={beChartData.h - 8}
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px] dark:fill-slate-400"
                    >
                      {copy.chartUnitsAxis} (0 – {beChartData.maxUnits})
                    </text>
                  </svg>
                </div>
              )}

              <DataTable
                caption={copy.sensitivityTitle}
                columns={sensitivityColumns}
                rows={breakEvenResult.sensitivity}
                rowKey={(r) => `${r.priceDeltaPct}-${r.costDeltaPct}`}
                exportLabel={copy.exportCsvBtn}
                exportFilename="functivo-breakeven-sensitivity.csv"
              />
            </>
          )}

          {tab === "converter" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  highlight
                  tone="amber"
                  label={copy.convMarginLabel}
                  value={convMargin ? `${convMargin}%` : "—"}
                />
                <ResultCard
                  highlight
                  tone="emerald"
                  label={copy.convMarkupLabel}
                  value={convMarkup ? `${convMarkup}%` : "—"}
                />
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead className="bg-slate-100/90 text-slate-700 dark:bg-[#08111a] dark:text-slate-300">
                    <tr>
                      <th className="px-3.5 py-2 text-start font-semibold">{copy.convMarginLabel}</th>
                      <th className="px-3.5 py-2 text-end font-semibold">{copy.convMarkupLabel}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {[10, 20, 25, 33.33, 40, 50, 60, 75].map((m) => (
                      <tr key={m}>
                        <td className="px-3.5 py-2 tabular-nums"><bdi dir="ltr">{m}%</bdi></td>
                        <td className="px-3.5 py-2 text-end font-semibold tabular-nums">
                          <bdi dir="ltr">{marginToMarkupPct(m)?.toFixed(2)}%</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
