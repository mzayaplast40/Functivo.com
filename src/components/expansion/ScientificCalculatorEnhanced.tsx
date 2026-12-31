"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase5Bundle } from "@/i18n/expansion/modern5";
import type { LocaleCode } from "@/i18n/translations";
import {
  MATH_LIMITS,
  SI_PHYSICAL_CONSTANTS,
  SUPPORTED_FUNCTIONS_META,
  type AngleMode,
  type NumberFormatMode,
} from "@/lib/expansion/mathConfig";
import {
  analyzePlottedFunctions,
  cleanFloatNumber,
  createDefaultScientificScenarioA,
  createDefaultScientificScenarioB,
  evaluateScientificExpression,
  formatScientificOutput,
  type MathErrorCode,
  type ScientificEvalOptions,
  type ScientificEvalResult,
  type ScientificScenarioInput,
  type UserFunctionDef,
} from "@/lib/expansion/mathEngine";
import { LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface ScientificCalculatorEnhancedProps {
  locale: LocaleCode;
}

interface HistoryItem {
  id: string;
  expr: string;
  result: string;
  angleMode: AngleMode;
  highPrecision: boolean;
}

const HISTORY_STORAGE_KEY = "functivo_sci_history_v1";

function formatMathError(
  errors: ReturnType<typeof getModernPhase5Bundle>["scientific"]["errors"],
  code: MathErrorCode | undefined,
  pos: number | undefined,
  detail: string | undefined
): string {
  const tpl = errors[code ?? "syntaxError"] ?? errors.syntaxError;
  return tpl
    .replace("{pos}", String(pos ?? 1))
    .replace("{detail}", detail ?? "");
}

function SciControls({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: ScientificScenarioInput;
  onChange: (next: ScientificScenarioInput) => void;
  copy: ReturnType<typeof getModernPhase5Bundle>["scientific"];
  compact?: boolean;
}) {
  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div>
          <span className={labelCls}>{copy.labels.angleMode}</span>
          <div className="grid grid-cols-3 gap-1">
            {(["deg", "rad", "grad"] as AngleMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ ...state, angleMode: m })}
                aria-pressed={state.angleMode === m}
                className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  state.angleMode === m
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                }`}
              >
                <bdi dir="ltr">{copy.angleModes[m]}</bdi>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor={`${prefix}-fmt`} className={labelCls}>
            {copy.labels.numberFormat}
          </label>
          <select
            id={`${prefix}-fmt`}
            className={inputCls}
            value={state.numberFormat}
            onChange={(e) => onChange({ ...state, numberFormat: e.target.value as NumberFormatMode })}
          >
            {(["standard", "scientific", "engineering", "fixed"] as NumberFormatMode[]).map((fmt) => (
              <option key={fmt} value={fmt}>
                {copy.numberFormats[fmt]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2">
          {state.numberFormat === "fixed" && (
            <div className="w-20">
              <label htmlFor={`${prefix}-dec`} className={labelCls}>
                {copy.labels.fixedDecimals}
              </label>
              <input
                id={`${prefix}-dec`}
                type="number"
                min={0}
                max={15}
                dir="ltr"
                className={inputCls}
                value={state.fixedDecimals}
                onChange={(e) =>
                  onChange({
                    ...state,
                    fixedDecimals: Math.max(0, Math.min(15, Number(e.target.value) || 0)),
                  })
                }
              />
            </div>
          )}
          <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200">
            <input
              type="checkbox"
              checked={state.highPrecision}
              onChange={(e) => onChange({ ...state, highPrecision: e.target.checked })}
              className="h-3.5 w-3.5 accent-amber-500"
            />
            <span>{copy.labels.highPrecision}</span>
          </label>
        </div>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={state.cleanFloat}
              onChange={(e) => onChange({ ...state, cleanFloat: e.target.checked })}
              className="h-3.5 w-3.5 accent-amber-500"
            />
            <span>{copy.labels.cleanFloat}</span>
          </label>
          <span>{copy.trigSnapNote}</span>
        </div>
      )}
    </div>
  );
}

export function ScientificCalculatorEnhanced({ locale }: ScientificCalculatorEnhancedProps) {
  const copy = getModernPhase5Bundle(locale).scientific;
  const uid = useId();

  const [mode, setMode] = useState<"single" | "compare">("single");
  const [scenarioA, setScenarioA] = useState<ScientificScenarioInput>(() =>
    createDefaultScientificScenarioA()
  );
  const [scenarioB, setScenarioB] = useState<ScientificScenarioInput>(() =>
    createDefaultScientificScenarioB()
  );

  // Persistent session state: memory, variables, user functions, history tape
  const [memoryVal, setMemoryVal] = useState<number>(0);
  const [ansVal, setAnsVal] = useState<number>(0);
  const [variables, setVariables] = useState<Record<string, number>>({});
  const [userFunctions, setUserFunctions] = useState<Record<string, UserFunctionDef>>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [committedEval, setCommittedEval] = useState<ScientificEvalResult | null>(null);

  const [shiftOn, setShiftOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [refTab, setRefTab] = useState<"constants" | "functions" | "vars">("constants");
  const [showPlotTable, setShowPlotTable] = useState(false);

  // Load history from localStorage once on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, MATH_LIMITS.maxHistoryEntries) as HistoryItem[]);
        }
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const persistHistory = (next: HistoryItem[]) => {
    const trimmed = next.slice(0, MATH_LIMITS.maxHistoryEntries);
    setHistory(trimmed);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage failures
    }
  };

  const makeEvalOptions = (sc: ScientificScenarioInput): ScientificEvalOptions => ({
    angleMode: sc.angleMode,
    highPrecision: sc.highPrecision,
    cleanFloat: sc.cleanFloat,
    numberFormat: sc.numberFormat,
    fixedDecimals: sc.fixedDecimals,
    ans: ansVal,
    variables,
    userFunctions,
    memoryValue: memoryVal,
    locale,
  });

  // Live preview evaluation (does NOT mutate history/vars until Enter or =)
  const previewA = useMemo(
    () => evaluateScientificExpression(scenarioA.expression, makeEvalOptions(scenarioA)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scenarioA, ansVal, variables, userFunctions, memoryVal, locale]
  );

  const previewB = useMemo(
    () => evaluateScientificExpression(scenarioB.expression, makeEvalOptions(scenarioB)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scenarioB, ansVal, variables, userFunctions, memoryVal, locale]
  );

  const plotExprA = scenarioA.expression.includes("x") ? scenarioA.expression : "sin(x)";
  const plotAnalysisA = useMemo(
    () =>
      analyzePlottedFunctions(
        plotExprA,
        scenarioA.plotExprB,
        makeEvalOptions(scenarioA),
        scenarioA.plotXMin,
        scenarioA.plotXMax,
        scenarioA.plotSamples,
        scenarioA.derivativeX,
        scenarioA.integralA,
        scenarioA.integralB
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      plotExprA,
      scenarioA.plotExprB,
      scenarioA.angleMode,
      scenarioA.cleanFloat,
      scenarioA.plotXMin,
      scenarioA.plotXMax,
      scenarioA.plotSamples,
      scenarioA.derivativeX,
      scenarioA.integralA,
      scenarioA.integralB,
      variables,
      userFunctions,
    ]
  );

  const plotExprBCompare = scenarioB.expression.includes("x") ? scenarioB.expression : "cos(x)";
  const plotAnalysisB = useMemo(
    () =>
      analyzePlottedFunctions(
        plotExprBCompare,
        undefined,
        makeEvalOptions(scenarioB),
        scenarioB.plotXMin,
        scenarioB.plotXMax,
        scenarioB.plotSamples,
        scenarioB.derivativeX,
        scenarioB.integralA,
        scenarioB.integralB
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      plotExprBCompare,
      scenarioB.angleMode,
      scenarioB.cleanFloat,
      scenarioB.plotXMin,
      scenarioB.plotXMax,
      scenarioB.plotSamples,
      scenarioB.derivativeX,
      scenarioB.integralA,
      scenarioB.integralB,
      variables,
      userFunctions,
    ]
  );

  const handleEvaluateCommit = () => {
    const res = evaluateScientificExpression(scenarioA.expression, makeEvalOptions(scenarioA));
    setCommittedEval(res);
    if (!res.ok) return;

    if (res.assignedVar) {
      setVariables((prev) => ({
        ...prev,
        [res.assignedVar!.name]: res.assignedVar!.value,
      }));
    }
    if (res.assignedFn) {
      setUserFunctions((prev) => ({
        ...prev,
        [res.assignedFn!.name]: {
          param: res.assignedFn!.param,
          expr: res.assignedFn!.expr,
        },
      }));
    }
    if (Number.isFinite(res.value)) {
      setAnsVal(res.value);
    }

    const displayOut = res.bigIntExactStr
      ? res.bigIntExactStr
      : res.highPrecisionString ?? res.formattedValue;
    const item: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expr: scenarioA.expression.trim(),
      result: displayOut,
      angleMode: scenarioA.angleMode,
      highPrecision: scenarioA.highPrecision,
    };
    persistHistory([item, ...history]);
    setHistoryCursor(-1);
  };

  const insertToken = (tok: string) => {
    setScenarioA((prev) => ({
      ...prev,
      expression: `${prev.expression}${tok}`.slice(0, MATH_LIMITS.maxExprLength),
    }));
  };

  const handleClear = () => {
    setScenarioA((prev) => ({ ...prev, expression: "" }));
    setCommittedEval(null);
    setHistoryCursor(-1);
  };

  const handleBackspace = () => {
    setScenarioA((prev) => ({
      ...prev,
      expression: prev.expression.slice(0, -1),
    }));
  };

  const activeDisplayEval = committedEval ?? previewA;
  const activeDisplayString = activeDisplayEval.ok
    ? activeDisplayEval.bigIntExactStr ??
      activeDisplayEval.highPrecisionString ??
      activeDisplayEval.formattedValue
    : formatMathError(
        copy.errors,
        activeDisplayEval.errorCode,
        activeDisplayEval.errorPos,
        activeDisplayEval.errorDetail
      );

  const handleCopy = async () => {
    if (!activeDisplayEval.ok) return;
    try {
      await navigator.clipboard.writeText(activeDisplayString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const keypadRows = [
    [
      { label: shiftOn ? "asin" : "sin", insert: shiftOn ? "asin(" : "sin(", aria: shiftOn ? "arcsin" : "sin" },
      { label: shiftOn ? "acos" : "cos", insert: shiftOn ? "acos(" : "cos(", aria: shiftOn ? "arccos" : "cos" },
      { label: shiftOn ? "atan" : "tan", insert: shiftOn ? "atan(" : "tan(", aria: shiftOn ? "arctan" : "tan" },
      { label: shiftOn ? "asinh" : "ln", insert: shiftOn ? "asinh(" : "ln(", aria: shiftOn ? "asinh" : "natural log" },
      { label: shiftOn ? "log2" : "log", insert: shiftOn ? "log2(" : "log(", aria: shiftOn ? "log base 2" : "log base 10" },
    ],
    [
      { label: shiftOn ? "x³" : "x²", insert: shiftOn ? "^3" : "^2", aria: shiftOn ? "cube" : "square" },
      { label: shiftOn ? "ⁿ√x" : "√x", insert: shiftOn ? "nthroot(" : "sqrt(", aria: shiftOn ? "nth root" : "square root" },
      { label: shiftOn ? "eˣ" : "xʸ", insert: shiftOn ? "exp(" : "^", aria: shiftOn ? "exp" : "power" },
      { label: shiftOn ? "nPr" : "nCr", insert: shiftOn ? "nPr(" : "nCr(", aria: shiftOn ? "permutations" : "combinations" },
      { label: "n!", insert: "!", aria: "factorial" },
    ],
    [
      { label: "7", insert: "7", aria: "7" },
      { label: "8", insert: "8", aria: "8" },
      { label: "9", insert: "9", aria: "9" },
      { label: "(", insert: "(", aria: "open parenthesis" },
      { label: ")", insert: ")", aria: "close parenthesis" },
    ],
    [
      { label: "4", insert: "4", aria: "4" },
      { label: "5", insert: "5", aria: "5" },
      { label: "6", insert: "6", aria: "6" },
      { label: "×", insert: " * ", aria: "multiply" },
      { label: "÷", insert: " / ", aria: "divide" },
    ],
    [
      { label: "1", insert: "1", aria: "1" },
      { label: "2", insert: "2", aria: "2" },
      { label: "3", insert: "3", aria: "3" },
      { label: "+", insert: " + ", aria: "add" },
      { label: "−", insert: " - ", aria: "subtract" },
    ],
    [
      { label: "0", insert: "0", aria: "0" },
      { label: ".", insert: ".", aria: "decimal point" },
      { label: "π", insert: "π", aria: "pi" },
      { label: "e", insert: "e", aria: "Euler number e" },
      { label: "%", insert: "%", aria: "percent" },
    ],
  ];

  // Delta rows for Compare A vs B
  const compareRows: DeltaRow[] = useMemo(() => {
    const valA = previewA.ok ? previewA.value : 0;
    const valB = previewB.ok ? previewB.value : 0;
    const fmt = (n: number) =>
      Number.isFinite(n)
        ? formatScientificOutput(n, {
            cleanFloat: scenarioA.cleanFloat,
            numberFormat: scenarioA.numberFormat,
            fixedDecimals: scenarioA.fixedDecimals,
            locale,
          })
        : "—";

    const rows: DeltaRow[] = [
      {
        key: "eval",
        label: copy.labels.result,
        displayA: previewA.ok ? previewA.formattedValue : "—",
        displayB: previewB.ok ? previewB.formattedValue : "—",
        valueA: valA,
        valueB: valB,
        formatDelta: fmt,
        betterWhen: "neutral",
      },
      {
        key: "deriv",
        label: copy.labels.derivativeLabel,
        displayA:
          plotAnalysisA.derivativeVal !== null ? fmt(plotAnalysisA.derivativeVal) : "—",
        displayB:
          plotAnalysisB.derivativeVal !== null ? fmt(plotAnalysisB.derivativeVal) : "—",
        valueA: plotAnalysisA.derivativeVal ?? 0,
        valueB: plotAnalysisB.derivativeVal ?? 0,
        formatDelta: fmt,
        betterWhen: "neutral",
      },
      {
        key: "integral",
        label: copy.labels.integralLabel,
        displayA:
          plotAnalysisA.integralVal !== null ? fmt(plotAnalysisA.integralVal) : "—",
        displayB:
          plotAnalysisB.integralVal !== null ? fmt(plotAnalysisB.integralVal) : "—",
        valueA: plotAnalysisA.integralVal ?? 0,
        valueB: plotAnalysisB.integralVal ?? 0,
        formatDelta: fmt,
        betterWhen: "neutral",
      },
    ];
    return rows;
  }, [previewA, previewB, plotAnalysisA, plotAnalysisB, scenarioA.cleanFloat, scenarioA.numberFormat, scenarioA.fixedDecimals, locale, copy]);

  const buildCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [];
    rows.push([copy.csv.sectionMeta]);
    rows.push([copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB]);
    rows.push([copy.labels.expression, scenarioA.expression, scenarioB.expression]);
    rows.push([copy.labels.angleMode, scenarioA.angleMode, scenarioB.angleMode]);
    rows.push([]);
    rows.push([copy.csv.sectionSummary]);
    rows.push([copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB, copy.csv.colDelta]);
    compareRows.forEach((r) => {
      rows.push([r.label, csvNum(r.valueA, 6), csvNum(r.valueB, 6), csvNum(r.valueB - r.valueA, 6)]);
    });
    if (history.length > 0) {
      rows.push([]);
      rows.push([copy.csv.sectionHistory]);
      rows.push([copy.labels.expression, copy.labels.result, copy.labels.angleMode]);
      history.slice(0, 30).forEach((h) => rows.push([h.expr, h.result, h.angleMode]));
    }
    if (plotAnalysisA.pointsA.length > 0) {
      rows.push([]);
      rows.push([copy.csv.sectionPlot]);
      rows.push([copy.labels.plotXCol, copy.labels.plotYACol, copy.labels.plotYBCol]);
      plotAnalysisA.pointsA.slice(0, 120).forEach((pt, idx) => {
        const yB = plotAnalysisA.pointsB[idx]?.y;
        rows.push([
          csvNum(pt.x, 4),
          Number.isFinite(pt.y) ? csvNum(pt.y, 6) : "NaN",
          yB !== undefined && Number.isFinite(yB) ? csvNum(yB, 6) : "",
        ]);
      });
    }
    return rows;
  };

  const fmtPlotNum = (v: number) =>
    Number.isFinite(v) ? String(cleanFloatNumber(Number(v.toPrecision(6)))) : "—";

  const plotTableStride = Math.max(1, Math.floor(plotAnalysisA.pointsA.length / 24));
  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";

  return (
    <div className="space-y-5">
      {/* Top Mode Bar + CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#08111a]/80">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "single"
                ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {copy.labels.singleMode}
          </button>
          <button
            type="button"
            onClick={() => setMode("compare")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "compare"
                ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {copy.labels.compareMode}
          </button>
        </div>

        <CsvExportButton
          label={copy.shared.exportCsv}
          slug="scientific-functions"
          getRows={buildCsvRows}
        />
      </div>

      {mode === "single" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Console: Expression, Result Display, Controls & Keypad */}
          <div className="space-y-4 lg:col-span-7">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#09121c]">
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label htmlFor={`${uid}-expr`} className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {copy.labels.expression}
                  </label>
                  <bdi dir="ltr" className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {scenarioA.expression.length}/{MATH_LIMITS.maxExprLength}
                  </bdi>
                </div>
                <input
                  id={`${uid}-expr`}
                  type="text"
                  dir="ltr"
                  maxLength={MATH_LIMITS.maxExprLength + 20}
                  value={scenarioA.expression}
                  onChange={(e) => {
                    setCommittedEval(null);
                    setScenarioA({ ...scenarioA, expression: e.target.value });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleEvaluateCommit();
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      handleClear();
                    } else if (e.key === "ArrowUp" && history.length > 0) {
                      e.preventDefault();
                      const nextIdx = Math.min(history.length - 1, historyCursor + 1);
                      setHistoryCursor(nextIdx);
                      setScenarioA((p) => ({ ...p, expression: history[nextIdx].expr }));
                    } else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      if (historyCursor <= 0) {
                        setHistoryCursor(-1);
                      } else {
                        const nextIdx = historyCursor - 1;
                        setHistoryCursor(nextIdx);
                        setScenarioA((p) => ({ ...p, expression: history[nextIdx].expr }));
                      }
                    }
                  }}
                  placeholder="sin(x) + 2^3^2"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 font-mono text-base text-slate-950 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#050b12] dark:text-amber-100"
                />
              </div>

              {/* Instrument Readout */}
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-slate-200 bg-slate-950 p-3.5 text-white dark:border-slate-800 dark:bg-[#040910]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-amber-400">
                      {committedEval ? copy.labels.result : copy.labels.preview}
                    </span>
                    {activeDisplayEval.ok && activeDisplayEval.precisionMode === "double-fallback" && (
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                        {copy.doubleFallbackNote}
                      </span>
                    )}
                    {activeDisplayEval.ok && activeDisplayEval.bigIntExactStr && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        {copy.labels.exactFactorial}
                      </span>
                    )}
                    {activeDisplayEval.ok && activeDisplayEval.usedRandom && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                        {copy.randomNote}
                      </span>
                    )}
                  </div>

                  {activeDisplayEval.ok && (
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="rounded border border-slate-700 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-300"
                    >
                      {copied ? copy.labels.copied : copy.labels.copyResult}
                    </button>
                  )}
                </div>

                <div className="mt-2 overflow-x-auto">
                  <bdi
                    dir="ltr"
                    className={`block font-mono text-2xl font-bold tracking-tight tabular-nums ${
                      activeDisplayEval.ok ? "text-white" : "text-sm font-medium text-rose-400"
                    }`}
                  >
                    {activeDisplayString}
                  </bdi>
                </div>
              </div>

              <SciControls
                prefix={`${uid}-a`}
                state={scenarioA}
                onChange={(next) => {
                  setCommittedEval(null);
                  setScenarioA(next);
                }}
                copy={copy}
              />

              {/* Memory & Action Bar */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShiftOn((s) => !s)}
                  aria-pressed={shiftOn}
                  aria-label={copy.labels.shiftAria}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    shiftOn
                      ? "border-amber-500 bg-amber-500 text-slate-950"
                      : "border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  }`}
                >
                  {copy.labels.shift2nd}
                </button>
                {(
                  [
                    { label: "MC", fn: () => setMemoryVal(0) },
                    { label: "MR", fn: () => insertToken(String(memoryVal)) },
                    {
                      label: "M+",
                      fn: () => {
                        if (previewA.ok && Number.isFinite(previewA.value)) {
                          setMemoryVal((m) => cleanFloatNumber(m + previewA.value));
                        }
                      },
                    },
                    {
                      label: "M−",
                      fn: () => {
                        if (previewA.ok && Number.isFinite(previewA.value)) {
                          setMemoryVal((m) => cleanFloatNumber(m - previewA.value));
                        }
                      },
                    },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={m.fn}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                  >
                    <bdi dir="ltr">{m.label}</bdi>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => insertToken("Ans")}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                >
                  <bdi dir="ltr">Ans</bdi>
                </button>
                <div className="ms-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleBackspace}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                  >
                    {copy.labels.backspace}
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
                  >
                    {copy.labels.clear}
                  </button>
                  <button
                    type="button"
                    onClick={handleEvaluateCommit}
                    aria-label={copy.labels.evalAria}
                    className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-400"
                  >
                    {copy.labels.evaluate}
                  </button>
                </div>
              </div>

              {/* Accessible Scientific Keypad */}
              <div
                role="group"
                aria-label={copy.labels.keypadGroupAria}
                dir="ltr"
                className="grid grid-cols-5 gap-1.5 pt-1"
              >
                {keypadRows.flatMap((row, rIdx) =>
                  row.map((btn) => (
                    <button
                      key={`${rIdx}-${btn.label}`}
                      type="button"
                      aria-label={btn.aria}
                      onClick={() => insertToken(btn.insert)}
                      className="rounded-lg border border-slate-200 bg-slate-50 py-2 font-mono text-xs font-semibold text-slate-800 transition-colors hover:border-amber-400 hover:bg-amber-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-slate-800 dark:bg-[#0c1724] dark:text-slate-100 dark:hover:border-amber-500/50 dark:hover:bg-amber-500/10"
                    >
                      {btn.label}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: History Tape + SI Constants / Functions / Vars */}
          <div className="space-y-4 lg:col-span-5">
            {/* History Tape */}
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#09121c]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {copy.labels.historyTape}
                </h3>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => persistHistory([])}
                    className="text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                  >
                    {copy.labels.clearHistory}
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  {copy.labels.noHistory}
                </p>
              ) : (
                <div className="max-h-48 space-y-1.5 overflow-y-auto pe-1">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCommittedEval(null);
                        setScenarioA((p) => ({
                          ...p,
                          expression: item.expr,
                          angleMode: item.angleMode,
                          highPrecision: item.highPrecision,
                        }));
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/80 px-2.5 py-1.5 text-start text-xs hover:border-amber-400 dark:border-slate-800/80 dark:bg-[#0b1521]"
                    >
                      <bdi dir="ltr" className="truncate font-mono text-slate-600 dark:text-slate-300">
                        {item.expr}
                      </bdi>
                      <bdi dir="ltr" className="shrink-0 font-mono font-bold text-slate-950 tabular-nums dark:text-amber-300">
                        = {item.result}
                      </bdi>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* SI Constants / Functions / Memory & Vars */}
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#09121c]">
              <div className="mb-3 flex flex-wrap gap-1 border-b border-slate-200 pb-2 dark:border-slate-800">
                {(
                  [
                    { id: "constants", label: copy.labels.siConstants },
                    { id: "functions", label: copy.labels.functionsRef },
                    { id: "vars", label: copy.labels.memoryVars },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setRefTab(t.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                      refTab === t.id
                        ? "bg-amber-500 text-slate-950"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {refTab === "constants" && (
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {SI_PHYSICAL_CONSTANTS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => insertToken(c.insertToken)}
                      className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/70 p-2 text-start hover:border-amber-400 dark:border-slate-800 dark:bg-[#0b1521]"
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <bdi dir="ltr" className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                          {c.symbol}
                        </bdi>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                            c.exact2019
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {c.exact2019 ? copy.exact2019Label : copy.measuredUncertLabel}
                        </span>
                      </div>
                      <bdi dir="ltr" className="mt-1 font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-300">
                        {c.valueDisplay} {c.unit}
                      </bdi>
                    </button>
                  ))}
                </div>
              )}

              {refTab === "functions" && (
                <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto" dir="ltr">
                  {SUPPORTED_FUNCTIONS_META.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => insertToken(`${f.name}(`)}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-800 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0b1521] dark:text-slate-200"
                    >
                      {f.signature}
                    </button>
                  ))}
                </div>
              )}

              {refTab === "vars" && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-[#0b1521]">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      <bdi dir="ltr">M / Ans</bdi>
                    </span>
                    <bdi dir="ltr" className="font-mono text-slate-900 tabular-nums dark:text-amber-300">
                      M = {memoryVal} · Ans = {ansVal}
                    </bdi>
                  </div>
                  {Object.keys(variables).length === 0 && Object.keys(userFunctions).length === 0 ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.labels.noVars}</p>
                  ) : (
                    <div className="space-y-1" dir="ltr">
                      {Object.entries(variables).map(([k, v]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => insertToken(k)}
                          className="flex w-full items-center justify-between rounded border border-slate-200 px-2 py-1 font-mono text-[11px] hover:border-amber-400 dark:border-slate-800"
                        >
                          <span>{k}</span>
                          <span className="font-bold text-amber-600 dark:text-amber-300">{v}</span>
                        </button>
                      ))}
                      {Object.entries(userFunctions).map(([fnName, fnDef]) => (
                        <button
                          key={fnName}
                          type="button"
                          onClick={() => insertToken(`${fnName}(`)}
                          className="flex w-full items-center justify-between rounded border border-slate-200 px-2 py-1 font-mono text-[11px] hover:border-amber-400 dark:border-slate-800"
                        >
                          <span>{`${fnName}(${fnDef.param})`}</span>
                          <span className="truncate text-slate-500">{fnDef.expr}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Live Function Plotter & Numerical Calculus */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#09121c] lg:col-span-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.labels.plotterTitle}
              </h3>
              {plotAnalysisA.hasDiscontinuityNote && (
                <span className="text-[11px] text-amber-700 dark:text-amber-300">
                  {copy.labels.discontinuityNote}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.plotExprA}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  className={`${inputCls} font-mono`}
                  value={plotExprA}
                  onChange={(e) => setScenarioA({ ...scenarioA, expression: e.target.value })}
                />
              </div>
              <div className="lg:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.plotExprB}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  className={`${inputCls} font-mono`}
                  value={scenarioA.plotExprB ?? ""}
                  onChange={(e) => setScenarioA({ ...scenarioA, plotExprB: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.xMin}
                </label>
                <input
                  type="number"
                  step="any"
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.plotXMin}
                  onChange={(e) =>
                    setScenarioA({ ...scenarioA, plotXMin: Number(e.target.value) || -10 })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.xMax}
                </label>
                <input
                  type="number"
                  step="any"
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.plotXMax}
                  onChange={(e) =>
                    setScenarioA({ ...scenarioA, plotXMax: Number(e.target.value) || 10 })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.samples}
                </label>
                <input
                  type="number"
                  min={20}
                  max={MATH_LIMITS.maxPlotSamples}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.plotSamples}
                  onChange={(e) =>
                    setScenarioA({
                      ...scenarioA,
                      plotSamples: Math.max(20, Math.min(MATH_LIMITS.maxPlotSamples, Number(e.target.value) || 200)),
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.derivAtX}
                </label>
                <input
                  type="number"
                  step="any"
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.derivativeX}
                  onChange={(e) =>
                    setScenarioA({ ...scenarioA, derivativeX: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.integralBounds} a
                </label>
                <input
                  type="number"
                  step="any"
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.integralA}
                  onChange={(e) =>
                    setScenarioA({ ...scenarioA, integralA: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {copy.labels.integralBounds} b
                </label>
                <input
                  type="number"
                  step="any"
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.integralB}
                  onChange={(e) =>
                    setScenarioA({ ...scenarioA, integralB: Number(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <LiveLineChart
              title={copy.charts.plotTitle}
              ariaLabel={copy.charts.plotAria}
              series={[
                {
                  id: "fa",
                  label: `f(x) = ${plotExprA}`,
                  color: "#f59e0b",
                  points: plotAnalysisA.pointsA,
                },
                ...(plotAnalysisA.pointsB.length > 0
                  ? [
                      {
                        id: "fb",
                        label: `g(x) = ${scenarioA.plotExprB ?? ""}`,
                        color: "#0ea5e9",
                        dashed: true,
                        points: plotAnalysisA.pointsB,
                      },
                    ]
                  : []),
              ]}
              markers={plotAnalysisA.rootsA.map((r) => ({
                x: r.x,
                y: 0,
                color: "#10b981",
                label: `x ≈ ${fmtPlotNum(r.x)}`,
              }))}
              xLabel={copy.charts.xAxis}
              yLabel={copy.charts.yAxis}
              xFormat={fmtPlotNum}
              yFormat={fmtPlotNum}
              allowNegativeY
              breakOnDiscontinuity
              emptyLabel={copy.charts.emptyPlot}
              height={260}
            />

            {/* Calculus Readout Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#0b1521]">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {copy.labels.rootsLabel}
                </div>
                <bdi dir="ltr" className="mt-1 block font-mono text-xs font-bold text-slate-900 tabular-nums dark:text-emerald-300">
                  {plotAnalysisA.rootsA.length > 0
                    ? plotAnalysisA.rootsA.map((r) => fmtPlotNum(r.x)).join(", ")
                    : copy.labels.noRoots}
                </bdi>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#0b1521]">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {copy.labels.derivativeLabel}
                </div>
                <bdi dir="ltr" className="mt-1 block font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-amber-300">
                  {plotAnalysisA.derivativeVal !== null ? fmtPlotNum(plotAnalysisA.derivativeVal) : "—"}
                </bdi>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#0b1521]">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {copy.labels.integralLabel}
                </div>
                <bdi dir="ltr" className="mt-1 block font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-sky-300">
                  {plotAnalysisA.integralVal !== null ? fmtPlotNum(plotAnalysisA.integralVal) : "—"}
                </bdi>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowPlotTable((v) => !v)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
              >
                {showPlotTable ? copy.labels.hideTable : copy.labels.showTable}
              </button>

              {showPlotTable && plotAnalysisA.pointsA.length > 0 && (
                <div className="mt-3 max-h-60 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-end font-mono text-xs tabular-nums" dir="ltr">
                    <thead className="bg-slate-100 text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                      <tr>
                        <th className="px-3 py-1.5">{copy.labels.plotXCol}</th>
                        <th className="px-3 py-1.5">{copy.labels.plotYACol}</th>
                        {plotAnalysisA.pointsB.length > 0 && (
                          <th className="px-3 py-1.5">{copy.labels.plotYBCol}</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {plotAnalysisA.pointsA
                        .filter((_, idx) => idx % plotTableStride === 0)
                        .slice(0, 30)
                        .map((pt, i) => {
                          const origIdx = i * plotTableStride;
                          const yb = plotAnalysisA.pointsB[origIdx]?.y;
                          return (
                            <tr key={origIdx}>
                              <td className="px-3 py-1">{fmtPlotNum(pt.x)}</td>
                              <td className="px-3 py-1">{fmtPlotNum(pt.y)}</td>
                              {plotAnalysisA.pointsB.length > 0 && (
                                <td className="px-3 py-1">
                                  {yb !== undefined ? fmtPlotNum(yb) : "—"}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <ScenarioCompare
            title={copy.labels.compareMode}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            copyAToBLabel={copy.shared.copyAToB}
            resetLabel={copy.shared.reset}
            onCopyAToB={() => setScenarioB({ ...scenarioA })}
            onReset={() => {
              setScenarioA(createDefaultScientificScenarioA());
              setScenarioB(createDefaultScientificScenarioB());
            }}
            panelA={
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    {copy.labels.expression}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    className={`${inputCls} font-mono`}
                    value={scenarioA.expression}
                    onChange={(e) => setScenarioA({ ...scenarioA, expression: e.target.value })}
                  />
                </div>
                <div className="rounded-lg bg-slate-950 p-2.5 text-white">
                  <bdi dir="ltr" className="font-mono text-base font-bold tabular-nums">
                    {previewA.ok
                      ? previewA.bigIntExactStr ?? previewA.highPrecisionString ?? previewA.formattedValue
                      : formatMathError(copy.errors, previewA.errorCode, previewA.errorPos, previewA.errorDetail)}
                  </bdi>
                </div>
                <SciControls prefix={`${uid}-cmp-a`} state={scenarioA} onChange={setScenarioA} copy={copy} compact />
              </div>
            }
            panelB={
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    {copy.labels.expression}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    className={`${inputCls} font-mono`}
                    value={scenarioB.expression}
                    onChange={(e) => setScenarioB({ ...scenarioB, expression: e.target.value })}
                  />
                </div>
                <div className="rounded-lg bg-slate-950 p-2.5 text-white">
                  <bdi dir="ltr" className="font-mono text-base font-bold tabular-nums">
                    {previewB.ok
                      ? previewB.bigIntExactStr ?? previewB.highPrecisionString ?? previewB.formattedValue
                      : formatMathError(copy.errors, previewB.errorCode, previewB.errorPos, previewB.errorDetail)}
                  </bdi>
                </div>
                <SciControls prefix={`${uid}-cmp-b`} state={scenarioB} onChange={setScenarioB} copy={copy} compact />
              </div>
            }
            deltaTitle={copy.shared.deltaTitle}
            metricColLabel={copy.shared.metricCol}
            deltaColLabel={copy.shared.deltaCol}
            pctColLabel={copy.shared.pctCol}
            statusColLabel={copy.shared.statusCol}
            betterLabel={copy.shared.better}
            worseLabel={copy.shared.worse}
            sameLabel={copy.shared.same}
            rows={compareRows}
          />

          <LiveLineChart
            title={copy.charts.plotTitle}
            ariaLabel={copy.charts.plotAria}
            series={[
              {
                id: "cmpA",
                label: `${copy.shared.scenarioA}: ${plotExprA}`,
                color: "#f59e0b",
                points: plotAnalysisA.pointsA,
              },
              {
                id: "cmpB",
                label: `${copy.shared.scenarioB}: ${plotExprBCompare}`,
                color: "#0ea5e9",
                dashed: true,
                points: plotAnalysisB.pointsA,
              },
            ]}
            xLabel={copy.charts.xAxis}
            yLabel={copy.charts.yAxis}
            xFormat={fmtPlotNum}
            yFormat={fmtPlotNum}
            allowNegativeY
            breakOnDiscontinuity
            emptyLabel={copy.charts.emptyPlot}
            height={250}
          />
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {copy.disclaimerNote}
      </p>
    </div>
  );
}
