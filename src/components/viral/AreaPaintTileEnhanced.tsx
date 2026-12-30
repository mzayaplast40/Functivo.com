"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase8Bundle } from "@/i18n/viral/phase8";
import { FX_CURRENCY_EVENT, FX_CURRENCY_STORAGE_KEY } from "@/i18n/world-currencies";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { SimpleChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  DEFAULT_THINSET_KG_PER_M2,
  PAINT_COVERAGE_PRESETS,
  TILE_PATTERN_WASTE_PCT,
  TILE_SIZE_PRESETS,
  type PaintCoveragePresetId,
  type TilePatternId,
  type TileSizePresetId,
} from "@/lib/viral/areaPaintTileConfig";
import {
  calculateAreaParts,
  calculatePaintEstimate,
  calculateTileEstimate,
  type AreaShapePartInput,
  type PaintRoomInput,
  type ShapeKind,
} from "@/lib/viral/areaPaintTileMath";
import {
  type AreaUnit,
  type LengthUnit,
} from "@/lib/viral/unitConstants";
import { roundDecimal, safeParseNumber } from "@/lib/viral/percentMath";

export type AreaEstimatorTab = "area" | "paint" | "tile";

const STORAGE_KEY = "functivo:viral:area:v1";

const SHAPES: readonly ShapeKind[] = [
  "rectangle",
  "square",
  "triangle",
  "circle",
  "semicircle",
  "trapezoid",
  "lShape",
  "custom",
];

const LENGTH_UNITS: readonly LengthUnit[] = ["ft", "in", "yd", "m", "cm", "mm"];

interface EditablePaintRoom {
  id: string;
  name: string;
  lengthRaw: string;
  widthRaw: string;
  heightRaw: string;
  doorsRaw: string;
  doorAreaRaw: string;
  windowsRaw: string;
  windowAreaRaw: string;
  includeCeiling: boolean;
  includeTrim: boolean;
  trimWidthRaw: string;
}

interface EditableAreaPart {
  id: string;
  label: string;
  shape: ShapeKind;
  unit: LengthUnit;
  dimARaw: string;
  dimBRaw: string;
  dimCRaw: string;
  dimDRaw: string;
  customSqMRaw: string;
}

export function AreaPaintTileEnhanced({
  locale,
  defaultTab = "paint",
}: {
  locale: LocaleCode;
  defaultTab?: AreaEstimatorTab;
}) {
  const badge = getViralBundle(locale).section.badgeEnhanced;
  const copy = getViralPhase8Bundle(locale).area;
  const meta = LOCALES[locale];
  const intlTag = meta.intlTag;
  const isRtl = meta.dir === "rtl";

  const defaultSystem: "imperial" | "metric" =
    locale === "en" ? "imperial" : "metric";

  const [tab, setTab] = useState<AreaEstimatorTab>(defaultTab);
  const [unitSystem, setUnitSystem] = useState<"imperial" | "metric">(defaultSystem);
  const [currency, setCurrency] = useState<string>(meta.defaultCurrency);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Tab 1: Area Parts
  const [parts, setParts] = useState<EditableAreaPart[]>(() => [
    {
      id: "part-1",
      label: "Room 1",
      shape: "rectangle",
      unit: defaultSystem === "imperial" ? "ft" : "m",
      dimARaw: defaultSystem === "imperial" ? "12" : "4",
      dimBRaw: defaultSystem === "imperial" ? "10" : "3.5",
      dimCRaw: "2",
      dimDRaw: "3",
      customSqMRaw: "15",
    },
  ]);
  const [areaWasteRaw, setAreaWasteRaw] = useState<string>("10");
  const [costPerAreaRaw, setCostPerAreaRaw] = useState<string>("0");
  const [costAreaUnit, setCostAreaUnit] = useState<AreaUnit>(
    defaultSystem === "imperial" ? "ft2" : "m2"
  );

  // Tab 2: Paint
  const [paintRooms, setPaintRooms] = useState<EditablePaintRoom[]>(() => [
    {
      id: "room-1",
      name: "Room 1",
      lengthRaw: defaultSystem === "imperial" ? "12" : "4",
      widthRaw: defaultSystem === "imperial" ? "10" : "3.5",
      heightRaw: defaultSystem === "imperial" ? "8" : "2.6",
      doorsRaw: "1",
      doorAreaRaw: defaultSystem === "imperial" ? "21" : "1.95",
      windowsRaw: "2",
      windowAreaRaw: defaultSystem === "imperial" ? "15" : "1.4",
      includeCeiling: false,
      includeTrim: false,
      trimWidthRaw: defaultSystem === "imperial" ? "0.5" : "0.12",
    },
  ]);
  const [coats, setCoats] = useState<number>(2);
  const [coveragePresetId, setCoveragePresetId] =
    useState<PaintCoveragePresetId>("standard");
  const [coverageRaw, setCoverageRaw] = useState<string>(
    defaultSystem === "imperial" ? "350" : "8.6"
  );
  const [paintWasteRaw, setPaintWasteRaw] = useState<string>("10");
  const [canPriceRaw, setCanPriceRaw] = useState<string>("42");

  // Tab 3: Tile
  const [tileAreaRaw, setTileAreaRaw] = useState<string>(
    defaultSystem === "imperial" ? "120" : "12"
  );
  const [tileAreaUnit, setTileAreaUnit] = useState<"ft2" | "m2">(
    defaultSystem === "imperial" ? "ft2" : "m2"
  );
  const [tilePresetId, setTilePresetId] = useState<TileSizePresetId>(
    defaultSystem === "imperial" ? "12x12in" : "60x60cm"
  );
  const [tileLenRaw, setTileLenRaw] = useState<string>(
    defaultSystem === "imperial" ? "12" : "60"
  );
  const [tileWidRaw, setTileWidRaw] = useState<string>(
    defaultSystem === "imperial" ? "12" : "60"
  );
  const [tileDimUnit, setTileDimUnit] = useState<"cm" | "in">(
    defaultSystem === "imperial" ? "in" : "cm"
  );
  const [groutMmRaw, setGroutMmRaw] = useState<string>("3.175");
  const [patternId, setPatternId] = useState<TilePatternId>("straight");
  const [tileWasteRaw, setTileWasteRaw] = useState<string>("10");
  const [tilesPerBoxRaw, setTilesPerBoxRaw] = useState<string>(
    defaultSystem === "imperial" ? "10" : "4"
  );
  const [tilePriceMode, setTilePriceMode] = useState<"perBox" | "perArea">("perBox");
  const [tilePriceRaw, setTilePriceRaw] = useState<string>("35");
  const [thinsetRateRaw, setThinsetRateRaw] = useState<string>(
    String(DEFAULT_THINSET_KG_PER_M2)
  );

  // Sync currency
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FX_CURRENCY_STORAGE_KEY);
      if (stored) setCurrency(stored);
    } catch {
      // ignore
    }
    const onCurrency = (ev: Event) => {
      const custom = ev as CustomEvent<{ currency?: string }>;
      if (custom.detail?.currency) setCurrency(custom.detail.currency);
    };
    window.addEventListener(FX_CURRENCY_EVENT, onCurrency);
    return () => window.removeEventListener(FX_CURRENCY_EVENT, onCurrency);
  }, []);

  // Switch system helper
  const switchUnitSystem = (next: "imperial" | "metric") => {
    if (next === unitSystem) return;
    setUnitSystem(next);
    const covPreset =
      PAINT_COVERAGE_PRESETS.find((p) => p.id === coveragePresetId) ??
      PAINT_COVERAGE_PRESETS[1];
    if (next === "imperial") {
      setCostAreaUnit("ft2");
      setCoverageRaw(String(covPreset.sqFtPerGal));
      setTileAreaUnit("ft2");
      setTileDimUnit("in");
      setTilePresetId("12x12in");
      setTileLenRaw("12");
      setTileWidRaw("12");
      setTilesPerBoxRaw("10");
      setParts((prev) =>
        prev.map((p) => ({ ...p, unit: "ft" }))
      );
      setPaintRooms((prev) =>
        prev.map((r) => ({
          ...r,
          doorAreaRaw: "21",
          windowAreaRaw: "15",
          trimWidthRaw: "0.5",
        }))
      );
    } else {
      setCostAreaUnit("m2");
      setCoverageRaw(String(covPreset.sqMPerL));
      setTileAreaUnit("m2");
      setTileDimUnit("cm");
      setTilePresetId("60x60cm");
      setTileLenRaw("60");
      setTileWidRaw("60");
      setTilesPerBoxRaw("4");
      setParts((prev) =>
        prev.map((p) => ({ ...p, unit: "m" }))
      );
      setPaintRooms((prev) =>
        prev.map((r) => ({
          ...r,
          doorAreaRaw: "1.95",
          windowAreaRaw: "1.4",
          trimWidthRaw: "0.12",
        }))
      );
    }
  };

  // Hydrate shared state if ?s= is in URL
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const s = params.get("s");
      if (s) {
        const parsed = JSON.parse(s) as {
          tab?: AreaEstimatorTab;
          sys?: "imperial" | "metric";
          parts?: EditableAreaPart[];
          paintRooms?: EditablePaintRoom[];
          tileAreaRaw?: string;
        };
        if (parsed.sys) setUnitSystem(parsed.sys);
        if (parsed.tab) setTab(parsed.tab);
        if (Array.isArray(parsed.parts) && parsed.parts.length > 0) {
          setParts(parsed.parts);
        }
        if (Array.isArray(parsed.paintRooms) && parsed.paintRooms.length > 0) {
          setPaintRooms(parsed.paintRooms);
        }
        if (typeof parsed.tileAreaRaw === "string") {
          setTileAreaRaw(parsed.tileAreaRaw);
        }
        return;
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          unitSystem?: "imperial" | "metric";
          areaWasteRaw?: string;
          paintWasteRaw?: string;
          tileWasteRaw?: string;
        };
        if (typeof saved.areaWasteRaw === "string") setAreaWasteRaw(saved.areaWasteRaw);
        if (typeof saved.paintWasteRaw === "string") setPaintWasteRaw(saved.paintWasteRaw);
        if (typeof saved.tileWasteRaw === "string") setTileWasteRaw(saved.tileWasteRaw);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          unitSystem,
          areaWasteRaw,
          paintWasteRaw,
          tileWasteRaw,
        })
      );
    } catch {
      // ignore
    }
  }, [unitSystem, areaWasteRaw, paintWasteRaw, tileWasteRaw]);

  const formatMoney = (amount: number): string => {
    const safe = Number.isFinite(amount) ? amount : 0;
    try {
      return new Intl.NumberFormat(intlTag, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(safe);
    } catch {
      return `${currency} ${safe.toFixed(2)}`;
    }
  };

  const formatNum = (val: number, maxDigits = 2): string => {
    const safe = Number.isFinite(val) ? val : 0;
    return new Intl.NumberFormat(intlTag, {
      maximumFractionDigits: maxDigits,
    }).format(safe);
  };

  // Calculations
  const parsedParts: AreaShapePartInput[] = useMemo(
    () =>
      parts.map((p) => ({
        id: p.id,
        label: p.label || "Zone",
        shape: p.shape,
        unit: p.unit,
        dimA: safeParseNumber(p.dimARaw) || 0,
        dimB: safeParseNumber(p.dimBRaw) || 0,
        dimC: safeParseNumber(p.dimCRaw) || 0,
        dimD: safeParseNumber(p.dimDRaw) || 0,
        customAreaSqM: safeParseNumber(p.customSqMRaw) || 0,
      })),
    [parts]
  );

  const areaResult = useMemo(
    () =>
      calculateAreaParts({
        parts: parsedParts,
        wastePct: safeParseNumber(areaWasteRaw) || 0,
        costPerUnitArea: safeParseNumber(costPerAreaRaw) || 0,
        costAreaUnit,
      }),
    [parsedParts, areaWasteRaw, costPerAreaRaw, costAreaUnit]
  );

  const parsedRooms: PaintRoomInput[] = useMemo(
    () =>
      paintRooms.map((r) => ({
        id: r.id,
        name: r.name || "Room",
        length: safeParseNumber(r.lengthRaw) || 0,
        width: safeParseNumber(r.widthRaw) || 0,
        height: safeParseNumber(r.heightRaw) || 0,
        doorsCount: Math.max(0, safeParseNumber(r.doorsRaw) || 0),
        doorAreaPerUnit: Math.max(0, safeParseNumber(r.doorAreaRaw) || 0),
        windowsCount: Math.max(0, safeParseNumber(r.windowsRaw) || 0),
        windowAreaPerUnit: Math.max(0, safeParseNumber(r.windowAreaRaw) || 0),
        includeCeiling: r.includeCeiling,
        includeTrim: r.includeTrim,
        trimWidthInAreaUnits: Math.max(0, safeParseNumber(r.trimWidthRaw) || 0),
      })),
    [paintRooms]
  );

  const paintResult = useMemo(
    () =>
      calculatePaintEstimate({
        rooms: parsedRooms,
        lengthUnit: unitSystem === "imperial" ? "ft" : "m",
        coats,
        coveragePerVolumeUnit: safeParseNumber(coverageRaw) || 0,
        wastePct: safeParseNumber(paintWasteRaw) || 0,
        pricePerLargeCan: safeParseNumber(canPriceRaw) || 0,
      }),
    [parsedRooms, unitSystem, coats, coverageRaw, paintWasteRaw, canPriceRaw]
  );

  const tileResult = useMemo(
    () =>
      calculateTileEstimate({
        areaValue: safeParseNumber(tileAreaRaw) || 0,
        areaUnit: tileAreaUnit,
        tileLength: safeParseNumber(tileLenRaw) || 0,
        tileWidth: safeParseNumber(tileWidRaw) || 0,
        tileDimUnit,
        groutJointMm: safeParseNumber(groutMmRaw) || 0,
        wastePct: safeParseNumber(tileWasteRaw) || 0,
        tilesPerBox: safeParseNumber(tilesPerBoxRaw) || 1,
        priceMode: tilePriceMode,
        priceValue: safeParseNumber(tilePriceRaw) || 0,
        thinsetKgPerM2: safeParseNumber(thinsetRateRaw) || DEFAULT_THINSET_KG_PER_M2,
      }),
    [
      tileAreaRaw,
      tileAreaUnit,
      tileLenRaw,
      tileWidRaw,
      tileDimUnit,
      groutMmRaw,
      tileWasteRaw,
      tilesPerBoxRaw,
      tilePriceMode,
      tilePriceRaw,
      thinsetRateRaw,
    ]
  );

  const handleTilePresetChange = (id: TileSizePresetId) => {
    setTilePresetId(id);
    const preset = TILE_SIZE_PRESETS.find((t) => t.id === id);
    if (preset && id !== "custom") {
      setTileLenRaw(String(preset.lengthVal));
      setTileWidRaw(String(preset.widthVal));
      setTileDimUnit(preset.unit);
      setTilesPerBoxRaw(String(preset.defaultTilesPerBox));
    }
  };

  const handlePatternChange = (id: TilePatternId) => {
    setPatternId(id);
    setTileWasteRaw(String(TILE_PATTERN_WASTE_PCT[id]));
  };

  const handleCoveragePresetChange = (id: PaintCoveragePresetId) => {
    setCoveragePresetId(id);
    const preset = PAINT_COVERAGE_PRESETS.find((p) => p.id === id);
    if (preset) {
      setCoverageRaw(
        unitSystem === "imperial" ? String(preset.sqFtPerGal) : String(preset.sqMPerL)
      );
    }
  };

  const handleImportAreaToTile = () => {
    if (!areaResult.valid) return;
    if (tileAreaUnit === "ft2") {
      setTileAreaRaw(String(roundDecimal(areaResult.conversions.ft2, 2)));
    } else {
      setTileAreaRaw(String(roundDecimal(areaResult.conversions.m2, 2)));
    }
  };

  const handleExportCsv = () => {
    const lines: string[] = [];
    if (tab === "area") {
      lines.push("Zone,Shape,Area_m2,Area_ft2");
      areaResult.parts.forEach((p) =>
        lines.push(`"${p.label.replace(/"/g, '""')}",${p.shape},${p.areaSqM},${p.areaSqFt}`)
      );
      lines.push(`"Total (Net)","-",${areaResult.netAreaSqM},${areaResult.conversions.ft2}`);
      lines.push(`"Total (+Waste)","-",${areaResult.withWasteSqM},${areaResult.withWasteConversions.ft2}`);
    } else if (tab === "paint") {
      lines.push("Metric,Imperial,Metric_SI");
      lines.push(`Gross Wall,${paintResult.grossWallSqFt} ft2,${paintResult.grossWallSqM} m2`);
      lines.push(`Openings Deducted,${paintResult.openingsSqFt} ft2,${paintResult.openingsSqM} m2`);
      lines.push(`Total Paintable,${paintResult.totalPaintableSqFt} ft2,${paintResult.totalPaintableSqM} m2`);
      lines.push(`Paint Needed,${paintResult.exactGallons} gal,${paintResult.exactLiters} L`);
      lines.push(`Recommended Buy,"${paintResult.imperialPack.totalContainersLabel}","${paintResult.metricPack.totalContainersLabel}"`);
    } else {
      lines.push("Metric,Value");
      lines.push(`Net Area,${tileResult.netAreaSqM} m2 / ${tileResult.netAreaSqFt} ft2`);
      lines.push(`Area With Waste,${tileResult.areaWithWasteSqM} m2 / ${tileResult.areaWithWasteSqFt} ft2`);
      lines.push(`Tiles Needed,${tileResult.tilesNeeded}`);
      lines.push(`Boxes Needed,${tileResult.boxesNeeded}`);
      lines.push(`Spare Tiles,${tileResult.spareTiles}`);
      lines.push(`Est Grout kg,${tileResult.roughGroutKg}`);
      lines.push(`Est Thinset kg,${tileResult.roughThinsetKg}`);
    }
    const blob = new Blob([`\uFEFF${lines.join("\n")}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `functivo-${tab}-estimate.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const text =
      tab === "area"
        ? `${copy.title}\n${copy.netAreaLabel}: ${formatNum(areaResult.conversions.ft2, 2)} ft² (${formatNum(areaResult.conversions.m2, 2)} m²)\n${copy.withWasteAreaLabel}: ${formatNum(areaResult.withWasteConversions.ft2, 2)} ft²`
        : tab === "paint"
          ? `${copy.title}\n${copy.totalPaintableLabel}: ${formatNum(paintResult.totalPaintableSqFt, 1)} ft² (${formatNum(paintResult.totalPaintableSqM, 1)} m²)\n${copy.whatToBuyLabel}: ${unitSystem === "imperial" ? paintResult.imperialPack.totalContainersLabel : paintResult.metricPack.totalContainersLabel}`
          : `${copy.title}\n${copy.tilesNeededLabel}: ${tileResult.tilesNeeded}\n${copy.boxesNeededLabel}: ${tileResult.boxesNeeded} (${copy.spareTilesLabel}: ${tileResult.spareTiles})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.searchParams.set(
      "s",
      JSON.stringify({
        tab,
        sys: unitSystem,
        parts: parts.slice(0, 6),
        paintRooms: paintRooms.slice(0, 4),
        tileAreaRaw,
      })
    );
    return url.toString();
  };

  const handleReset = () => {
    setAreaWasteRaw("10");
    setPaintWasteRaw("10");
    setTileWasteRaw("10");
    setCanPriceRaw("42");
    setTilePriceRaw("35");
    setCoats(2);
  };

  const lengthSuffix = unitSystem === "imperial" ? "ft" : "m";
  const areaSuffix = unitSystem === "imperial" ? "ft²" : "m²";

  const paintErrorMsg =
    paintResult.error === "invalidHeight"
      ? copy.errorInvalidHeight
      : paintResult.error === "openingsExceedWalls"
        ? copy.errorOpeningsExceedWalls
        : paintResult.error === "invalidInputs"
          ? copy.errorInvalidInputs
          : null;

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={badge}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            compact
            ariaLabel={copy.unitLabel}
            value={unitSystem}
            onChange={switchUnitSystem}
            options={[
              { value: "imperial", label: copy.unitSystemToggleImperial },
              { value: "metric", label: copy.unitSystemToggleMetric },
            ]}
          />
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.exportCsvLabel}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.printLabel}
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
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
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
          >
            {copy.resetLabel}
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          <SegmentedControl<AreaEstimatorTab>
            ariaLabel={copy.title}
            value={tab}
            onChange={setTab}
            options={[
              { value: "area", label: copy.tabArea },
              { value: "paint", label: copy.tabPaint },
              { value: "tile", label: copy.tabTile },
            ]}
          />

          {/* TAB 1: AREA INPUTS */}
          {tab === "area" && (
            <div className="space-y-3">
              {parts.map((p) => (
                <div
                  key={p.id}
                  className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={p.label}
                      placeholder={copy.partLabelPlaceholder}
                      onChange={(e) =>
                        setParts((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, label: e.target.value } : x
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924]"
                    />
                    {parts.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setParts((prev) => prev.filter((x) => x.id !== p.id))
                        }
                        aria-label={copy.removeLabel}
                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold text-slate-500 hover:border-rose-500 hover:text-rose-600 dark:border-slate-700"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        {copy.shapeLabel}
                      </label>
                      <select
                        value={p.shape}
                        onChange={(e) =>
                          setParts((prev) =>
                            prev.map((x) =>
                              x.id === p.id
                                ? { ...x, shape: e.target.value as ShapeKind }
                                : x
                            )
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924]"
                      >
                        {SHAPES.map((s) => (
                          <option key={s} value={s}>
                            {copy.shapes[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        {copy.unitLabel}
                      </label>
                      <select
                        value={p.unit}
                        onChange={(e) =>
                          setParts((prev) =>
                            prev.map((x) =>
                              x.id === p.id
                                ? { ...x, unit: e.target.value as LengthUnit }
                                : x
                            )
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924]"
                      >
                        {LENGTH_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {p.shape === "custom" ? (
                    <NumberField
                      id={`part-custom-${p.id}`}
                      label={copy.customSqMLabel}
                      value={p.customSqMRaw}
                      onChange={(val) =>
                        setParts((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, customSqMRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      suffix="m²"
                    />
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <NumberField
                        id={`part-a-${p.id}`}
                        label={
                          p.shape === "circle" || p.shape === "semicircle"
                            ? copy.dimRadius
                            : p.shape === "triangle"
                              ? copy.dimBase
                              : p.shape === "trapezoid"
                                ? copy.dimTopA
                                : copy.dimLengthA
                        }
                        value={p.dimARaw}
                        onChange={(val) =>
                          setParts((prev) =>
                            prev.map((x) =>
                              x.id === p.id ? { ...x, dimARaw: val } : x
                            )
                          )
                        }
                        min={0}
                        suffix={p.unit}
                      />

                      {p.shape !== "square" &&
                        p.shape !== "circle" &&
                        p.shape !== "semicircle" && (
                          <NumberField
                            id={`part-b-${p.id}`}
                            label={
                              p.shape === "triangle"
                                ? copy.dimHeight
                                : p.shape === "trapezoid"
                                  ? copy.dimBottomB
                                  : copy.dimWidthB
                            }
                            value={p.dimBRaw}
                            onChange={(val) =>
                              setParts((prev) =>
                                prev.map((x) =>
                                  x.id === p.id ? { ...x, dimBRaw: val } : x
                                )
                              )
                            }
                            min={0}
                            suffix={p.unit}
                          />
                        )}

                      {(p.shape === "trapezoid" || p.shape === "lShape") && (
                        <NumberField
                          id={`part-c-${p.id}`}
                          label={
                            p.shape === "trapezoid"
                              ? copy.dimHeight
                              : copy.dimWing2Length
                          }
                          value={p.dimCRaw}
                          onChange={(val) =>
                            setParts((prev) =>
                              prev.map((x) =>
                                x.id === p.id ? { ...x, dimCRaw: val } : x
                              )
                            )
                          }
                          min={0}
                          suffix={p.unit}
                        />
                      )}

                      {p.shape === "lShape" && (
                        <NumberField
                          id={`part-d-${p.id}`}
                          label={copy.dimWing2Width}
                          value={p.dimDRaw}
                          onChange={(val) =>
                            setParts((prev) =>
                              prev.map((x) =>
                                x.id === p.id ? { ...x, dimDRaw: val } : x
                              )
                            )
                          }
                          min={0}
                          suffix={p.unit}
                        />
                      )}
                    </div>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setParts((prev) => [
                    ...prev,
                    {
                      id: `part-${Date.now()}`,
                      label: `Zone ${prev.length + 1}`,
                      shape: "rectangle",
                      unit: unitSystem === "imperial" ? "ft" : "m",
                      dimARaw: "8",
                      dimBRaw: "6",
                      dimCRaw: "2",
                      dimDRaw: "3",
                      customSqMRaw: "10",
                    },
                  ])
                }
                className="w-full rounded-xl border border-dashed border-amber-500/70 py-2 text-xs font-bold text-amber-800 hover:bg-amber-500/10 dark:text-amber-300"
              >
                {copy.addPartButton}
              </button>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
                <NumberField
                  id="area-waste-pct"
                  label={copy.wastePctLabel}
                  value={areaWasteRaw}
                  onChange={setAreaWasteRaw}
                  min={0}
                  max={100}
                  suffix="%"
                />
                <NumberField
                  id="area-cost-unit"
                  label={copy.costPerAreaLabel}
                  value={costPerAreaRaw}
                  onChange={setCostPerAreaRaw}
                  min={0}
                  suffix={`${currency}/${costAreaUnit === "ft2" ? "ft²" : "m²"}`}
                />
              </div>
            </div>
          )}

          {/* TAB 2: PAINT INPUTS */}
          {tab === "paint" && (
            <div className="space-y-3">
              {paintRooms.map((r) => (
                <div
                  key={r.id}
                  className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={r.name}
                      placeholder={copy.paintRoomNamePlaceholder}
                      onChange={(e) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, name: e.target.value } : x
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924]"
                    />
                    {paintRooms.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPaintRooms((prev) =>
                            prev.filter((x) => x.id !== r.id)
                          )
                        }
                        aria-label={copy.removeLabel}
                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold text-slate-500 hover:border-rose-500 hover:text-rose-600 dark:border-slate-700"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <NumberField
                      id={`room-l-${r.id}`}
                      label={copy.roomLengthLabel}
                      value={r.lengthRaw}
                      onChange={(val) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, lengthRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      suffix={lengthSuffix}
                    />
                    <NumberField
                      id={`room-w-${r.id}`}
                      label={copy.roomWidthLabel}
                      value={r.widthRaw}
                      onChange={(val) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, widthRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      suffix={lengthSuffix}
                    />
                    <NumberField
                      id={`room-h-${r.id}`}
                      label={copy.ceilingHeightLabel}
                      value={r.heightRaw}
                      onChange={(val) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, heightRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      suffix={lengthSuffix}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <NumberField
                      id={`room-doors-${r.id}`}
                      label={copy.doorsCountLabel}
                      value={r.doorsRaw}
                      onChange={(val) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, doorsRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      step="1"
                    />
                    <NumberField
                      id={`room-door-area-${r.id}`}
                      label={copy.doorAreaLabel}
                      value={r.doorAreaRaw}
                      onChange={(val) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, doorAreaRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      suffix={areaSuffix}
                    />
                    <NumberField
                      id={`room-wins-${r.id}`}
                      label={copy.windowsCountLabel}
                      value={r.windowsRaw}
                      onChange={(val) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, windowsRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      step="1"
                    />
                    <NumberField
                      id={`room-win-area-${r.id}`}
                      label={copy.windowAreaLabel}
                      value={r.windowAreaRaw}
                      onChange={(val) =>
                        setPaintRooms((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, windowAreaRaw: val } : x
                          )
                        )
                      }
                      min={0}
                      suffix={areaSuffix}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                      <input
                        type="checkbox"
                        checked={r.includeCeiling}
                        onChange={(e) =>
                          setPaintRooms((prev) =>
                            prev.map((x) =>
                              x.id === r.id
                                ? { ...x, includeCeiling: e.target.checked }
                                : x
                            )
                          )
                        }
                        className="rounded border-slate-300 text-amber-500"
                      />
                      <span>{copy.includeCeilingToggle}</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                      <input
                        type="checkbox"
                        checked={r.includeTrim}
                        onChange={(e) =>
                          setPaintRooms((prev) =>
                            prev.map((x) =>
                              x.id === r.id
                                ? { ...x, includeTrim: e.target.checked }
                                : x
                            )
                          )
                        }
                        className="rounded border-slate-300 text-amber-500"
                      />
                      <span>{copy.includeTrimToggle}</span>
                    </label>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setPaintRooms((prev) => [
                    ...prev,
                    {
                      id: `room-${Date.now()}`,
                      name: `Room ${prev.length + 1}`,
                      lengthRaw: unitSystem === "imperial" ? "10" : "3.5",
                      widthRaw: unitSystem === "imperial" ? "10" : "3.2",
                      heightRaw: unitSystem === "imperial" ? "8" : "2.6",
                      doorsRaw: "1",
                      doorAreaRaw: unitSystem === "imperial" ? "21" : "1.95",
                      windowsRaw: "1",
                      windowAreaRaw: unitSystem === "imperial" ? "15" : "1.4",
                      includeCeiling: false,
                      includeTrim: false,
                      trimWidthRaw: unitSystem === "imperial" ? "0.5" : "0.12",
                    },
                  ])
                }
                className="w-full rounded-xl border border-dashed border-amber-500/70 py-2 text-xs font-bold text-amber-800 hover:bg-amber-500/10 dark:text-amber-300"
              >
                {copy.addRoomButton}
              </button>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {copy.coatsLabel}
                  </span>
                  <SegmentedControl
                    compact
                    ariaLabel={copy.coatsLabel}
                    value={String(coats) as "1" | "2" | "3" | "4"}
                    onChange={(v) => setCoats(Number(v))}
                    options={[
                      { value: "1", label: "1" },
                      { value: "2", label: "2" },
                      { value: "3", label: "3" },
                      { value: "4", label: "4" },
                    ]}
                  />
                </div>

                <div>
                  <label
                    htmlFor="paint-cov-preset"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {copy.coveragePresetLabel}
                  </label>
                  <select
                    id="paint-cov-preset"
                    value={coveragePresetId}
                    onChange={(e) =>
                      handleCoveragePresetChange(
                        e.target.value as PaintCoveragePresetId
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924]"
                  >
                    {PAINT_COVERAGE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {copy.coveragePresets[p.id]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <NumberField
                    id="paint-cov-val"
                    label={copy.coverageEditLabel}
                    value={coverageRaw}
                    onChange={setCoverageRaw}
                    min={1}
                    suffix={unitSystem === "imperial" ? "ft²/gal" : "m²/L"}
                  />
                  <NumberField
                    id="paint-waste-pct"
                    label={copy.wastePctLabel}
                    value={paintWasteRaw}
                    onChange={setPaintWasteRaw}
                    min={0}
                    max={100}
                    suffix="%"
                  />
                  <NumberField
                    id="paint-can-price"
                    label={copy.canPriceLabel}
                    value={canPriceRaw}
                    onChange={setCanPriceRaw}
                    min={0}
                    suffix={currency}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TILE INPUTS */}
          {tab === "tile" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <NumberField
                    id="tile-area-val"
                    label={copy.tileAreaLabel}
                    value={tileAreaRaw}
                    onChange={setTileAreaRaw}
                    min={0.1}
                    suffix={tileAreaUnit === "ft2" ? "ft²" : "m²"}
                  />
                </div>
                <select
                  aria-label={copy.unitLabel}
                  value={tileAreaUnit}
                  onChange={(e) =>
                    setTileAreaUnit(e.target.value as "ft2" | "m2")
                  }
                  className="rounded-xl border border-slate-300 bg-white px-2.5 py-2.5 text-xs font-bold dark:border-slate-700 dark:bg-[#0d1924]"
                >
                  <option value="ft2">ft²</option>
                  <option value="m2">m²</option>
                </select>
              </div>

              {areaResult.valid && (
                <button
                  type="button"
                  onClick={handleImportAreaToTile}
                  className="rounded-lg border border-amber-500/60 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
                >
                  {copy.tileImportAreaButton} (
                  {formatNum(
                    tileAreaUnit === "ft2"
                      ? areaResult.conversions.ft2
                      : areaResult.conversions.m2,
                    1
                  )}{" "}
                  {tileAreaUnit === "ft2" ? "ft²" : "m²"})
                </button>
              )}

              <div>
                <label
                  htmlFor="tile-preset"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {copy.tilePresetLabel}
                </label>
                <select
                  id="tile-preset"
                  value={tilePresetId}
                  onChange={(e) =>
                    handleTilePresetChange(e.target.value as TileSizePresetId)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924]"
                >
                  {TILE_SIZE_PRESETS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {copy.tilePresets[t.id]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <NumberField
                  id="tile-len"
                  label={copy.tileLengthLabel}
                  value={tileLenRaw}
                  onChange={(v) => {
                    setTilePresetId("custom");
                    setTileLenRaw(v);
                  }}
                  min={0.5}
                  suffix={tileDimUnit}
                />
                <NumberField
                  id="tile-wid"
                  label={copy.tileWidthLabel}
                  value={tileWidRaw}
                  onChange={(v) => {
                    setTilePresetId("custom");
                    setTileWidRaw(v);
                  }}
                  min={0.5}
                  suffix={tileDimUnit}
                />
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {copy.unitLabel}
                  </label>
                  <select
                    value={tileDimUnit}
                    onChange={(e) =>
                      setTileDimUnit(e.target.value as "cm" | "in")
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2.5 text-xs font-bold dark:border-slate-700 dark:bg-[#0d1924]"
                  >
                    <option value="cm">cm</option>
                    <option value="in">in</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  id="tile-grout-mm"
                  label={copy.groutJointLabel}
                  value={groutMmRaw}
                  onChange={setGroutMmRaw}
                  min={0}
                  max={25}
                  step="0.1"
                  suffix="mm"
                />
                <NumberField
                  id="tile-waste-pct"
                  label={copy.wastePctLabel}
                  value={tileWasteRaw}
                  onChange={setTileWasteRaw}
                  min={0}
                  max={100}
                  suffix="%"
                />
              </div>

              <div>
                <label
                  htmlFor="tile-pattern"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {copy.patternLabel}
                </label>
                <select
                  id="tile-pattern"
                  value={patternId}
                  onChange={(e) =>
                    handlePatternChange(e.target.value as TilePatternId)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924]"
                >
                  {(["straight", "diagonal", "herringbone"] as const).map((p) => (
                    <option key={p} value={p}>
                      {copy.patterns[p]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  id="tile-per-box"
                  label={copy.tilesPerBoxLabel}
                  value={tilesPerBoxRaw}
                  onChange={setTilesPerBoxRaw}
                  min={1}
                  step="1"
                />
                <NumberField
                  id="tile-price"
                  label={copy.tilePriceLabel}
                  value={tilePriceRaw}
                  onChange={setTilePriceRaw}
                  min={0}
                  suffix={currency}
                />
              </div>

              <SegmentedControl<"perBox" | "perArea">
                compact
                ariaLabel={copy.tilePriceLabel}
                value={tilePriceMode}
                onChange={setTilePriceMode}
                options={[
                  { value: "perBox", label: copy.priceModePerBox },
                  { value: "perArea", label: copy.priceModePerArea },
                ]}
              />
            </div>
          )}
        </div>
      }
      resultsPanel={
        <div className="space-y-5">
          {/* AREA RESULTS */}
          {tab === "area" && (
            <>
              {!areaResult.valid ? (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  {copy.errorInvalidInputs}
                </p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <ResultCard
                      highlight
                      label={copy.netAreaLabel}
                      value={`${formatNum(areaResult.conversions.ft2, 2)} ft²`}
                      subtext={`${formatNum(areaResult.conversions.m2, 2)} m²`}
                    />
                    <ResultCard
                      tone="emerald"
                      label={copy.withWasteAreaLabel}
                      value={`${formatNum(
                        areaResult.withWasteConversions.ft2,
                        2
                      )} ft²`}
                      subtext={`${formatNum(
                        areaResult.withWasteConversions.m2,
                        2
                      )} m² (+${areaResult.wastePct}%)`}
                    />
                    <ResultCard
                      tone="sky"
                      label={copy.estimatedCostLabel}
                      value={formatMoney(areaResult.estimatedCost)}
                    />
                  </div>

                  {/* All 5 live unit conversions */}
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                      {copy.conversionsHeading}
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-5">
                      {(
                        [
                          ["ft²", areaResult.conversions.ft2, 2],
                          ["m²", areaResult.conversions.m2, 2],
                          ["yd²", areaResult.conversions.yd2, 2],
                          ["acres", areaResult.conversions.acre, 5],
                          ["ha", areaResult.conversions.hectare, 5],
                        ] as const
                      ).map(([uLabel, val, digits]) => (
                        <div
                          key={uLabel}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-[#0d1924]"
                        >
                          <div className="text-[10px] font-medium text-slate-500">
                            {uLabel}
                          </div>
                          <bdi
                            dir="ltr"
                            className="font-bold text-slate-900 tabular-nums dark:text-white"
                          >
                            {formatNum(val, digits)}
                          </bdi>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* PAINT RESULTS */}
          {tab === "paint" && (
            <>
              {paintErrorMsg ? (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  {paintErrorMsg}
                </p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ResultCard
                      highlight
                      label={copy.whatToBuyLabel}
                      value={
                        unitSystem === "imperial"
                          ? paintResult.imperialPack.totalContainersLabel
                          : paintResult.metricPack.totalContainersLabel
                      }
                      subtext={`${copy.leftoverLabel}: ${
                        unitSystem === "imperial"
                          ? `${paintResult.imperialPack.leftoverVolume} gal`
                          : `${paintResult.metricPack.leftoverVolume} L`
                      }`}
                    />
                    <ResultCard
                      tone="emerald"
                      label={copy.exactVolumeLabel}
                      value={`${formatNum(paintResult.exactGallons, 2)} gal`}
                      subtext={`${formatNum(paintResult.exactLiters, 2)} L (${coats} coats)`}
                    />
                    <ResultCard
                      tone="sky"
                      label={copy.totalPaintableLabel}
                      value={`${formatNum(paintResult.totalPaintableSqFt, 1)} ft²`}
                      subtext={`${formatNum(paintResult.totalPaintableSqM, 1)} m²`}
                    />
                    <ResultCard
                      label={copy.estimatedCostLabel}
                      value={formatMoney(paintResult.estimatedCost)}
                      subtext={`${copy.netWallLabel}: ${formatNum(
                        paintResult.netWallSqFt,
                        0
                      )} ft²`}
                    />
                  </div>

                  <SimpleChart
                    ariaLabel={copy.totalPaintableLabel}
                    segments={[
                      {
                        label: copy.netWallLabel,
                        value: Math.max(0.01, paintResult.netWallSqM),
                        displayValue: `${formatNum(paintResult.netWallSqFt, 0)} ft² / ${formatNum(paintResult.netWallSqM, 1)} m²`,
                        color: "#f59e0b",
                      },
                      {
                        label: copy.openingsDeductionLabel,
                        value: Math.max(0.01, paintResult.openingsSqM),
                        displayValue: `${formatNum(paintResult.openingsSqFt, 0)} ft² / ${formatNum(paintResult.openingsSqM, 1)} m²`,
                        color: "#94a3b8",
                      },
                      ...(paintResult.ceilingSqM + paintResult.trimSqM > 0
                        ? [
                            {
                              label: copy.ceilingAreaLabel,
                              value: paintResult.ceilingSqM + paintResult.trimSqM,
                              displayValue: `${formatNum(
                                paintResult.ceilingSqFt + paintResult.trimSqFt,
                                0
                              )} ft²`,
                              color: "#10b981",
                            },
                          ]
                        : []),
                    ]}
                  />
                </>
              )}
            </>
          )}

          {/* TILE RESULTS */}
          {tab === "tile" && (
            <>
              {!tileResult.valid ? (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  {copy.errorInvalidInputs}
                </p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ResultCard
                      highlight
                      label={copy.boxesNeededLabel}
                      value={`${tileResult.boxesNeeded} boxes`}
                      subtext={`${tileResult.tilesNeeded} ${copy.tilesNeededLabel} · +${tileResult.spareTiles} ${copy.spareTilesLabel}`}
                    />
                    <ResultCard
                      tone="emerald"
                      label={copy.tilesNeededLabel}
                      value={`${formatNum(tileResult.tilesNeeded, 0)}`}
                      subtext={`${formatNum(
                        tileResult.areaWithWasteSqFt,
                        1
                      )} ft² (${formatNum(tileResult.areaWithWasteSqM, 1)} m²)`}
                    />
                    <ResultCard
                      tone="sky"
                      label={copy.estimatedCostLabel}
                      value={formatMoney(tileResult.totalMaterialCost)}
                    />
                    <ResultCard
                      label={copy.spareTilesLabel}
                      value={`${tileResult.spareTiles}`}
                    />
                  </div>

                  {/* Rough Grout & Thin-set Panel */}
                  <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        {copy.roughMaterialsTitle}
                      </h3>
                      <div className="w-40">
                        <NumberField
                          id="tile-thinset-const"
                          label={copy.thinsetConstantLabel}
                          value={thinsetRateRaw}
                          onChange={setThinsetRateRaw}
                          min={1}
                          step="0.5"
                          suffix="kg/m²"
                        />
                      </div>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <ResultCard
                        label={copy.groutResultLabel}
                        value={`${formatNum(tileResult.roughGroutKg, 1)} kg`}
                        subtext={`~${tileResult.roughGroutBags} × 5 kg bags`}
                      />
                      <ResultCard
                        label={copy.thinsetResultLabel}
                        value={`${formatNum(tileResult.roughThinsetKg, 1)} kg`}
                        subtext={`~${tileResult.roughThinsetBags} × 20 kg bags`}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {copy.roughMaterialsDisclaimer}
                    </p>
                  </div>
                </>
              )}
            </>
          )}

          {/* Proportional SVG Layout Sketch (mirrored cleanly in RTL while keeping numeric text LTR) */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              {copy.sketchHeading}
            </h3>
            <svg
              viewBox="0 0 320 120"
              className="h-32 w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0d1924]"
              role="img"
              aria-label={copy.sketchHeading}
            >
              <g transform={isRtl ? "translate(320,0) scale(-1,1)" : undefined}>
                {tab === "area" && (
                  <>
                    <rect
                      x="40"
                      y="20"
                      width="240"
                      height="80"
                      rx="4"
                      fill="#f59e0b"
                      fillOpacity="0.18"
                      stroke="#f59e0b"
                      strokeWidth="2"
                    />
                    {parts[0]?.shape === "lShape" && (
                      <rect
                        x="180"
                        y="60"
                        width="100"
                        height="40"
                        fill="#08111a"
                        fillOpacity="0.12"
                      />
                    )}
                  </>
                )}
                {tab === "paint" && (
                  <>
                    <rect
                      x="30"
                      y="18"
                      width="260"
                      height="84"
                      fill="#f59e0b"
                      fillOpacity="0.15"
                      stroke="#f59e0b"
                      strokeWidth="2"
                    />
                    {Number(paintRooms[0]?.doorsRaw || 0) > 0 && (
                      <rect
                        x="54"
                        y="44"
                        width="28"
                        height="58"
                        fill="#94a3b8"
                        fillOpacity="0.45"
                        stroke="#64748b"
                        strokeWidth="1.5"
                      />
                    )}
                    {Number(paintRooms[0]?.windowsRaw || 0) > 0 && (
                      <rect
                        x="150"
                        y="34"
                        width="54"
                        height="34"
                        fill="#38bdf8"
                        fillOpacity="0.3"
                        stroke="#0284c7"
                        strokeWidth="1.5"
                      />
                    )}
                  </>
                )}
                {tab === "tile" && (
                  <g stroke="#0ea5e9" strokeWidth="1" fill="#0ea5e9" fillOpacity="0.14">
                    {[0, 1, 2, 3, 4, 5].map((c) =>
                      [0, 1, 2].map((r) => (
                        <rect
                          key={`${c}-${r}`}
                          x={36 + c * 42}
                          y={18 + r * 28}
                          width={39}
                          height={25}
                          rx="1"
                        />
                      ))
                    )}
                  </g>
                )}
              </g>
              <text
                x="160"
                y="113"
                textAnchor="middle"
                direction="ltr"
                className="fill-slate-600 text-[10px] font-bold dark:fill-slate-300"
              >
                {tab === "area"
                  ? `${formatNum(areaResult.conversions.ft2, 1)} ft² · ${formatNum(
                      areaResult.conversions.m2,
                      1
                    )} m²`
                  : tab === "paint"
                    ? `${formatNum(paintResult.netWallSqFt, 0)} ft² · ${formatNum(
                        paintResult.netWallSqM,
                        1
                      )} m²`
                    : `${tileResult.tilesNeeded} × (${tileLenRaw}×${tileWidRaw} ${tileDimUnit})`}
              </text>
            </svg>
          </div>
        </div>
      }
      footerSlot={
        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          {copy.estimateDisclaimer}
        </p>
      }
    />
  );
}
