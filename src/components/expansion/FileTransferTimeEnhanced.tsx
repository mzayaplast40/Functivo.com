"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase7Bundle } from "@/i18n/expansion/phase7";
import {
  BINARY_UNIT_LABEL,
  EFFICIENCY_PRESETS,
  FILE_PRESETS,
  FILE_TRANSFER_LIMITS,
  type FileSizeUnit,
  type SizeBaseMode,
  type SpeedUnit,
  type TransferOperation,
} from "@/lib/expansion/fileTransferConfig";
import {
  calculateFileTransfer,
  createDefaultFileTransferScenarioA,
  createDefaultFileTransferScenarioB,
  formatDurationDHMS,
  type FileTransferScenarioInput,
} from "@/lib/expansion/fileTransferMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";
import { LiveBarChart, LiveLineChart, type ChartMarker } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

type ViewMode = "single" | "compare";

const SIZE_UNITS: readonly FileSizeUnit[] = ["B", "KB", "MB", "GB", "TB"];
const SPEED_UNITS: readonly SpeedUnit[] = ["Kbps", "Mbps", "Gbps", "MBps"];

function useDebouncedValue<T>(value: T, delayMs = 100): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

function fmtNum(val: number, locale: LocaleCode, decimals = 2): string {
  if (!Number.isFinite(val)) return "—";
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);
  } catch {
    return val.toFixed(decimals);
  }
}

interface ValidationErrors {
  fileSize?: string;
  fileCount?: string;
  downloadSpeed?: string;
  uploadSpeed?: string;
  efficiency?: string;
  latency?: string;
  users?: string;
  target?: string;
}

function validateScenario(
  s: FileTransferScenarioInput,
  errs: {
    invalidSize: string;
    invalidFiles: string;
    invalidSpeed: string;
    invalidEfficiency: string;
    invalidLatency: string;
    invalidUsers: string;
    invalidTarget: string;
  }
): ValidationErrors {
  const out: ValidationErrors = {};
  if (
    !Number.isFinite(s.fileSizeValue) ||
    s.fileSizeValue < FILE_TRANSFER_LIMITS.minSize ||
    s.fileSizeValue > FILE_TRANSFER_LIMITS.maxSize
  ) {
    out.fileSize = errs.invalidSize;
  }
  if (
    !Number.isFinite(s.fileCount) ||
    s.fileCount < FILE_TRANSFER_LIMITS.minFiles ||
    s.fileCount > FILE_TRANSFER_LIMITS.maxFiles
  ) {
    out.fileCount = errs.invalidFiles;
  }
  if (
    (s.operation === "download" || s.operation === "both") &&
    (!Number.isFinite(s.downloadSpeed) ||
      s.downloadSpeed < FILE_TRANSFER_LIMITS.minSpeed ||
      s.downloadSpeed > FILE_TRANSFER_LIMITS.maxSpeed)
  ) {
    out.downloadSpeed = errs.invalidSpeed;
  }
  if (
    (s.operation === "upload" || s.operation === "both") &&
    (!Number.isFinite(s.uploadSpeed) ||
      s.uploadSpeed < FILE_TRANSFER_LIMITS.minSpeed ||
      s.uploadSpeed > FILE_TRANSFER_LIMITS.maxSpeed)
  ) {
    out.uploadSpeed = errs.invalidSpeed;
  }
  if (
    !Number.isFinite(s.efficiencyPct) ||
    s.efficiencyPct < FILE_TRANSFER_LIMITS.minEfficiency ||
    s.efficiencyPct > FILE_TRANSFER_LIMITS.maxEfficiency
  ) {
    out.efficiency = errs.invalidEfficiency;
  }
  if (
    !Number.isFinite(s.perFileLatencySec) ||
    s.perFileLatencySec < FILE_TRANSFER_LIMITS.minLatencySec ||
    s.perFileLatencySec > FILE_TRANSFER_LIMITS.maxLatencySec
  ) {
    out.latency = errs.invalidLatency;
  }
  if (
    !Number.isFinite(s.concurrentUsers) ||
    s.concurrentUsers < FILE_TRANSFER_LIMITS.minUsers ||
    s.concurrentUsers > FILE_TRANSFER_LIMITS.maxUsers
  ) {
    out.users = errs.invalidUsers;
  }
  if (s.reverseModeEnabled && (!Number.isFinite(s.targetMinutes) || s.targetMinutes <= 0)) {
    out.target = errs.invalidTarget;
  }
  return out;
}

export function FileTransferTimeEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase7Bundle(locale).fileTransfer;
  const dir = LOCALES[locale].dir;

  const [mode, setMode] = useState<ViewMode>("single");
  const [scenarioA, setScenarioA] = useState<FileTransferScenarioInput>(() =>
    createDefaultFileTransferScenarioA()
  );
  const [scenarioB, setScenarioB] = useState<FileTransferScenarioInput>(() =>
    createDefaultFileTransferScenarioB()
  );

  const debouncedA = useDebouncedValue(scenarioA, 100);
  const debouncedB = useDebouncedValue(scenarioB, 100);

  const errorsA = useMemo(() => validateScenario(scenarioA, c.errors), [scenarioA, c.errors]);
  const errorsB = useMemo(() => validateScenario(scenarioB, c.errors), [scenarioB, c.errors]);

  const resultA = useMemo(() => calculateFileTransfer(debouncedA), [debouncedA]);
  const resultB = useMemo(() => calculateFileTransfer(debouncedB), [debouncedB]);

  const hasValidA =
    !errorsA.fileSize && !errorsA.fileCount && !errorsA.downloadSpeed && !errorsA.uploadSpeed && resultA.totalTimeSec > 0;
  const hasValidB =
    !errorsB.fileSize && !errorsB.fileCount && !errorsB.downloadSpeed && !errorsB.uploadSpeed && resultB.totalTimeSec > 0;

  const handleCopyAToB = () => setScenarioB({ ...scenarioA });
  const handleReset = () => {
    setScenarioA(createDefaultFileTransferScenarioA());
    setScenarioB(createDefaultFileTransferScenarioB());
  };

  const renderScenarioForm = (
    prefix: string,
    s: FileTransferScenarioInput,
    setS: React.Dispatch<React.SetStateAction<FileTransferScenarioInput>>,
    errs: ValidationErrors
  ) => {
    const unitLabel = (u: FileSizeUnit) => (s.baseMode === "binary" ? BINARY_UNIT_LABEL[u] : u);
    const update = <K extends keyof FileTransferScenarioInput>(
      key: K,
      val: FileTransferScenarioInput[K]
    ) => setS((prev) => ({ ...prev, [key]: val }));

    return (
      <div className="space-y-4">
        {/* File presets */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {c.labels.presetsHeading}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  setS((prev) => ({
                    ...prev,
                    fileSizeValue: p.value,
                    fileSizeUnit: p.unit,
                    fileCount: p.fileCount,
                  }))
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
              >
                {c.presets[p.id]}
              </button>
            ))}
          </div>
        </div>

        {/* Decimal SI vs Binary IEC */}
        <SegmentedControl<SizeBaseMode>
          ariaLabel={c.labels.fileSize}
          compact
          value={s.baseMode}
          onChange={(val) => update("baseMode", val)}
          options={[
            { value: "decimal", label: c.labels.sizeBaseDecimal },
            { value: "binary", label: c.labels.sizeBaseBinary },
          ]}
        />

        {/* File size + unit + count */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <NumberField
              id={`${prefix}-size`}
              label={c.labels.fileSize}
              value={Number.isFinite(s.fileSizeValue) ? String(s.fileSizeValue) : ""}
              min={FILE_TRANSFER_LIMITS.minSize}
              max={FILE_TRANSFER_LIMITS.maxSize}
              step="any"
              onChange={(v) => update("fileSizeValue", v === "" ? NaN : Number(v))}
              error={errs.fileSize}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-3">
            <label
              htmlFor={`${prefix}-size-unit`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              SI / IEC
            </label>
            <select
              id={`${prefix}-size-unit`}
              value={s.fileSizeUnit}
              onChange={(e) => update("fileSizeUnit", e.target.value as FileSizeUnit)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {SIZE_UNITS.map((u) => (
                <option key={u} value={u}>
                  {unitLabel(u)}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-4">
            <NumberField
              id={`${prefix}-count`}
              label={c.labels.fileCount}
              value={Number.isFinite(s.fileCount) ? String(s.fileCount) : ""}
              min={FILE_TRANSFER_LIMITS.minFiles}
              max={FILE_TRANSFER_LIMITS.maxFiles}
              step="1"
              onChange={(v) => update("fileCount", v === "" ? NaN : Number(v))}
              error={errs.fileCount}
            />
          </div>
        </div>

        {/* Operation */}
        <SegmentedControl<TransferOperation>
          ariaLabel={c.labels.operation}
          compact
          value={s.operation}
          onChange={(val) => update("operation", val)}
          options={[
            { value: "download", label: c.operations.download },
            { value: "upload", label: c.operations.upload },
            { value: "both", label: c.operations.both },
          ]}
        />

        {/* Download speed */}
        {(s.operation === "download" || s.operation === "both") && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <NumberField
                id={`${prefix}-dl`}
                label={c.labels.downloadSpeed}
                value={Number.isFinite(s.downloadSpeed) ? String(s.downloadSpeed) : ""}
                min={FILE_TRANSFER_LIMITS.minSpeed}
                max={FILE_TRANSFER_LIMITS.maxSpeed}
                step="any"
                onChange={(v) => update("downloadSpeed", v === "" ? NaN : Number(v))}
                error={errs.downloadSpeed}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-4">
              <label
                htmlFor={`${prefix}-dl-unit`}
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Unit
              </label>
              <select
                id={`${prefix}-dl-unit`}
                value={s.downloadUnit}
                onChange={(e) => update("downloadUnit", e.target.value as SpeedUnit)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                {SPEED_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u === "MBps" ? "MB/s" : u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Upload speed */}
        {(s.operation === "upload" || s.operation === "both") && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <NumberField
                id={`${prefix}-ul`}
                label={c.labels.uploadSpeed}
                value={Number.isFinite(s.uploadSpeed) ? String(s.uploadSpeed) : ""}
                min={FILE_TRANSFER_LIMITS.minSpeed}
                max={FILE_TRANSFER_LIMITS.maxSpeed}
                step="any"
                onChange={(v) => update("uploadSpeed", v === "" ? NaN : Number(v))}
                error={errs.uploadSpeed}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-4">
              <label
                htmlFor={`${prefix}-ul-unit`}
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Unit
              </label>
              <select
                id={`${prefix}-ul-unit`}
                value={s.uploadUnit}
                onChange={(e) => update("uploadUnit", e.target.value as SpeedUnit)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                {SPEED_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u === "MBps" ? "MB/s" : u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Efficiency presets + inputs */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {EFFICIENCY_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => update("efficiencyPct", p.pct)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  Math.abs(s.efficiencyPct - p.pct) < 0.1
                    ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-200"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                }`}
              >
                {c.efficiencyPresets[p.id]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <NumberField
              id={`${prefix}-eff`}
              label={c.labels.efficiency}
              value={Number.isFinite(s.efficiencyPct) ? String(s.efficiencyPct) : ""}
              min={FILE_TRANSFER_LIMITS.minEfficiency}
              max={FILE_TRANSFER_LIMITS.maxEfficiency}
              step="1"
              suffix="%"
              onChange={(v) => update("efficiencyPct", v === "" ? NaN : Number(v))}
              error={errs.efficiency}
            />
            <NumberField
              id={`${prefix}-lat`}
              label={c.labels.perFileLatency}
              value={Number.isFinite(s.perFileLatencySec) ? String(s.perFileLatencySec) : ""}
              min={FILE_TRANSFER_LIMITS.minLatencySec}
              max={FILE_TRANSFER_LIMITS.maxLatencySec}
              step="0.1"
              suffix={c.labels.secUnit}
              onChange={(v) => update("perFileLatencySec", v === "" ? NaN : Number(v))}
              error={errs.latency}
            />
            <NumberField
              id={`${prefix}-users`}
              label={c.labels.concurrentUsers}
              value={Number.isFinite(s.concurrentUsers) ? String(s.concurrentUsers) : ""}
              min={FILE_TRANSFER_LIMITS.minUsers}
              max={FILE_TRANSFER_LIMITS.maxUsers}
              step="1"
              onChange={(v) => update("concurrentUsers", v === "" ? NaN : Number(v))}
              error={errs.users}
            />
          </div>
        </div>

        {/* Reverse mode toggle */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={s.reverseModeEnabled}
              onChange={(e) => update("reverseModeEnabled", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
            />
            <span>{c.labels.reverseMode}</span>
          </label>
          {s.reverseModeEnabled && (
            <NumberField
              id={`${prefix}-target`}
              label={c.labels.targetMinutes}
              value={Number.isFinite(s.targetMinutes) ? String(s.targetMinutes) : ""}
              min={0.1}
              max={525600}
              step="any"
              suffix={c.labels.minUnit}
              onChange={(v) => update("targetMinutes", v === "" ? NaN : Number(v))}
              error={errs.target}
            />
          )}
        </div>
      </div>
    );
  };

  // Charts data
  const progressSeries = useMemo(() => {
    if (!hasValidA) return [];
    const list = [
      {
        id: "A",
        label: c.shared.aLabel,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.progressSeries.map((p) => ({ x: p.timeSec, y: p.pct })),
      },
    ];
    if (mode === "compare" && hasValidB) {
      list.push({
        id: "B",
        label: c.shared.bLabel,
        color: "#0ea5e9",
        fillColor: "#0ea5e9",
        dashed: true,
        points: resultB.progressSeries.map((p) => ({ x: p.timeSec, y: p.pct })),
      } as (typeof list)[number] & { dashed?: boolean });
    }
    return list;
  }, [hasValidA, hasValidB, mode, resultA.progressSeries, resultB.progressSeries, c.shared.aLabel, c.shared.bLabel]);

  const progressMarkers: ChartMarker[] = useMemo(() => {
    if (!hasValidA) return [];
    return resultA.milestones.map((m) => ({
      x: m.timeSec,
      y: m.pct,
      color: "#f59e0b",
      label: `${m.pct}% — ${formatDurationDHMS(m.timeSec)}`,
    }));
  }, [hasValidA, resultA.milestones]);

  const speedBarItems = useMemo(() => {
    if (!hasValidA) return [];
    return resultA.speedComparisons.map((sp) => {
      const bMatch =
        mode === "compare" && hasValidB
          ? resultB.speedComparisons.find((bp) => Math.abs(bp.speedMbps - sp.speedMbps) < 0.5)
          : undefined;
      return {
        label: `${sp.speedMbps}`,
        valueA: sp.timeSeconds,
        valueB: bMatch ? bMatch.timeSeconds : mode === "single" && sp.isUserSpeed ? sp.timeSeconds : undefined,
        sublabel: sp.isUserSpeed ? c.charts.yourSpeedTag : "Mbps",
      };
    });
  }, [hasValidA, hasValidB, mode, resultA.speedComparisons, resultB.speedComparisons, c.charts.yourSpeedTag]);

  const primaryEffMbpsA =
    debouncedA.operation === "upload" ? resultA.effectiveUploadMbps : resultA.effectiveDownloadMbps;
  const primaryEffMBpsA =
    debouncedA.operation === "upload" ? resultA.effectiveUploadMBps : resultA.effectiveDownloadMBps;
  const primaryEffMbpsB =
    debouncedB.operation === "upload" ? resultB.effectiveUploadMbps : resultB.effectiveDownloadMbps;

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "time",
        label: c.outputs.realisticTime,
        displayA: formatDurationDHMS(resultA.totalTimeSec),
        displayB: formatDurationDHMS(resultB.totalTimeSec),
        valueA: resultA.totalTimeSec,
        valueB: resultB.totalTimeSec,
        formatDelta: (d) => `${d < 0 ? "-" : ""}${formatDurationDHMS(Math.abs(d))}`,
        betterWhen: "lower",
      },
      {
        key: "throughput",
        label: c.outputs.effectiveThroughput,
        displayA: `${fmtNum(primaryEffMbpsA, locale, 1)} Mbps`,
        displayB: `${fmtNum(primaryEffMbpsB, locale, 1)} Mbps`,
        valueA: primaryEffMbpsA,
        valueB: primaryEffMbpsB,
        formatDelta: (d) => `${d.toFixed(1)} Mbps`,
        betterWhen: "higher",
      },
      {
        key: "perMin",
        label: c.outputs.dataPerMinute,
        displayA: `${fmtNum(resultA.dataPerMinuteMB, locale, 1)} MB`,
        displayB: `${fmtNum(resultB.dataPerMinuteMB, locale, 1)} MB`,
        valueA: resultA.dataPerMinuteMB,
        valueB: resultB.dataPerMinuteMB,
        formatDelta: (d) => `${d.toFixed(1)} MB`,
        betterWhen: "higher",
      },
      {
        key: "overhead",
        label: c.outputs.overheadLost,
        displayA: formatDurationDHMS(resultA.overheadLostSec),
        displayB: formatDurationDHMS(resultB.overheadLostSec),
        valueA: resultA.overheadLostSec,
        valueB: resultB.overheadLostSec,
        formatDelta: (d) => `${d < 0 ? "-" : ""}${formatDurationDHMS(Math.abs(d))}`,
        betterWhen: "lower",
      },
    ],
    [c.outputs, resultA, resultB, primaryEffMbpsA, primaryEffMbpsB, locale]
  );

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [c.csv.sectionMeta, c.heading],
      [],
      [c.csv.sectionInputs, c.csv.colValueA, c.csv.colValueB],
      [c.labels.fileSize, `${scenarioA.fileSizeValue} ${scenarioA.fileSizeUnit}`, `${scenarioB.fileSizeValue} ${scenarioB.fileSizeUnit}`],
      [c.labels.sizeBaseDecimal, scenarioA.baseMode, scenarioB.baseMode],
      [c.labels.fileCount, scenarioA.fileCount, scenarioB.fileCount],
      [c.labels.operation, scenarioA.operation, scenarioB.operation],
      [c.labels.downloadSpeed, `${scenarioA.downloadSpeed} ${scenarioA.downloadUnit}`, `${scenarioB.downloadSpeed} ${scenarioB.downloadUnit}`],
      [c.labels.uploadSpeed, `${scenarioA.uploadSpeed} ${scenarioA.uploadUnit}`, `${scenarioB.uploadSpeed} ${scenarioB.uploadUnit}`],
      [c.labels.efficiency, csvNum(scenarioA.efficiencyPct, 1), csvNum(scenarioB.efficiencyPct, 1)],
      [c.labels.perFileLatency, csvNum(scenarioA.perFileLatencySec, 2), csvNum(scenarioB.perFileLatencySec, 2)],
      [c.labels.concurrentUsers, scenarioA.concurrentUsers, scenarioB.concurrentUsers],
      [],
      [c.csv.sectionSummary, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
      [c.outputs.realisticTime, formatDurationDHMS(resultA.totalTimeSec), formatDurationDHMS(resultB.totalTimeSec), csvNum(resultB.totalTimeSec - resultA.totalTimeSec, 2)],
      [c.outputs.totalSeconds, csvNum(resultA.totalTimeSec, 2), csvNum(resultB.totalTimeSec, 2), csvNum(resultB.totalTimeSec - resultA.totalTimeSec, 2)],
      [c.outputs.theoreticalTime, csvNum(resultA.theoreticalTimeSec, 2), csvNum(resultB.theoreticalTimeSec, 2), csvNum(resultB.theoreticalTimeSec - resultA.theoreticalTimeSec, 2)],
      [c.outputs.overheadLost, csvNum(resultA.overheadLostSec, 2), csvNum(resultB.overheadLostSec, 2), csvNum(resultB.overheadLostSec - resultA.overheadLostSec, 2)],
      [c.outputs.effectiveThroughput, csvNum(primaryEffMbpsA, 2), csvNum(primaryEffMbpsB, 2), csvNum(primaryEffMbpsB - primaryEffMbpsA, 2)],
      [c.outputs.dataPerMinute, csvNum(resultA.dataPerMinuteMB, 2), csvNum(resultB.dataPerMinuteMB, 2), csvNum(resultB.dataPerMinuteMB - resultA.dataPerMinuteMB, 2)],
      [c.outputs.dataPerHour, csvNum(resultA.dataPerHourGB, 3), csvNum(resultB.dataPerHourGB, 3), csvNum(resultB.dataPerHourGB - resultA.dataPerHourGB, 3)],
      [],
      [c.csv.sectionProgress, c.csv.colPct, c.csv.colTimeSecA, c.csv.colTimeSecB],
      ...resultA.progressSeries.map((pt, i) => [
        "",
        csvNum(pt.pct, 0),
        csvNum(pt.timeSec, 2),
        csvNum(resultB.progressSeries[i]?.timeSec, 2),
      ]),
      [],
      [c.csv.sectionSpeeds, c.csv.colSpeedMbps, c.csv.colTimeSecA, c.csv.colUserFlag],
      ...resultA.speedComparisons.map((sp) => [
        "",
        csvNum(sp.speedMbps, 1),
        csvNum(sp.timeSeconds, 2),
        sp.isUserSpeed ? "1" : "0",
      ]),
    ];
    return rows;
  };

  const resultsPanel = (
    <div className="space-y-4">
      {/* Primary KPI cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ResultCard
          label={c.outputs.realisticTime}
          value={hasValidA ? formatDurationDHMS(resultA.totalTimeSec) : "—"}
          subtext={
            hasValidA
              ? `${c.outputs.totalSeconds}: ${fmtNum(resultA.totalTimeSec, locale, 1)} ${c.labels.secUnit}`
              : undefined
          }
          highlight
        />
        <ResultCard
          label={c.outputs.effectiveThroughput}
          value={hasValidA ? `${fmtNum(primaryEffMBpsA, locale, 2)} MB/s` : "—"}
          subtext={hasValidA ? `${fmtNum(primaryEffMbpsA, locale, 1)} Mbps` : undefined}
          tone="sky"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <ResultCard
          label={c.outputs.theoreticalTime}
          value={hasValidA ? formatDurationDHMS(resultA.theoreticalTimeSec) : "—"}
        />
        <ResultCard
          label={c.outputs.overheadLost}
          value={hasValidA ? formatDurationDHMS(resultA.overheadLostSec) : "—"}
          tone="amber"
        />
        <ResultCard
          label={c.outputs.totalData}
          value={hasValidA ? `${fmtNum(resultA.totalDecimalGB, locale, 2)} GB` : "—"}
          subtext={hasValidA ? `${fmtNum(resultA.totalDecimalMB, locale, 1)} MB` : undefined}
        />
        <ResultCard
          label={c.outputs.dataPerMinute}
          value={hasValidA ? `${fmtNum(resultA.dataPerMinuteMB, locale, 1)} MB` : "—"}
        />
        <ResultCard
          label={c.outputs.dataPerHour}
          value={hasValidA ? `${fmtNum(resultA.dataPerHourGB, locale, 2)} GB` : "—"}
        />
        {debouncedA.operation === "both" ? (
          <ResultCard
            label={`${c.outputs.downloadTime} / ${c.outputs.uploadTime}`}
            value={
              hasValidA
                ? `${formatDurationDHMS(resultA.downloadTimeSec)} / ${formatDurationDHMS(resultA.uploadTimeSec)}`
                : "—"
            }
          />
        ) : (
          <ResultCard
            label={c.outputs.requiredSpeed}
            value={
              hasValidA && debouncedA.reverseModeEnabled
                ? `${fmtNum(resultA.requiredMbpsForTarget, locale, 1)} Mbps`
                : "—"
            }
            tone={debouncedA.reverseModeEnabled ? "emerald" : "default"}
          />
        )}
      </div>

      {/* 8x Rule & Estimate note */}
      <div className="space-y-2">
        <p className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
          {c.bitsVsBytesNote}
        </p>
        <p className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-400">
          {c.estimateNote}
        </p>
      </div>

      {/* Live SVG Charts */}
      <LiveLineChart
        title={c.charts.progressTitle}
        ariaLabel={c.charts.progressAria}
        series={progressSeries}
        xLabel={c.charts.progressX}
        yLabel={c.charts.progressY}
        xFormat={(x) => `${Math.round(x)}${c.labels.secUnit}`}
        yFormat={(y) => `${Math.round(y)}%`}
        markers={progressMarkers}
        yMaxOverride={100}
        emptyLabel={c.charts.emptyChart}
      />

      <LiveBarChart
        title={c.charts.speedTitle}
        ariaLabel={c.charts.speedAria}
        items={speedBarItems}
        labelA={c.shared.aLabel}
        labelB={mode === "compare" ? c.shared.bLabel : c.charts.yourSpeedTag}
        yFormat={(v) => formatDurationDHMS(v)}
        emptyLabel={c.charts.emptyChart}
      />
    </div>
  );

  return (
    <CalculatorShell
      dir={dir}
      badge={c.badge}
      title={c.heading}
      subtitle={c.subtitle}
      actions={
        <>
          <SegmentedControl<ViewMode>
            ariaLabel={c.shared.compareTitle}
            compact
            value={mode}
            onChange={setMode}
            options={[
              { value: "single", label: c.labels.singleMode },
              { value: "compare", label: c.labels.compareMode },
            ]}
          />
          <CsvExportButton
            label={c.shared.exportCsv}
            slug="file-download-upload-time-calculator"
            getRows={getCsvRows}
          />
          <ShareButton
            label={c.shared.share}
            copiedLabel={c.shared.copied}
            shareTitle={c.heading}
          />
        </>
      }
      inputsPanel={renderScenarioForm("ft-a", scenarioA, setScenarioA, errorsA)}
      resultsPanel={resultsPanel}
      footerSlot={
        mode === "compare" ? (
          <ScenarioCompare
            title={c.shared.compareTitle}
            labelA={c.shared.aLabel}
            labelB={c.shared.bLabel}
            copyAToBLabel={c.shared.copyAToB}
            resetLabel={c.shared.reset}
            onCopyAToB={handleCopyAToB}
            onReset={handleReset}
            panelA={
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {formatDurationDHMS(resultA.totalTimeSec)}
                </div>
                <div>
                  <bdi dir="ltr">{`${scenarioA.fileSizeValue} ${scenarioA.fileSizeUnit} × ${scenarioA.fileCount} @ ${scenarioA.downloadSpeed} ${scenarioA.downloadUnit} (${scenarioA.efficiencyPct}%)`}</bdi>
                </div>
              </div>
            }
            panelB={renderScenarioForm("ft-b", scenarioB, setScenarioB, errorsB)}
            deltaTitle={c.shared.deltaTitle}
            metricColLabel={c.shared.metricCol}
            deltaColLabel={c.shared.deltaCol}
            pctColLabel={c.shared.pctCol}
            statusColLabel={c.shared.statusCol}
            betterLabel={c.shared.better}
            worseLabel={c.shared.worse}
            sameLabel={c.shared.same}
            rows={deltaRows}
          />
        ) : undefined
      }
    />
  );
}
