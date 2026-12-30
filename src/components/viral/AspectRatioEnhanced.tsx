"use client";

import React, { useMemo, useState } from "react";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase10Bundle } from "@/i18n/viral/phase10";
import {
  COLOR_DEPTH_OPTIONS,
  COMMON_ASPECT_PRESETS,
  PRINT_DPI_PRESETS,
  SCREEN_RESOLUTIONS,
  SOCIAL_MEDIA_PRESETS,
  type AspectRatioPreset,
  type AspectToolTab,
  type MediaSizePreset,
  type ScreenResolutionRow,
} from "@/lib/viral/aspectRatioConfig";
import {
  analyzeAspectRatio,
  calculateFitFillCrop,
  calculatePrintDimensionsFromPx,
  calculateRequiredPxForPrint,
  calculateScreenPpi,
  calculateUncompressedFileSize,
  getResponsiveExportSizes,
  resizeWithLockedRatio,
  type ResizeRounding,
} from "@/lib/viral/aspectRatioMath";

interface AspectRatioEnhancedProps {
  locale: LocaleCode;
  defaultTab?: AspectToolTab;
  initialW?: number;
  initialH?: number;
  initialDiagonalIn?: number;
}

function parseNum(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function AspectRatioEnhanced({
  locale,
  defaultTab = "ratio",
  initialW = 1920,
  initialH = 1080,
  initialDiagonalIn = 27,
}: AspectRatioEnhancedProps) {
  const dir = LOCALES[locale].dir;
  const copy = getViralPhase10Bundle(locale).aspect;

  const [tab, setTab] = useState<AspectToolTab>(defaultTab);
  const [width, setWidth] = useState<string>(String(initialW));
  const [height, setHeight] = useState<string>(String(initialH));
  const [customRatio, setCustomRatio] = useState<string>("16:9");
  const [copiedCss, setCopiedCss] = useState<boolean>(false);

  // Resizer state
  const [lockBy, setLockBy] = useState<"width" | "height">("width");
  const [targetSize, setTargetSize] = useState<string>("1280");
  const [rounding, setRounding] = useState<ResizeRounding>("nearest");
  const [makeEven, setMakeEven] = useState<boolean>(true);

  // Fit/Fill preview state
  const [containerW, setContainerW] = useState<string>("1080");
  const [containerH, setContainerH] = useState<string>("1080");
  const [fitPreviewMode, setFitPreviewMode] = useState<"contain" | "cover">("contain");

  // Screen & Print state
  const [diagonalIn, setDiagonalIn] = useState<string>(String(initialDiagonalIn));
  const [dpi, setDpi] = useState<string>("300");
  const [printW, setPrintW] = useState<string>("8");
  const [printH, setPrintH] = useState<string>("10");
  const [printUnit, setPrintUnit] = useState<"in" | "cm" | "mm">("in");
  const [colorDepthId, setColorDepthId] = useState<string>("rgb24");

  const wNum = parseNum(width);
  const hNum = parseNum(height);

  const info = useMemo(() => analyzeAspectRatio(wNum, hNum), [wNum, hNum]);

  const resized = useMemo(
    () =>
      resizeWithLockedRatio({
        srcW: wNum,
        srcH: hNum,
        targetValue: parseNum(targetSize),
        lockBy,
        rounding,
        makeEven,
      }),
    [wNum, hNum, targetSize, lockBy, rounding, makeEven]
  );

  const fitFill = useMemo(
    () => calculateFitFillCrop(wNum, hNum, parseNum(containerW), parseNum(containerH)),
    [wNum, hNum, containerW, containerH]
  );

  const screenPpi = useMemo(
    () => calculateScreenPpi(wNum, hNum, parseNum(diagonalIn)),
    [wNum, hNum, diagonalIn]
  );

  const printFromPx = useMemo(
    () => calculatePrintDimensionsFromPx(wNum, hNum, parseNum(dpi)),
    [wNum, hNum, dpi]
  );

  const reqPx = useMemo(
    () => calculateRequiredPxForPrint(parseNum(printW), parseNum(printH), printUnit, parseNum(dpi)),
    [printW, printH, printUnit, dpi]
  );

  const rawFileSize = useMemo(() => {
    const opt = COLOR_DEPTH_OPTIONS.find((o) => o.id === colorDepthId) ?? COLOR_DEPTH_OPTIONS[1];
    return calculateUncompressedFileSize(wNum, hNum, opt.bytesPerPixel);
  }, [wNum, hNum, colorDepthId]);

  const exportsList = useMemo(
    () => (wNum > 0 && hNum > 0 ? getResponsiveExportSizes(wNum, hNum) : []),
    [wNum, hNum]
  );

  const handleSwap = () => {
    const prevW = width;
    setWidth(height);
    setHeight(prevW);
  };

  const handleApplyCustomRatio = () => {
    const parts = customRatio.split(/[:/xX]/).map((s) => Number(s.trim()));
    if (parts.length === 2 && parts[0] > 0 && parts[1] > 0 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      const base = wNum > 0 ? wNum : 1920;
      const newH = Math.max(1, Math.round((base * parts[1]) / parts[0]));
      setWidth(String(Math.round(base)));
      setHeight(String(newH));
    }
  };

  const handleCopyCss = async () => {
    if (info.ok === false) return;
    try {
      await navigator.clipboard.writeText(info.cssSnippet);
      setCopiedCss(true);
      window.setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    setWidth(String(initialW));
    setHeight(String(initialH));
    setTargetSize("1280");
    setContainerW("1080");
    setContainerH("1080");
    setDiagonalIn(String(initialDiagonalIn));
    setDpi("300");
    setPrintW("8");
    setPrintH("10");
    setPrintUnit("in");
    setMakeEven(true);
    setRounding("nearest");
  };

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    url.searchParams.set("w", width);
    url.searchParams.set("h", height);
    return url.toString();
  };

  const ratioColumns: readonly DataTableColumn<AspectRatioPreset>[] = [
    {
      key: "ratio",
      header: copy.colRatio,
      csvValue: (r) => r.label,
      render: (r) => <bdi dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white">{r.label}</bdi>,
    },
    {
      key: "use",
      header: copy.colName,
      csvValue: (r) => copy.useLabels[r.useKey],
      render: (r) => <span>{copy.useLabels[r.useKey]}</span>,
    },
    {
      key: "res",
      header: copy.colResolution,
      align: "end",
      csvValue: (r) => `${r.sampleW}×${r.sampleH}`,
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.sampleW}×{r.sampleH}</bdi>,
    },
    {
      key: "apply",
      header: copy.colApply,
      align: "end",
      csvValue: () => "",
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setWidth(String(r.sampleW));
            setHeight(String(r.sampleH));
            setTab("ratio");
          }}
          className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/25 dark:text-amber-300"
        >
          {copy.applyBtn}
        </button>
      ),
    },
  ];

  const socialColumns: readonly DataTableColumn<MediaSizePreset>[] = [
    {
      key: "name",
      header: copy.colName,
      csvValue: (r) => `${r.platform} — ${r.label}`,
      render: (r) => (
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">{r.platform}</span>
          <span className="ms-1.5 text-slate-500 dark:text-slate-400">{r.label}</span>
        </div>
      ),
    },
    {
      key: "res",
      header: copy.colResolution,
      align: "end",
      csvValue: (r) => `${r.width}×${r.height}`,
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.width}×{r.height}</bdi>,
    },
    {
      key: "ratio",
      header: copy.colRatio,
      align: "end",
      csvValue: (r) => r.ratioLabel,
      render: (r) => <bdi dir="ltr" className="font-mono">{r.ratioLabel}</bdi>,
    },
    {
      key: "apply",
      header: copy.colApply,
      align: "end",
      csvValue: () => "",
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setWidth(String(r.width));
            setHeight(String(r.height));
            setTab("ratio");
          }}
          className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/25 dark:text-amber-300"
        >
          {copy.applyBtn}
        </button>
      ),
    },
  ];

  const screenColumns: readonly DataTableColumn<ScreenResolutionRow>[] = [
    {
      key: "name",
      header: copy.colName,
      csvValue: (r) => r.name,
      render: (r) => <span className="font-semibold text-slate-900 dark:text-white">{r.name}</span>,
    },
    {
      key: "res",
      header: copy.colResolution,
      align: "end",
      sortValue: (r) => r.width * r.height,
      csvValue: (r) => `${r.width}×${r.height}`,
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.width}×{r.height}</bdi>,
    },
    {
      key: "ratio",
      header: copy.colRatio,
      align: "end",
      csvValue: (r) => r.ratio,
      render: (r) => <bdi dir="ltr" className="font-mono">{r.ratio}</bdi>,
    },
    {
      key: "mp",
      header: copy.colMp,
      align: "end",
      sortValue: (r) => r.megapixels,
      csvValue: (r) => r.megapixels.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.megapixels.toFixed(2)} MP</bdi>,
    },
    {
      key: "apply",
      header: copy.colApply,
      align: "end",
      csvValue: () => "",
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setWidth(String(r.width));
            setHeight(String(r.height));
            setTab("screen");
          }}
          className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/25 dark:text-amber-300"
        >
          {copy.applyBtn}
        </button>
      ),
    },
  ];

  // SVG preview geometry
  const previewSvg = useMemo(() => {
    const bw = Math.max(1, parseNum(containerW));
    const bh = Math.max(1, parseNum(containerH));
    if (!fitFill) return null;
    const maxBox = 200;
    const scale = Math.min(maxBox / bw, maxBox / bh);
    const drawBW = bw * scale;
    const drawBH = bh * scale;
    const boxX = (260 - drawBW) / 2;
    const boxY = (220 - drawBH) / 2;

    if (fitPreviewMode === "contain") {
      return {
        boxX,
        boxY,
        drawBW,
        drawBH,
        imgX: boxX + fitFill.containOffsetX * scale,
        imgY: boxY + fitFill.containOffsetY * scale,
        imgW: fitFill.containW * scale,
        imgH: fitFill.containH * scale,
      };
    }
    return {
      boxX,
      boxY,
      drawBW,
      drawBH,
      imgX: boxX - (fitFill.cropX / 2) * scale,
      imgY: boxY - (fitFill.cropY / 2) * scale,
      imgW: fitFill.coverW * scale,
      imgH: fitFill.coverH * scale,
    };
  }, [fitFill, containerW, containerH, fitPreviewMode]);

  return (
    <CalculatorShell
      dir={dir}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <>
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
          <SegmentedControl<AspectToolTab>
            ariaLabel={copy.title}
            value={tab}
            onChange={setTab}
            options={[
              { value: "ratio", label: copy.tabRatio },
              { value: "presets", label: copy.tabPresets },
              { value: "screen", label: copy.tabScreen },
            ]}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberField id="ar-w" label={copy.widthLabel} value={width} onChange={setWidth} min={1} suffix="px" />
            <NumberField id="ar-h" label={copy.heightLabel} value={height} onChange={setHeight} min={1} suffix="px" />
          </div>

          <button
            type="button"
            onClick={handleSwap}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            ⇄ {copy.swapBtn}
          </button>

          {info.ok === false && (
            <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
              {copy.errInvalidDims}
            </p>
          )}

          {tab === "ratio" && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="ar-custom" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.customRatioLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="ar-custom"
                    dir="ltr"
                    type="text"
                    value={customRatio}
                    onChange={(e) => setCustomRatio(e.target.value)}
                    placeholder="16:9"
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustomRatio}
                    className="shrink-0 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                  >
                    {copy.applyRatioBtn}
                  </button>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.resizerTitle}</h3>
                <SegmentedControl<"width" | "height">
                  ariaLabel={copy.resizerTitle}
                  compact
                  value={lockBy}
                  onChange={setLockBy}
                  options={[
                    { value: "width", label: copy.lockWidth },
                    { value: "height", label: copy.lockHeight },
                  ]}
                />
                <NumberField id="ar-target" label={copy.targetSizeLabel} value={targetSize} onChange={setTargetSize} min={1} suffix="px" />
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    {copy.roundingLabel}
                  </span>
                  <SegmentedControl<ResizeRounding>
                    ariaLabel={copy.roundingLabel}
                    compact
                    value={rounding}
                    onChange={setRounding}
                    options={[
                      { value: "nearest", label: copy.roundNearest },
                      { value: "down", label: copy.roundDown },
                      { value: "up", label: copy.roundUp },
                    ]}
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={makeEven}
                    onChange={(e) => setMakeEven(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                  />
                  <span>{copy.makeEvenLabel}</span>
                </label>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.fitFillTitle}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <NumberField id="ar-cw" label={copy.containerWLabel} value={containerW} onChange={setContainerW} min={1} suffix="px" />
                  <NumberField id="ar-ch" label={copy.containerHLabel} value={containerH} onChange={setContainerH} min={1} suffix="px" />
                </div>
                <SegmentedControl<"contain" | "cover">
                  ariaLabel={copy.fitFillTitle}
                  compact
                  value={fitPreviewMode}
                  onChange={setFitPreviewMode}
                  options={[
                    { value: "contain", label: copy.modeContain },
                    { value: "cover", label: copy.modeCover },
                  ]}
                />
              </div>
            </div>
          )}

          {tab === "screen" && (
            <div className="space-y-3">
              <NumberField id="ar-diag" label={copy.diagonalInLabel} value={diagonalIn} onChange={setDiagonalIn} min={0.1} suffix="in" />
              <div className="space-y-1.5">
                <NumberField id="ar-dpi" label={copy.dpiLabel} value={dpi} onChange={setDpi} min={1} />
                <div className="flex flex-wrap gap-1.5">
                  {PRINT_DPI_PRESETS.map((presetDpi) => (
                    <button
                      key={presetDpi}
                      type="button"
                      onClick={() => setDpi(String(presetDpi))}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        dpi === String(presetDpi)
                          ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                          : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                      }`}
                    >
                      <bdi dir="ltr">{presetDpi} DPI</bdi>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.pxToPrintTitle}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <NumberField id="ar-pw" label={copy.printWidthLabel} value={printW} onChange={setPrintW} min={0.1} />
                  <NumberField id="ar-ph" label={copy.printHeightLabel} value={printH} onChange={setPrintH} min={0.1} />
                </div>
                <SegmentedControl<"in" | "cm" | "mm">
                  ariaLabel={copy.printUnitLabel}
                  compact
                  value={printUnit}
                  onChange={setPrintUnit}
                  options={[
                    { value: "in", label: "in" },
                    { value: "cm", label: "cm" },
                    { value: "mm", label: "mm" },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ar-depth" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.colorDepthLabel}
                </label>
                <select
                  id="ar-depth"
                  value={colorDepthId}
                  onChange={(e) => setColorDepthId(e.target.value)}
                  dir="ltr"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {COLOR_DEPTH_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label} ({o.bytesPerPixel} B/px)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {copy.specsDisclaimer}
          </p>
        </div>
      }
      resultsPanel={
        <div className="space-y-4">
          {tab === "ratio" && info.ok === true && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  highlight
                  tone="amber"
                  label={copy.simplifiedLabel}
                  value={info.simplifiedLabel}
                  subtext={`${copy.decimalRatioLabel}: ${info.decimalRatio.toFixed(4)}`}
                />
                <ResultCard
                  highlight
                  tone="sky"
                  label={copy.megapixelsLabel}
                  value={`${info.megapixels.toFixed(2)} MP`}
                  subtext={`${copy.orientationLabel}: ${copy.orientations[info.orientation]}`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-[#08111a]/75">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {copy.cssSnippetLabel}
                  </div>
                  <code dir="ltr" className="block truncate font-mono text-xs font-bold text-slate-900 dark:text-amber-300">
                    {info.cssSnippet}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCss}
                  className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                >
                  {copiedCss ? copy.copiedLabel : copy.copyCssBtn}
                </button>
              </div>

              {resized && (
                <ResultCard
                  tone="emerald"
                  label={copy.resizedResultLabel}
                  value={`${resized.width} × ${resized.height} px`}
                  subtext={`${resized.exactWidth.toFixed(2)} × ${resized.exactHeight.toFixed(2)} px`}
                />
              )}

              {fitFill && previewSvg && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.fitFillTitle}</h3>
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                      {fitFill.barMode === "exact"
                        ? copy.fitModeExact
                        : fitFill.barMode === "letterbox"
                          ? copy.fitModeLetterbox
                          : copy.fitModePillarbox}
                    </span>
                  </div>
                  <svg viewBox="0 0 260 220" className="mx-auto w-full max-w-sm" role="img" aria-label={copy.fitFillTitle}>
                    <rect
                      x={previewSvg.imgX}
                      y={previewSvg.imgY}
                      width={previewSvg.imgW}
                      height={previewSvg.imgH}
                      rx="4"
                      fill="rgba(14, 165, 233, 0.32)"
                      stroke="#0ea5e9"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={previewSvg.boxX}
                      y={previewSvg.boxY}
                      width={previewSvg.drawBW}
                      height={previewSvg.drawBH}
                      rx="4"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeDasharray={fitPreviewMode === "cover" ? "5 3" : undefined}
                    />
                    <text
                      x="130"
                      y="214"
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px] dark:fill-slate-400"
                    >
                      {`${wNum}×${hNum} → ${parseNum(containerW)}×${parseNum(containerH)} (${fitPreviewMode})`}
                    </text>
                  </svg>
                  <div className="grid grid-cols-2 gap-3">
                    <ResultCard
                      label={copy.modeContain}
                      value={`${Math.round(fitFill.containW)} × ${Math.round(fitFill.containH)} px`}
                    />
                    <ResultCard
                      label={copy.cropLossLabel}
                      value={`${fitFill.cropPct.toFixed(1)}%`}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {tab === "presets" && (
            <div className="space-y-5">
              <DataTable
                caption={copy.commonRatiosTitle}
                columns={ratioColumns}
                rows={COMMON_ASPECT_PRESETS}
                rowKey={(r) => r.id}
                exportFilename="functivo-aspect-ratios.csv"
              />
              <DataTable
                caption={copy.socialPresetsTitle}
                columns={socialColumns}
                rows={SOCIAL_MEDIA_PRESETS}
                rowKey={(r) => r.id}
                exportFilename="functivo-social-media-sizes.csv"
              />
              <DataTable
                caption={copy.screenTableTitle}
                columns={screenColumns}
                rows={SCREEN_RESOLUTIONS}
                rowKey={(r) => r.id}
                exportFilename="functivo-screen-resolutions.csv"
              />
            </div>
          )}

          {tab === "screen" && (
            <div className="space-y-4">
              {screenPpi && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ResultCard
                      highlight
                      tone="amber"
                      label={copy.ppiLabel}
                      value={`${screenPpi.ppi.toFixed(1)} PPI`}
                      subtext={`${copy.densityClassLabel}: ${copy.densities[screenPpi.densityClass]}`}
                    />
                    <ResultCard
                      highlight
                      tone="sky"
                      label={copy.dotPitchLabel}
                      value={`${screenPpi.dotPitchMm.toFixed(3)} mm`}
                      subtext={`${copy.viewingDistLabel}: ${screenPpi.viewingDistanceCm.toFixed(0)} cm`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <ResultCard
                      label={copy.physicalSizeLabel}
                      value={`${screenPpi.physicalWidthIn.toFixed(1)} × ${screenPpi.physicalHeightIn.toFixed(1)} in`}
                      subtext={`${screenPpi.physicalWidthCm.toFixed(1)} × ${screenPpi.physicalHeightCm.toFixed(1)} cm`}
                    />
                    <ResultCard
                      label={copy.viewingDistLabel}
                      value={`${screenPpi.viewingDistanceCm.toFixed(0)} cm (${screenPpi.viewingDistanceIn.toFixed(1)} in)`}
                      subtext={copy.viewingDistNote}
                    />
                  </div>
                </>
              )}

              {printFromPx && (
                <ResultCard
                  tone="emerald"
                  label={copy.printFromPxTitle}
                  value={`${printFromPx.widthIn.toFixed(2)} × ${printFromPx.heightIn.toFixed(2)} in`}
                  subtext={`${printFromPx.widthCm.toFixed(2)} × ${printFromPx.heightCm.toFixed(2)} cm · ${printFromPx.widthMm.toFixed(0)} × ${printFromPx.heightMm.toFixed(0)} mm`}
                />
              )}

              {reqPx && (
                <ResultCard
                  tone="default"
                  label={copy.requiredPxLabel}
                  value={`${reqPx.widthPx} × ${reqPx.heightPx} px`}
                  subtext={`${reqPx.megapixels.toFixed(2)} MP @ ${dpi} DPI`}
                />
              )}

              {rawFileSize && (
                <ResultCard
                  label={copy.fileSizeTitle}
                  value={`${rawFileSize.megabytes.toFixed(2)} MB (${rawFileSize.mebibytes.toFixed(2)} MiB)`}
                  subtext={copy.fileSizeNote}
                />
              )}

              {exportsList.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {copy.responsiveExportsTitle}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {exportsList.map((e) => (
                      <ResultCard
                        key={e.scale}
                        label={e.scale}
                        value={`${e.width} × ${e.height} px`}
                        subtext={`${e.megapixels.toFixed(2)} MP`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
}
