"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase1Bundle } from "@/i18n/expansion/modern1";
import {
  BMI_THRESHOLDS,
  cmToFtIn,
  kgToLb,
  type BmiStandardId,
  type SexOption,
  type UnitSystem,
} from "@/lib/expansion/bmiScreeningConfig";
import {
  calculateBmiScreening,
  createDefaultBmiScenarioA,
  createDefaultBmiScenarioB,
  type BmiScreeningInput,
  type BmiScreeningResult,
} from "@/lib/expansion/bmiScreeningMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface BmiScreeningEnhancedProps {
  locale: LocaleCode;
}

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 dark:border-slate-700 dark:bg-[#08111a] dark:text-white";
const LABEL_CLS = "mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300";

function BmiInputFields({
  idPrefix,
  value,
  onChange,
  copy,
}: {
  idPrefix: string;
  value: BmiScreeningInput;
  onChange: (next: BmiScreeningInput) => void;
  copy: ReturnType<typeof getModernPhase1Bundle>["bmi"];
}) {
  const switchUnit = (unitSystem: UnitSystem) => {
    if (unitSystem === value.unitSystem) return;
    if (unitSystem === "imperial") {
      const { ft, inches } = cmToFtIn(value.heightCm);
      onChange({
        ...value,
        unitSystem,
        heightFt: ft,
        heightIn: inches,
        weightLb: Math.round(kgToLb(value.weightKg) * 10) / 10,
        waistIn: Math.round((value.waistCm / 2.54) * 10) / 10,
        hipIn: Math.round((value.hipCm / 2.54) * 10) / 10,
      });
    } else {
      const cm = Math.round(((value.heightFt * 12 + value.heightIn) * 2.54) * 10) / 10;
      const kg = Math.round(value.weightLb * 0.45359237 * 10) / 10;
      onChange({
        ...value,
        unitSystem,
        heightCm: cm,
        weightKg: kg,
        waistCm: Math.round(value.waistIn * 2.54 * 10) / 10,
        hipCm: Math.round(value.hipIn * 2.54 * 10) / 10,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-unit`} className={LABEL_CLS}>
            {copy.labels.unitSystem}
          </label>
          <select
            id={`${idPrefix}-unit`}
            value={value.unitSystem}
            onChange={(e) => switchUnit(e.target.value as UnitSystem)}
            className={INPUT_CLS}
          >
            <option value="metric">{copy.units.metric}</option>
            <option value="imperial">{copy.units.imperial}</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${idPrefix}-standard`} className={LABEL_CLS}>
            {copy.labels.standard}
          </label>
          <select
            id={`${idPrefix}-standard`}
            value={value.standard}
            onChange={(e) => onChange({ ...value, standard: e.target.value as BmiStandardId })}
            className={INPUT_CLS}
          >
            <option value="who">{copy.standards.who}</option>
            <option value="asian">{copy.standards.asian}</option>
          </select>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {copy.labels.standardTip}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {value.unitSystem === "metric" ? (
          <>
            <div>
              <label htmlFor={`${idPrefix}-hcm`} className={LABEL_CLS}>
                {copy.labels.heightCm}
              </label>
              <input
                id={`${idPrefix}-hcm`}
                type="number"
                step="0.5"
                min="0"
                value={value.heightCm}
                onChange={(e) => onChange({ ...value, heightCm: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-wkg`} className={LABEL_CLS}>
                {copy.labels.weightKg}
              </label>
              <input
                id={`${idPrefix}-wkg`}
                type="number"
                step="0.1"
                min="0"
                value={value.weightKg}
                onChange={(e) => onChange({ ...value, weightKg: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor={`${idPrefix}-hft`} className={LABEL_CLS}>
                  {copy.labels.heightFt}
                </label>
                <input
                  id={`${idPrefix}-hft`}
                  type="number"
                  step="1"
                  min="0"
                  value={value.heightFt}
                  onChange={(e) => onChange({ ...value, heightFt: Number(e.target.value) })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor={`${idPrefix}-hin`} className={LABEL_CLS}>
                  {copy.labels.heightIn}
                </label>
                <input
                  id={`${idPrefix}-hin`}
                  type="number"
                  step="0.5"
                  min="0"
                  max="11.9"
                  value={value.heightIn}
                  onChange={(e) => onChange({ ...value, heightIn: Number(e.target.value) })}
                  className={INPUT_CLS}
                />
              </div>
            </div>
            <div>
              <label htmlFor={`${idPrefix}-wlb`} className={LABEL_CLS}>
                {copy.labels.weightLb}
              </label>
              <input
                id={`${idPrefix}-wlb`}
                type="number"
                step="0.5"
                min="0"
                value={value.weightLb}
                onChange={(e) => onChange({ ...value, weightLb: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor={`${idPrefix}-age`} className={LABEL_CLS}>
            {copy.labels.age}
          </label>
          <input
            id={`${idPrefix}-age`}
            type="number"
            step="1"
            min="2"
            max="120"
            value={value.age}
            onChange={(e) => onChange({ ...value, age: Number(e.target.value) })}
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-sex`} className={LABEL_CLS}>
            {copy.labels.sex}
          </label>
          <select
            id={`${idPrefix}-sex`}
            value={value.sex}
            onChange={(e) => onChange({ ...value, sex: e.target.value as SexOption })}
            className={INPUT_CLS}
          >
            <option value="male">{copy.sexOptions.male}</option>
            <option value="female">{copy.sexOptions.female}</option>
            <option value="unspecified">{copy.sexOptions.unspecified}</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <div className="mb-2.5 text-xs font-bold text-slate-800 dark:text-slate-200">
          {copy.labels.optionalHeading}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {value.unitSystem === "metric" ? (
            <>
              <div>
                <label htmlFor={`${idPrefix}-waist`} className={LABEL_CLS}>
                  {copy.labels.waistCm}
                </label>
                <input
                  id={`${idPrefix}-waist`}
                  type="number"
                  step="0.5"
                  min="0"
                  value={value.waistCm}
                  onChange={(e) => onChange({ ...value, waistCm: Number(e.target.value) })}
                  className={INPUT_CLS}
                />
                <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  {copy.labels.waistTip}
                </p>
              </div>
              <div>
                <label htmlFor={`${idPrefix}-hip`} className={LABEL_CLS}>
                  {copy.labels.hipCm}
                </label>
                <input
                  id={`${idPrefix}-hip`}
                  type="number"
                  step="0.5"
                  min="0"
                  value={value.hipCm}
                  onChange={(e) => onChange({ ...value, hipCm: Number(e.target.value) })}
                  className={INPUT_CLS}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label htmlFor={`${idPrefix}-waistin`} className={LABEL_CLS}>
                  {copy.labels.waistIn}
                </label>
                <input
                  id={`${idPrefix}-waistin`}
                  type="number"
                  step="0.5"
                  min="0"
                  value={value.waistIn}
                  onChange={(e) => onChange({ ...value, waistIn: Number(e.target.value) })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor={`${idPrefix}-hipin`} className={LABEL_CLS}>
                  {copy.labels.hipIn}
                </label>
                <input
                  id={`${idPrefix}-hipin`}
                  type="number"
                  step="0.5"
                  min="0"
                  value={value.hipIn}
                  onChange={(e) => onChange({ ...value, hipIn: Number(e.target.value) })}
                  className={INPUT_CLS}
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor={`${idPrefix}-bf`} className={LABEL_CLS}>
              {copy.labels.bodyFatPct}
            </label>
            <input
              id={`${idPrefix}-bf`}
              type="number"
              step="0.5"
              min="0"
              max="75"
              value={value.bodyFatPct}
              onChange={(e) => onChange({ ...value, bodyFatPct: Number(e.target.value) })}
              className={INPUT_CLS}
            />
            <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
              {copy.labels.bodyFatHint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getCategoryBadgeTone(category: BmiScreeningResult["category"]) {
  switch (category) {
    case "underweight":
      return "bg-sky-500/15 text-sky-800 dark:text-sky-300";
    case "normal":
      return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
    case "overweight":
      return "bg-amber-500/15 text-amber-800 dark:text-amber-300";
    default:
      return "bg-rose-500/15 text-rose-800 dark:text-rose-300";
  }
}

export function BmiScreeningEnhanced({ locale }: BmiScreeningEnhancedProps) {
  const copy = getModernPhase1Bundle(locale).bmi;
  const [mode, setMode] = useState<"single" | "compare">("single");
  const [inputA, setInputA] = useState<BmiScreeningInput>(() => createDefaultBmiScenarioA());
  const [inputB, setInputB] = useState<BmiScreeningInput>(() => createDefaultBmiScenarioB());
  const [debouncedA, setDebouncedA] = useState<BmiScreeningInput>(inputA);
  const [debouncedB, setDebouncedB] = useState<BmiScreeningInput>(inputB);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedA(inputA), 100);
    return () => clearTimeout(t);
  }, [inputA]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedB(inputB), 100);
    return () => clearTimeout(t);
  }, [inputB]);

  const resA = useMemo(() => calculateBmiScreening(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateBmiScreening(debouncedB), [debouncedB]);

  const weightUnit = debouncedA.unitSystem === "metric" ? "kg" : "lb";

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("heightCm", String(resA.heightCmNormalized));
    url.searchParams.set("weightKg", String(resA.weightKgNormalized));
    url.searchParams.set("standard", inputA.standard);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url.toString()).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionMeta, "Functivo BMI & Adiposity Screening", new Date().toISOString().slice(0, 10)],
      [copy.labels.standard, copy.standards[inputA.standard], mode === "compare" ? copy.standards[inputB.standard] : ""],
      [],
      [copy.csv.sectionSummary, copy.csv.colField, copy.csv.colValueA, ...(mode === "compare" ? [copy.csv.colValueB, copy.csv.colDelta] : [])],
      [
        "",
        copy.outputs.bmiClassic,
        csvNum(resA.bmiClassic, 1),
        ...(mode === "compare" ? [csvNum(resB.bmiClassic, 1), csvNum(resB.bmiClassic - resA.bmiClassic, 1)] : []),
      ],
      [
        "",
        copy.outputs.bmiTrefethen,
        csvNum(resA.bmiTrefethen, 1),
        ...(mode === "compare" ? [csvNum(resB.bmiTrefethen, 1), csvNum(resB.bmiTrefethen - resA.bmiTrefethen, 1)] : []),
      ],
      [
        "",
        copy.outputs.category,
        copy.categories[resA.category],
        ...(mode === "compare" ? [copy.categories[resB.category], ""] : []),
      ],
      [
        "",
        `${copy.outputs.healthyRange} (kg)`,
        `${csvNum(resA.healthyMinKg, 1)}–${csvNum(resA.healthyMaxKg, 1)}`,
        ...(mode === "compare" ? [`${csvNum(resB.healthyMinKg, 1)}–${csvNum(resB.healthyMaxKg, 1)}`, ""] : []),
      ],
      [
        "",
        copy.outputs.whtr,
        resA.whtr !== null ? csvNum(resA.whtr, 2) : "",
        ...(mode === "compare" ? [resB.whtr !== null ? csvNum(resB.whtr, 2) : "", resA.whtr !== null && resB.whtr !== null ? csvNum(resB.whtr - resA.whtr, 2) : ""] : []),
      ],
      [
        "",
        copy.outputs.whr,
        resA.whr !== null ? csvNum(resA.whr, 2) : "",
        ...(mode === "compare" ? [resB.whr !== null ? csvNum(resB.whr, 2) : "", resA.whr !== null && resB.whr !== null ? csvNum(resB.whr - resA.whr, 2) : ""] : []),
      ],
      [
        "",
        copy.outputs.flaggedCountLabel,
        resA.flaggedCount,
        ...(mode === "compare" ? [resB.flaggedCount, resB.flaggedCount - resA.flaggedCount] : []),
      ],
    ];
    return rows;
  };

  const tA = BMI_THRESHOLDS[debouncedA.standard];
  const barItems = useMemo(
    () => [
      { label: copy.categories.underweight, valueA: tA.underweight, valueB: mode === "compare" ? BMI_THRESHOLDS[debouncedB.standard].underweight : undefined },
      { label: copy.categories.normal, valueA: tA.normalMax, valueB: mode === "compare" ? BMI_THRESHOLDS[debouncedB.standard].normalMax : undefined },
      { label: copy.categories.overweight, valueA: tA.overweightMax, valueB: mode === "compare" ? BMI_THRESHOLDS[debouncedB.standard].overweightMax : undefined },
      { label: copy.outputs.bmiClassic, valueA: resA.bmiClassic, valueB: mode === "compare" ? resB.bmiClassic : undefined },
    ],
    [copy, tA, debouncedB.standard, mode, resA.bmiClassic, resB.bmiClassic]
  );

  const deltaRows: DeltaRow[] = [
    {
      key: "bmi",
      label: copy.outputs.bmiClassic,
      displayA: `${resA.bmiClassic.toFixed(1)}`,
      displayB: `${resB.bmiClassic.toFixed(1)}`,
      valueA: resA.bmiClassic,
      valueB: resB.bmiClassic,
      formatDelta: (d) => d.toFixed(1),
      betterWhen: "neutral",
    },
    {
      key: "trefethen",
      label: copy.outputs.bmiTrefethen,
      displayA: `${resA.bmiTrefethen.toFixed(1)}`,
      displayB: `${resB.bmiTrefethen.toFixed(1)}`,
      valueA: resA.bmiTrefethen,
      valueB: resB.bmiTrefethen,
      formatDelta: (d) => d.toFixed(1),
      betterWhen: "neutral",
    },
    {
      key: "whtr",
      label: copy.outputs.whtr,
      displayA: resA.whtr !== null ? resA.whtr.toFixed(2) : "—",
      displayB: resB.whtr !== null ? resB.whtr.toFixed(2) : "—",
      valueA: resA.whtr ?? 0,
      valueB: resB.whtr ?? 0,
      formatDelta: (d) => d.toFixed(2),
      betterWhen: "lower",
    },
    {
      key: "flags",
      label: copy.outputs.flaggedCountLabel,
      displayA: String(resA.flaggedCount),
      displayB: String(resB.flaggedCount),
      valueA: resA.flaggedCount,
      valueB: resB.flaggedCount,
      formatDelta: (d) => String(Math.round(d)),
      betterWhen: "lower",
    },
  ];

  const weightDeltaDisplay =
    debouncedA.unitSystem === "metric"
      ? `${Math.abs(resA.weightDeltaToHealthyKg).toFixed(1)} kg`
      : `${Math.abs(kgToLb(Math.abs(resA.weightDeltaToHealthyKg))).toFixed(1)} lb`;

  const currentWeightDisplay =
    debouncedA.unitSystem === "metric" ? debouncedA.weightKg : debouncedA.weightLb;

  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-[#08111a]">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === "single"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {copy.labels.singleMode}
          </button>
          <button
            type="button"
            onClick={() => setMode("compare")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === "compare"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {copy.labels.compareMode}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copied ? copy.labels.copied : copy.labels.copyLink}
          </button>
          <CsvExportButton
            label={copy.shared.exportCsv}
            slug="bmi-body-fat"
            getRows={getCsvRows}
          />
        </div>
      </div>

      {resA.isMinor && (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/60 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
        >
          {copy.minorNotice}
        </div>
      )}

      {!resA.isValid && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/60 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
        >
          {resA.errors.map((e) => copy.errors[e as keyof typeof copy.errors]).join(" ")}
        </div>
      )}

      {(resA.warnings.extremeHeight || resA.warnings.extremeWeight) && (
        <div className="rounded-xl border border-sky-400/50 bg-sky-50 px-4 py-2.5 text-xs text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-200">
          {resA.warnings.extremeHeight && <div>{copy.warnings.extremeHeight}</div>}
          {resA.warnings.extremeWeight && <div>{copy.warnings.extremeWeight}</div>}
        </div>
      )}

      {mode === "single" ? (
        <BmiInputFields idPrefix="bmi-a" value={inputA} onChange={setInputA} copy={copy} />
      ) : (
        <ScenarioCompare
          title={copy.labels.compareMode}
          labelA={copy.shared.scenarioA}
          labelB={copy.shared.scenarioB}
          copyAToBLabel={copy.shared.copyAToB}
          resetLabel={copy.shared.reset}
          onCopyAToB={() => setInputB({ ...inputA })}
          onReset={() => {
            setInputA(createDefaultBmiScenarioA());
            setInputB(createDefaultBmiScenarioB());
          }}
          panelA={<BmiInputFields idPrefix="bmi-cmp-a" value={inputA} onChange={setInputA} copy={copy} />}
          panelB={<BmiInputFields idPrefix="bmi-cmp-b" value={inputB} onChange={setInputB} copy={copy} />}
          deltaTitle={copy.shared.deltaTitle}
          metricColLabel={copy.shared.metricCol}
          deltaColLabel={copy.shared.deltaCol}
          pctColLabel={copy.shared.pctCol}
          statusColLabel={copy.shared.statusCol}
          betterLabel={copy.shared.better}
          worseLabel={copy.shared.worse}
          sameLabel={copy.shared.same}
          rows={deltaRows}
        />
      )}

      {resA.isValid && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {copy.outputs.bmiClassic}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <bdi dir="ltr" className="text-3xl font-extrabold text-slate-950 tabular-nums dark:text-white">
                  {resA.bmiClassic.toFixed(1)}
                </bdi>
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${getCategoryBadgeTone(resA.category)}`}>
                  {copy.categories[resA.category]}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {copy.standards[debouncedA.standard]}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {copy.outputs.bmiTrefethen}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <bdi dir="ltr" className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                  {resA.bmiTrefethen.toFixed(1)}
                </bdi>
                <bdi dir="ltr" className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                  ({resA.trefethenDelta >= 0 ? "+" : ""}
                  {resA.trefethenDelta.toFixed(1)})
                </bdi>
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {copy.labels.trefethenTip}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {copy.outputs.healthyRange}
              </div>
              <div className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                <bdi dir="ltr">
                  {`${resA.healthyMinDisplay.toFixed(1)}–${resA.healthyMaxDisplay.toFixed(1)} ${weightUnit}`}
                </bdi>
              </div>
              <div className="mt-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {resA.weightDeltaToHealthyKg === 0 ? (
                  copy.outputs.inHealthyRange
                ) : resA.weightDeltaToHealthyKg > 0 ? (
                  <>
                    {copy.outputs.weightToLose}: <bdi dir="ltr">{weightDeltaDisplay}</bdi>
                  </>
                ) : (
                  <>
                    {copy.outputs.weightToGain}: <bdi dir="ltr">{weightDeltaDisplay}</bdi>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {copy.outputs.whtr}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                <bdi dir="ltr">{resA.whtr !== null ? resA.whtr.toFixed(2) : "—"}</bdi>
              </div>
              <div className="mt-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {resA.whtr === null
                  ? copy.outputs.notProvided
                  : resA.whtrElevated
                    ? copy.outputs.whtrFlagHigh
                    : copy.outputs.whtrFlagOk}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#08111a]/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {copy.outputs.screeningTitle}
              </h3>
              <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {copy.outputs.flaggedCountLabel}: <bdi dir="ltr">{resA.flaggedCount}</bdi>
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-300">
              {copy.screeningLabels[resA.screeningSummary]}
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-[11px]">
              {resA.waistElevated !== null && (
                <span
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    resA.waistElevated
                      ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                  }`}
                >
                  {resA.waistElevated ? copy.outputs.waistFlagHigh : copy.outputs.waistFlagOk}
                </span>
              )}
              {resA.whr !== null && (
                <span
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    resA.whrElevated
                      ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                  }`}
                >
                  {copy.outputs.whr}: <bdi dir="ltr">{resA.whr.toFixed(2)}</bdi>{" "}
                  ({resA.whrElevated ? copy.outputs.whrFlagHigh : copy.outputs.whrFlagOk})
                </span>
              )}
              {resA.bodyFatProvided && (
                <span className="rounded-md bg-sky-500/15 px-2.5 py-1 font-semibold text-sky-800 dark:text-sky-300">
                  {copy.outputs.bodyFatLabel}: <bdi dir="ltr">{resA.bodyFatPct.toFixed(1)}%</bdi>
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <LiveLineChart
              title={copy.charts.curveTitle}
              ariaLabel={copy.charts.curveAria}
              series={[
                {
                  id: "bmi-a",
                  label: mode === "compare" ? copy.shared.scenarioA : copy.outputs.bmiClassic,
                  color: "#f59e0b",
                  fillColor: "#f59e0b",
                  points: resA.curve.map((pt) => ({ x: pt.weightDisplay, y: pt.bmi })),
                },
                ...(mode === "compare"
                  ? [
                      {
                        id: "bmi-b",
                        label: copy.shared.scenarioB,
                        color: "#0ea5e9",
                        dashed: true,
                        points: resB.curve.map((pt) => ({ x: pt.weightDisplay, y: pt.bmi })),
                      },
                    ]
                  : []),
              ]}
              xLabel={`${copy.charts.curveX} (${weightUnit})`}
              yLabel={copy.charts.curveY}
              xFormat={(x) => `${x.toFixed(0)}`}
              yFormat={(y) => `${y.toFixed(1)}`}
              referenceHLines={[
                { y: tA.normalMax, label: copy.charts.healthyThreshold, color: "#10b981", dashed: true },
                { y: 30, label: copy.charts.overweightThreshold, color: "#ef4444", dashed: true },
              ]}
              markers={[
                {
                  x: currentWeightDisplay,
                  y: resA.bmiClassic,
                  color: "#f59e0b",
                  label: `${copy.charts.currentPoint}: ${resA.bmiClassic.toFixed(1)}`,
                },
              ]}
              emptyLabel={copy.charts.emptyChart}
            />

            <div className="space-y-4">
              <LiveBarChart
                title={copy.charts.gaugeTitle}
                ariaLabel={copy.charts.gaugeAria}
                items={barItems}
                labelA={mode === "compare" ? copy.shared.scenarioA : copy.standards[debouncedA.standard]}
                labelB={mode === "compare" ? copy.shared.scenarioB : undefined}
                yFormat={(v) => v.toFixed(1)}
                emptyLabel={copy.charts.emptyChart}
              />

              {resA.bodyFatProvided && (
                <DonutChart
                  segments={[
                    {
                      label: copy.outputs.bodyFatLabel,
                      value: resA.bodyFatPct,
                      displayValue: `${resA.bodyFatPct.toFixed(1)}%`,
                      color: "#f59e0b",
                    },
                    {
                      label: copy.categories.normal,
                      value: Math.max(0, 100 - resA.bodyFatPct),
                      displayValue: `${(100 - resA.bodyFatPct).toFixed(1)}%`,
                      color: "#10b981",
                    },
                  ]}
                  centerLabel={copy.charts.donutCenter}
                  centerValue={`${resA.bodyFatPct.toFixed(1)}%`}
                  ariaLabel={copy.charts.donutAria}
                />
              )}
            </div>
          </div>
        </>
      )}

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-400">
        {copy.disclaimerNote}
      </p>
    </section>
  );
}
