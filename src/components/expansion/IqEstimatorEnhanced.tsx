"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getModernPhase7Bundle } from "@/i18n/expansion/modern7";
import type { LocaleCode } from "@/i18n/translations";
import {
  IQ_CLASSIFICATION_CONSTANTS,
  IQ_ESTIMATOR_LIMITS,
  IQ_SCALE_PRESETS,
  type IqConverterInputMode,
  type IqScaleOption,
  type QuizQuestionMeta,
} from "@/lib/expansion/iqEstimatorConfig";
import {
  buildShuffledQuiz,
  calculateIqConversion,
  createDefaultIqScenarioA,
  createDefaultIqScenarioB,
  normalCdf,
  scoreIqQuiz,
  type IqScenarioInput,
} from "@/lib/expansion/iqEstimatorMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

interface IqEstimatorEnhancedProps {
  locale: LocaleCode;
}

const STORAGE_KEY = "functivo_iq_estimator_v1";

function QuizSvgVisual({ kind }: { kind: NonNullable<QuizQuestionMeta["visualKind"]> }) {
  if (kind === "matrixDots") {
    const drawTile = (cxList: ReadonlyArray<[number, number]>, x0: number, y0: number, size: number, label?: string) => (
      <g key={`${x0}-${y0}-${label ?? ""}`}>
        <rect
          x={x0}
          y={y0}
          width={size}
          height={size}
          rx={6}
          className="fill-white stroke-slate-300 dark:fill-[#0d1924] dark:stroke-slate-700"
          strokeWidth={1.5}
        />
        {label ? (
          <text
            x={x0 + size / 2}
            y={y0 + size / 2 + 6}
            textAnchor="middle"
            className="fill-amber-600 text-lg font-extrabold dark:fill-amber-400"
          >
            {label}
          </text>
        ) : (
          cxList.map(([dx, dy], idx) => (
            <circle
              key={idx}
              cx={x0 + dx * size}
              cy={y0 + dy * size}
              r={4.2}
              className="fill-sky-600 dark:fill-amber-400"
            />
          ))
        )}
      </g>
    );
    const tl: [number, number] = [0.28, 0.28];
    const tr: [number, number] = [0.72, 0.28];
    const br: [number, number] = [0.72, 0.72];
    const bl: [number, number] = [0.28, 0.72];
    const mid: [number, number] = [0.5, 0.5];
    const tm: [number, number] = [0.5, 0.28];

    return (
      <div dir="ltr" className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
        <svg viewBox="0 0 420 196" className="mx-auto h-auto max-h-48 w-full max-w-[420px]" role="img" aria-label="3x3 dot matrix puzzle">
          {drawTile([tl], 12, 8, 52)}
          {drawTile([tl, tr], 72, 8, 52)}
          {drawTile([tl, tr, br], 132, 8, 52)}
          {drawTile([tl, tr], 12, 68, 52)}
          {drawTile([tl, tr, br], 72, 68, 52)}
          {drawTile([tl, tr, br, bl], 132, 68, 52)}
          {drawTile([tl, br], 12, 128, 52)}
          {drawTile([tl, tr, bl], 72, 128, 52)}
          {drawTile([], 132, 128, 52, "?")}

          <line x1="202" y1="12" x2="202" y2="182" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />

          {drawTile([tl, br], 220, 26, 44)}
          <text x="242" y="86" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">A</text>
          {drawTile([tl, tm, tr], 274, 26, 44)}
          <text x="296" y="86" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">B</text>
          {drawTile([tl, tr, br, bl], 220, 108, 44)}
          <text x="242" y="168" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">C</text>
          {drawTile([tl, tr, mid, br, bl], 274, 108, 44)}
          <text x="296" y="168" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">D</text>
        </svg>
      </div>
    );
  }

  if (kind === "matrixXor") {
    const drawCell = (
      x0: number,
      y0: number,
      size: number,
      opts: { sq?: boolean; circ?: boolean; plus?: boolean; x?: boolean; q?: boolean }
    ) => (
      <g key={`${x0}-${y0}`}>
        <rect
          x={x0}
          y={y0}
          width={size}
          height={size}
          rx={6}
          className="fill-white stroke-slate-300 dark:fill-[#0d1924] dark:stroke-slate-700"
          strokeWidth={1.5}
        />
        {opts.sq && (
          <rect
            x={x0 + size * 0.22}
            y={y0 + size * 0.22}
            width={size * 0.56}
            height={size * 0.56}
            fill="none"
            className="stroke-sky-600 dark:stroke-sky-400"
            strokeWidth={2.2}
          />
        )}
        {opts.circ && (
          <circle
            cx={x0 + size * 0.5}
            cy={y0 + size * 0.5}
            r={size * 0.28}
            fill="none"
            className="stroke-amber-600 dark:stroke-amber-400"
            strokeWidth={2.2}
          />
        )}
        {opts.plus && (
          <g className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth={2.2}>
            <line x1={x0 + size * 0.5} y1={y0 + size * 0.2} x2={x0 + size * 0.5} y2={y0 + size * 0.8} />
            <line x1={x0 + size * 0.2} y1={y0 + size * 0.5} x2={x0 + size * 0.8} y2={y0 + size * 0.5} />
          </g>
        )}
        {opts.x && (
          <g className="stroke-amber-600 dark:stroke-amber-400" strokeWidth={2.2}>
            <line x1={x0 + size * 0.24} y1={y0 + size * 0.24} x2={x0 + size * 0.76} y2={y0 + size * 0.76} />
            <line x1={x0 + size * 0.76} y1={y0 + size * 0.24} x2={x0 + size * 0.24} y2={y0 + size * 0.76} />
          </g>
        )}
        {opts.q && (
          <text
            x={x0 + size / 2}
            y={y0 + size / 2 + 6}
            textAnchor="middle"
            className="fill-amber-600 text-lg font-extrabold dark:fill-amber-400"
          >
            ?
          </text>
        )}
      </g>
    );

    return (
      <div dir="ltr" className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
        <svg viewBox="0 0 420 196" className="mx-auto h-auto max-h-48 w-full max-w-[420px]" role="img" aria-label="XOR line cancellation matrix">
          {drawCell(12, 8, 52, { sq: true })}
          {drawCell(72, 8, 52, { circ: true })}
          {drawCell(132, 8, 52, { sq: true, circ: true })}
          {drawCell(12, 68, 52, { circ: true, plus: true })}
          {drawCell(72, 68, 52, { circ: true })}
          {drawCell(132, 68, 52, { plus: true })}
          {drawCell(12, 128, 52, { sq: true, x: true })}
          {drawCell(72, 128, 52, { sq: true })}
          {drawCell(132, 128, 52, { q: true })}

          <line x1="202" y1="12" x2="202" y2="182" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />

          {drawCell(220, 26, 44, { sq: true })}
          <text x="242" y="86" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">A</text>
          {drawCell(274, 26, 44, { x: true })}
          <text x="296" y="86" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">B</text>
          {drawCell(220, 108, 44, { circ: true, sq: true })}
          <text x="242" y="168" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">C</text>
          {drawCell(274, 108, 44, {})}
          <text x="296" y="168" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">D</text>
        </svg>
      </div>
    );
  }

  if (kind === "spatialL") {
    const drawL = (x0: number, y0: number, rotDeg: number, mirrorX = false) => {
      const cx = x0 + 30;
      const cy = y0 + 30;
      const tf = `translate(${cx} ${cy}) rotate(${rotDeg}) scale(${mirrorX ? -1 : 1} 1) translate(-12 -14)`;
      return (
        <g>
          <rect
            x={x0}
            y={y0}
            width={60}
            height={60}
            rx={6}
            className="fill-white stroke-slate-300 dark:fill-[#0d1924] dark:stroke-slate-700"
            strokeWidth={1.5}
          />
          <g transform={tf}>
            {/* Upright L: pivot at (0, 26), vertical stem up to (0, 0), foot right to (18, 26) */}
            <path
              d="M0 0 L0 26 L18 26"
              fill="none"
              className="stroke-sky-600 dark:stroke-amber-400"
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={0} cy={26} r={3.5} className="fill-amber-600 dark:fill-sky-300" />
          </g>
        </g>
      );
    };

    return (
      <div dir="ltr" className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
        <svg viewBox="0 0 420 105" className="mx-auto h-auto max-h-28 w-full max-w-[420px]" role="img" aria-label="L-shape 90 degree clockwise rotation">
          {drawL(12, 16, 0, false)}
          <text x="42" y="94" textAnchor="middle" className="fill-slate-600 text-[11px] font-bold dark:fill-slate-300">REF (+90° CW)</text>
          <line x1="94" y1="16" x2="94" y2="88" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
          {drawL(112, 16, 180, false)}
          <text x="142" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">A</text>
          {drawL(184, 16, 90, false)}
          <text x="214" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">B</text>
          {drawL(256, 16, 0, true)}
          <text x="286" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">C</text>
          {drawL(328, 16, -90, false)}
          <text x="358" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">D</text>
        </svg>
      </div>
    );
  }

  // spatialArrow: Reference points LEFT with notch on BOTTOM.
  // 1) Reflect across vertical axis -> points RIGHT, notch BOTTOM.
  // 2) Rotate 90° CW -> points DOWN, notch LEFT (Option D).
  const drawChevron = (x0: number, y0: number, rotDeg: number, mirrorX = false) => {
    const cx = x0 + 30;
    const cy = y0 + 30;
    const tf = `translate(${cx} ${cy}) rotate(${rotDeg}) scale(${mirrorX ? -1 : 1} 1)`;
    return (
      <g>
        <rect
          x={x0}
          y={y0}
          width={60}
          height={60}
          rx={6}
          className="fill-white stroke-slate-300 dark:fill-[#0d1924] dark:stroke-slate-700"
          strokeWidth={1.5}
        />
        <g transform={tf}>
          {/* Base points LEFT (-16,0), shaft to (14,0), asymmetric notch on BOTTOM (+10) */}
          <path
            d="M-16 0 L-4 -9 L-4 -4 L15 -4 L15 4 L5 4 L5 10 L-4 4 L-4 9 Z"
            className="fill-sky-600/20 stroke-sky-600 dark:fill-amber-400/20 dark:stroke-amber-400"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <circle cx={5} cy={10} r={2.5} className="fill-rose-500" />
        </g>
      </g>
    );
  };

  return (
    <div dir="ltr" className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
      <svg viewBox="0 0 420 105" className="mx-auto h-auto max-h-28 w-full max-w-[420px]" role="img" aria-label="Asymmetric chevron reflection and rotation">
        {drawChevron(12, 16, 0, false)}
        <text x="42" y="94" textAnchor="middle" className="fill-slate-600 text-[11px] font-bold dark:fill-slate-300">REF</text>
        <line x1="94" y1="16" x2="94" y2="88" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
        {drawChevron(112, 16, 90, false)}
        <text x="142" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">A</text>
        {drawChevron(184, 16, -90, false)}
        <text x="214" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">B</text>
        {drawChevron(256, 16, 180, false)}
        <text x="286" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">C</text>
        {drawChevron(328, 16, 90, true)}
        <text x="358" y="94" textAnchor="middle" className="fill-slate-700 text-xs font-bold dark:fill-slate-200">D</text>
      </svg>
    </div>
  );
}

export function IqEstimatorEnhanced({ locale }: IqEstimatorEnhancedProps) {
  const bundle = getModernPhase7Bundle(locale);
  const copy = bundle.iqEstimator;
  const isRtl = locale === "ar" || locale === "ur";

  const [activeTab, setActiveTab] = useState<"converter" | "quiz" | "compare">("converter");
  const [scenarioA, setScenarioA] = useState<IqScenarioInput>(createDefaultIqScenarioA);
  const [scenarioB, setScenarioB] = useState<IqScenarioInput>(createDefaultIqScenarioB);
  const [showTable, setShowTable] = useState(false);
  const [copied, setCopied] = useState(false);

  // Quiz states
  const [quizSeed, setQuizSeed] = useState<number>(2027);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [pseudoMeanPct, setPseudoMeanPct] = useState<number>(IQ_ESTIMATOR_LIMITS.defaultPseudoNormMeanPct);
  const [pseudoSdPct, setPseudoSdPct] = useState<number>(IQ_ESTIMATOR_LIMITS.defaultPseudoNormSdPct);
  const [quizSem, setQuizSem] = useState<number>(IQ_ESTIMATOR_LIMITS.defaultQuizSem);

  // Load persisted settings safely (privacy-respecting optional state)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          scenarioA: IqScenarioInput;
          scenarioB: IqScenarioInput;
        }>;
        if (parsed.scenarioA) setScenarioA((prev) => ({ ...prev, ...parsed.scenarioA }));
        if (parsed.scenarioB) setScenarioB((prev) => ({ ...prev, ...parsed.scenarioB }));
      }
    } catch {
      // ignore storage failure
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ scenarioA, scenarioB }));
    } catch {
      // ignore storage failure
    }
  }, [scenarioA, scenarioB]);

  useEffect(() => {
    if (!timerEnabled || quizSubmitted || activeTab !== "quiz") return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, quizSubmitted, activeTab]);

  const resA = useMemo(() => calculateIqConversion(scenarioA), [scenarioA]);
  const resB = useMemo(() => calculateIqConversion(scenarioB), [scenarioB]);

  const shuffledQuiz = useMemo(() => buildShuffledQuiz(quizSeed), [quizSeed]);
  const quizResult = useMemo(
    () => scoreIqQuiz(shuffledQuiz, quizAnswers, pseudoMeanPct, pseudoSdPct, quizSem, elapsedSeconds),
    [shuffledQuiz, quizAnswers, pseudoMeanPct, pseudoSdPct, quizSem, elapsedSeconds]
  );

  const handleClearSaved = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setScenarioA(createDefaultIqScenarioA());
    setScenarioB(createDefaultIqScenarioB());
    setQuizAnswers({});
    setQuizSubmitted(false);
    setElapsedSeconds(0);
  };

  const handleRetake = () => {
    setQuizSeed((prev) => prev + 137);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setElapsedSeconds(0);
  };

  const handleCopySummary = async () => {
    if (!resA.ok) return;
    const text = [
      copy.heading,
      `${copy.outputs.iqSelected}: ${resA.iqSelectedScale.toFixed(1)} (SD=${resA.selectedSd})`,
      `${copy.outputs.zScore}: ${resA.z.toFixed(3)} | ${copy.outputs.percentile}: ${resA.percentile.toFixed(2)}%`,
      `${copy.outputs.ci95}: ${resA.ci95Low.toFixed(1)} - ${resA.ci95High.toFixed(1)} (SEM ${resA.sem.toFixed(2)})`,
      `${copy.outputs.bandLabel}: ${copy.bands[resA.bandId].name}`,
      copy.disclaimerBody,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const getCsvRows = (): ReadonlyArray<ReadonlyArray<CsvCell>> => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionMeta],
      [copy.disclaimerTitle, copy.disclaimerBody],
      [copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB, copy.csv.colDelta],
      [],
      [copy.csv.sectionConverter],
      [copy.labels.inputMode, copy.inputModes[scenarioA.inputMode], copy.inputModes[scenarioB.inputMode], ""],
      [copy.labels.scaleSd, scenarioA.scaleOption, scenarioB.scaleOption, ""],
      [copy.outputs.iqSelected, csvNum(resA.iqSelectedScale, 2), csvNum(resB.iqSelectedScale, 2), csvNum(resB.iqSelectedScale - resA.iqSelectedScale, 2)],
      [copy.outputs.zScore, csvNum(resA.z, 4), csvNum(resB.z, 4), csvNum(resB.z - resA.z, 4)],
      [copy.outputs.percentile, csvNum(resA.percentile, 3), csvNum(resB.percentile, 3), csvNum(resB.percentile - resA.percentile, 3)],
      [copy.outputs.iq15, csvNum(resA.iq15, 2), csvNum(resB.iq15, 2), csvNum(resB.iq15 - resA.iq15, 2)],
      [copy.outputs.iq16, csvNum(resA.iq16, 2), csvNum(resB.iq16, 2), csvNum(resB.iq16 - resA.iq16, 2)],
      [copy.outputs.iq24, csvNum(resA.iq24, 2), csvNum(resB.iq24, 2), csvNum(resB.iq24 - resA.iq24, 2)],
      [copy.outputs.tScore, csvNum(resA.tScore, 2), csvNum(resB.tScore, 2), csvNum(resB.tScore - resA.tScore, 2)],
      [copy.outputs.stanine, resA.stanine, resB.stanine, resB.stanine - resA.stanine],
      [copy.outputs.sten, resA.sten, resB.sten, resB.sten - resA.sten],
      [copy.outputs.scaledScore, csvNum(resA.scaledScore, 2), csvNum(resB.scaledScore, 2), csvNum(resB.scaledScore - resA.scaledScore, 2)],
      [copy.outputs.semDerived, csvNum(resA.sem, 2), csvNum(resB.sem, 2), csvNum(resB.sem - resA.sem, 2)],
      [`${copy.outputs.ci95} Low`, csvNum(resA.ci95Low, 1), csvNum(resB.ci95Low, 1), csvNum(resB.ci95Low - resA.ci95Low, 1)],
      [`${copy.outputs.ci95} High`, csvNum(resA.ci95High, 1), csvNum(resB.ci95High, 1), csvNum(resB.ci95High - resA.ci95High, 1)],
      [copy.outputs.bandLabel, copy.bands[resA.bandId].name, copy.bands[resB.bandId].name, ""],
    ];

    if (quizSubmitted) {
      rows.push([], [copy.csv.sectionQuiz]);
      rows.push([
        copy.outputs.estimatedRange,
        `${quizResult.rangeLow} - ${quizResult.rangeHigh}`,
        `${copy.outputs.rawQuizScore}: ${quizResult.correctCount}/${quizResult.totalQuestions}`,
        `${csvNum(quizResult.weightedPct, 1)}%`,
      ]);
      rows.push([
        copy.csv.colQuestionId,
        copy.csv.colDomain,
        copy.csv.colDifficulty,
        copy.csv.colSelected,
        copy.csv.colCorrect,
        copy.csv.colResult,
      ]);
      for (const item of shuffledQuiz) {
        const chosen = quizAnswers[item.id] ?? "";
        rows.push([
          item.id,
          copy.domains[item.domain],
          item.difficulty,
          chosen || copy.labels.unanswered,
          item.correctOptionId,
          chosen === item.correctOptionId ? "1" : "0",
        ]);
      }
    }

    rows.push([], [copy.csv.sectionCurve], ["IQ", "z", "Density %", "Cumulative Percentile %"]);
    for (const pt of resA.bellCurve.filter((_, idx) => idx % 2 === 0)) {
      rows.push([
        csvNum(pt.iq, 1),
        csvNum(pt.z, 2),
        csvNum(pt.densityPct, 3),
        csvNum(normalCdf(pt.z) * 100, 2),
      ]);
    }

    return rows;
  };

  const renderScenarioControls = (
    sc: IqScenarioInput,
    onChange: (next: IqScenarioInput) => void,
    idPrefix: string
  ) => (
    <div className="space-y-3.5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.labels.inputMode}
          </span>
          <select
            id={`${idPrefix}-mode`}
            value={sc.inputMode}
            onChange={(e) => {
              const mode = e.target.value as IqConverterInputMode;
              const defaultMap: Record<IqConverterInputMode, number> = {
                iq: 115,
                z: 1,
                percentile: 84.13,
                tScore: 60,
                stanine: 7,
                sten: 8,
                scaled: 13,
                custom: sc.customMean + sc.customSd,
              };
              onChange({ ...sc, inputMode: mode, inputValue: defaultMap[mode] });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {(Object.keys(copy.inputModes) as IqConverterInputMode[]).map((m) => (
              <option key={m} value={m}>
                {copy.inputModes[m]}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.labels.inputValue}
          </span>
          <input
            id={`${idPrefix}-value`}
            type="number"
            step="any"
            dir="ltr"
            value={Number.isFinite(sc.inputValue) ? sc.inputValue : ""}
            onChange={(e) => onChange({ ...sc, inputValue: e.target.value === "" ? NaN : Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
        </label>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.labels.scaleSd}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {copy.labels.scaleTooltip}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(["15", "16", "24"] as IqScaleOption[]).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange({ ...sc, scaleOption: opt })}
              className={`rounded-lg border px-2.5 py-2 text-start text-xs font-semibold transition-colors ${
                sc.scaleOption === opt
                  ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-400 dark:bg-amber-500/20 dark:text-amber-200"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
              }`}
            >
              <bdi dir="ltr">{copy.scaleNames[opt]}</bdi>
            </button>
          ))}
        </div>
      </div>

      {sc.inputMode === "custom" && (
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#08111a]/60">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {copy.labels.customMean}
            </span>
            <input
              type="number"
              step="any"
              dir="ltr"
              value={sc.customMean}
              onChange={(e) => onChange({ ...sc, customMean: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {copy.labels.customSd}
            </span>
            <input
              type="number"
              step="any"
              min="1"
              dir="ltr"
              value={sc.customSd}
              onChange={(e) => onChange({ ...sc, customSd: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
          </label>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.labels.reliability}
          </span>
          <input
            type="number"
            step="0.01"
            min="0.05"
            max="0.999"
            dir="ltr"
            disabled={sc.useCustomSem}
            value={sc.reliability}
            onChange={(e) => onChange({ ...sc, reliability: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
        </label>

        <div className="space-y-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={sc.useCustomSem}
              onChange={(e) => onChange({ ...sc, useCustomSem: e.target.checked })}
              className="h-3.5 w-3.5 rounded border-slate-400 text-amber-500"
            />
            <span>{copy.labels.useCustomSem}</span>
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="25"
            dir="ltr"
            disabled={!sc.useCustomSem}
            value={sc.customSem}
            aria-label={copy.labels.customSem}
            onChange={(e) => onChange({ ...sc, customSem: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
        </div>
      </div>

      <details className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/60">
        <summary className="cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
          {copy.labels.flynnSectionTitle}
        </summary>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          {copy.labels.flynnTooltip}
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {copy.labels.yearsSinceNormed}
            </span>
            <input
              type="number"
              min="0"
              max="80"
              dir="ltr"
              value={sc.yearsSinceNormed}
              onChange={(e) => onChange({ ...sc, yearsSinceNormed: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {copy.labels.flynnRatePerDecade}
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              max="10"
              dir="ltr"
              value={sc.flynnPointsPerDecade}
              onChange={(e) => onChange({ ...sc, flynnPointsPerDecade: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
          </label>
        </div>
      </details>
    </div>
  );

  const compareRows: DeltaRow[] = useMemo(() => {
    if (!resA.ok || !resB.ok) return [];
    return [
      {
        key: "iqSelected",
        label: copy.outputs.iqSelected,
        displayA: `${resA.iqSelectedScale.toFixed(1)} (σ=${resA.selectedSd})`,
        displayB: `${resB.iqSelectedScale.toFixed(1)} (σ=${resB.selectedSd})`,
        valueA: resA.iqSelectedScale,
        valueB: resB.iqSelectedScale,
        formatDelta: (d) => d.toFixed(2),
        betterWhen: "neutral",
      },
      {
        key: "zScore",
        label: copy.outputs.zScore,
        displayA: resA.z.toFixed(3),
        displayB: resB.z.toFixed(3),
        valueA: resA.z,
        valueB: resB.z,
        formatDelta: (d) => d.toFixed(3),
        betterWhen: "neutral",
      },
      {
        key: "percentile",
        label: copy.outputs.percentile,
        displayA: `${resA.percentile.toFixed(2)}%`,
        displayB: `${resB.percentile.toFixed(2)}%`,
        valueA: resA.percentile,
        valueB: resB.percentile,
        formatDelta: (d) => `${d.toFixed(2)}%`,
        betterWhen: "neutral",
      },
      {
        key: "iq15",
        label: copy.outputs.iq15,
        displayA: resA.iq15.toFixed(1),
        displayB: resB.iq15.toFixed(1),
        valueA: resA.iq15,
        valueB: resB.iq15,
        formatDelta: (d) => d.toFixed(1),
        betterWhen: "neutral",
      },
      {
        key: "iq16",
        label: copy.outputs.iq16,
        displayA: resA.iq16.toFixed(1),
        displayB: resB.iq16.toFixed(1),
        valueA: resA.iq16,
        valueB: resB.iq16,
        formatDelta: (d) => d.toFixed(1),
        betterWhen: "neutral",
      },
      {
        key: "tScore",
        label: copy.outputs.tScore,
        displayA: resA.tScore.toFixed(1),
        displayB: resB.tScore.toFixed(1),
        valueA: resA.tScore,
        valueB: resB.tScore,
        formatDelta: (d) => d.toFixed(1),
        betterWhen: "neutral",
      },
      {
        key: "sem",
        label: copy.outputs.semDerived,
        displayA: `±${resA.sem.toFixed(2)}`,
        displayB: `±${resB.sem.toFixed(2)}`,
        valueA: resA.sem,
        valueB: resB.sem,
        formatDelta: (d) => d.toFixed(2),
        betterWhen: "lower",
      },
    ];
  }, [resA, resB, copy]);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-5">
      {/* Educational & Ethical Disclaimer Banner */}
      <div
        role="note"
        className="rounded-xl border border-amber-400/50 bg-amber-50/80 p-4 dark:border-amber-500/35 dark:bg-amber-500/10"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-amber-950 dark:text-amber-200">
              {copy.disclaimerTitle}
            </h2>
            <p className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-100/85">
              {copy.disclaimerBody}
            </p>
            <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              {copy.privacyNote}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CsvExportButton
              label={copy.shared.exportCsv}
              slug="iq-test-estimator"
              getRows={getCsvRows}
            />
            <button
              type="button"
              onClick={handleCopySummary}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {copied ? copy.labels.copied : copy.labels.copySummary}
            </button>
            <button
              type="button"
              onClick={handleClearSaved}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-500 hover:text-rose-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {copy.labels.clearSavedData}
            </button>
          </div>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {(
          [
            { id: "converter", label: copy.tabs.converter },
            { id: "quiz", label: copy.tabs.quiz },
            { id: "compare", label: copy.tabs.compare },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === tab.id
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SCORE CONVERTER */}
      {activeTab === "converter" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Inputs */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924] lg:col-span-5">
              {renderScenarioControls(scenarioA, setScenarioA, "iq-a")}

              {!resA.ok && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
                  {resA.errors.map((err) => (
                    <div key={err}>{copy.errors[err]}</div>
                  ))}
                </div>
              )}

              {resA.ok && resA.iqOutOfBoundsWarning && (
                <div className="rounded-lg border border-amber-400/50 bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                  {copy.warnings.outOfRange}
                </div>
              )}

              {resA.ok && resA.flynnAdjustmentPoints > 0 && (
                <div className="rounded-lg border border-sky-400/40 bg-sky-50 p-3 text-xs text-sky-900 dark:bg-sky-500/10 dark:text-sky-200">
                  {copy.warnings.flynnInformational}{" "}
                  <bdi dir="ltr" className="font-semibold tabular-nums">
                    (-{resA.flynnAdjustmentPoints.toFixed(1)} pts)
                  </bdi>
                </div>
              )}
            </section>

            {/* Primary Readouts + Cross-Scale Grid */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924] lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5">
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.iqSelected}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    {resA.iqSelectedScale.toFixed(1)}
                  </bdi>
                  <bdi dir="ltr" className="text-[11px] text-slate-500 dark:text-slate-400">
                    σ = {resA.selectedSd}
                  </bdi>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.percentile}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-sky-700 dark:text-sky-300">
                    {resA.percentile.toFixed(2)}%
                  </bdi>
                  <bdi dir="ltr" className="text-[11px] text-slate-500 dark:text-slate-400">
                    z = {resA.z >= 0 ? "+" : ""}{resA.z.toFixed(3)}
                  </bdi>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.ci95}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-lg font-extrabold tabular-nums text-slate-950 dark:text-white">
                    {resA.ci95Low.toFixed(1)} – {resA.ci95High.toFixed(1)}
                  </bdi>
                  <bdi dir="ltr" className="text-[11px] text-slate-500 dark:text-slate-400">
                    SEM ±{resA.sem.toFixed(2)}
                  </bdi>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.rarityUpper}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {copy.outputs.rarityPrefix}{" "}
                    {Math.round(resA.z >= 0 ? resA.upperTailRarity : resA.lowerTailRarity).toLocaleString(locale)}
                  </bdi>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.bands[resA.bandId].name}
                  </div>
                </div>
              </div>

              {/* Neutral Band Description */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#08111a]">
                <span className="font-bold text-slate-900 dark:text-white">
                  {copy.bands[resA.bandId].name}:{" "}
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  {copy.bands[resA.bandId].note}
                </span>
              </div>

              {/* Cross-Scale Equivalent Grid */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { label: copy.outputs.iq15, val: resA.iq15.toFixed(1) },
                  { label: copy.outputs.iq16, val: resA.iq16.toFixed(1) },
                  { label: copy.outputs.iq24, val: resA.iq24.toFixed(1) },
                  { label: copy.outputs.tScore, val: resA.tScore.toFixed(1) },
                  { label: copy.outputs.stanine, val: String(resA.stanine) },
                  { label: copy.outputs.sten, val: String(resA.sten) },
                  { label: copy.outputs.scaledScore, val: resA.scaledScore.toFixed(1) },
                  { label: copy.outputs.customScore, val: resA.customScore.toFixed(1) },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]/70"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
                    <bdi dir="ltr" className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {item.val}
                    </bdi>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Bell Curve Chart */}
          {resA.ok && resA.bellCurve.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <LiveLineChart
                title={copy.labels.bellCurveTitle}
                ariaLabel={copy.labels.bellCurveTitle}
                xLabel={copy.labels.bellCurveX}
                yLabel={copy.labels.bellCurveY}
                xFormat={(x) => String(Math.round(x))}
                yFormat={(y) => `${y.toFixed(1)}%`}
                series={[
                  {
                    id: "bellA",
                    label: `${copy.labels.bellCurveCurrent} (σ=${resA.selectedSd})`,
                    color: "#f59e0b",
                    points: resA.bellCurve.map((p) => ({ x: p.iq, y: p.densityPct })),
                  },
                ]}
                shadedBand={{
                  fromX: resA.bellCurve[0].iq,
                  toX: Math.min(resA.bellCurve[resA.bellCurve.length - 1].iq, resA.iqSelectedScale),
                  color: "#0ea5e9",
                }}
                referenceVLines={[
                  {
                    x: resA.iqSelectedScale,
                    label: `${resA.iqSelectedScale.toFixed(1)} (${resA.percentile.toFixed(1)}%)`,
                    color: "#f59e0b",
                  },
                ]}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {IQ_SCALE_PRESETS[scenarioA.scaleOption].sourceNote} ({IQ_SCALE_PRESETS[scenarioA.scaleOption].lastVerified})
                </span>
                <button
                  type="button"
                  onClick={() => setShowTable((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
                </button>
              </div>

              {showTable && (
                <div className="max-h-64 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-start text-xs">
                    <thead className="sticky top-0 bg-slate-100 text-[11px] font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      <tr>
                        <th className="px-3 py-2 text-start">IQ (σ={resA.selectedSd})</th>
                        <th className="px-3 py-2 text-end">z</th>
                        <th className="px-3 py-2 text-end">{copy.labels.bellCurveY}</th>
                        <th className="px-3 py-2 text-end">{copy.outputs.percentile}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {resA.bellCurve
                        .filter((_, idx) => idx % 4 === 0)
                        .map((pt) => (
                          <tr key={pt.z}>
                            <td className="px-3 py-1.5 tabular-nums"><bdi dir="ltr">{pt.iq.toFixed(1)}</bdi></td>
                            <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{pt.z.toFixed(2)}</bdi></td>
                            <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{pt.densityPct.toFixed(2)}%</bdi></td>
                            <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{(normalCdf(pt.z) * 100).toFixed(2)}%</bdi></td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Formulas & Standard Bands Reference */}
          <div className="grid gap-6 md:grid-cols-2">
            <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.labels.formulaCardTitle}
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li><bdi dir="ltr" className="font-mono">IQ = 100 + σ · z</bdi></li>
                <li><bdi dir="ltr" className="font-mono">z = (IQ − 100) / σ</bdi></li>
                <li><bdi dir="ltr" className="font-mono">Percentile = Φ(z) × 100%</bdi></li>
                <li><bdi dir="ltr" className="font-mono">SEM = σ · √(1 − rxx)</bdi></li>
                <li><bdi dir="ltr" className="font-mono">95% CI = IQ ± 1.96 × SEM</bdi></li>
                <li><bdi dir="ltr" className="font-mono">T = 50 + 10z | Scaled = 10 + 3z | Stanine = 5 + 2z</bdi></li>
              </ul>
            </section>

            <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.labels.bandsTableTitle}
              </h3>
              <div className="space-y-1.5 text-xs">
                {IQ_CLASSIFICATION_CONSTANTS.bands.map((b) => (
                  <div
                    key={b.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 ${
                      resA.bandId === b.id
                        ? "border-amber-500 bg-amber-500/10 font-semibold"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                      <span>{copy.bands[b.id].name}</span>
                    </span>
                    <bdi dir="ltr" className="tabular-nums text-slate-500 dark:text-slate-400">
                      {b.rangeLabel} ({b.approxSharePct})
                    </bdi>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: QUICK REASONING QUIZ */}
      {activeTab === "quiz" && (
        <div className="space-y-5">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  {copy.labels.quizTitle}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {copy.labels.quizSubtitle}
                </p>
                {isRtl && (
                  <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">
                    {copy.labels.visualNoteRtl}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {copy.labels.quizSeed}: <bdi dir="ltr">{quizSeed}</bdi>
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {copy.labels.questionProgress}: <bdi dir="ltr">{quizResult.answeredCount}/{quizResult.totalQuestions}</bdi>
                </span>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {copy.labels.newSeedRetake}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={timerEnabled}
                  onChange={(e) => setTimerEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-400 text-amber-500"
                />
                <span>{copy.labels.enableTimer}</span>
              </label>
              {timerEnabled && (
                <div className="text-xs font-bold tabular-nums text-amber-700 dark:text-amber-300">
                  {copy.labels.timerLabel}: <bdi dir="ltr">{formatDuration(elapsedSeconds)}</bdi>
                </div>
              )}
            </div>

            <details className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-[#08111a]">
              <summary className="cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.labels.pseudoNormSettings}
              </summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-300">{copy.labels.pseudoNormMean}</span>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    dir="ltr"
                    value={pseudoMeanPct}
                    onChange={(e) => setPseudoMeanPct(Number(e.target.value) || 60)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-300">{copy.labels.pseudoNormSd}</span>
                  <input
                    type="number"
                    min="5"
                    max="45"
                    dir="ltr"
                    value={pseudoSdPct}
                    onChange={(e) => setPseudoSdPct(Number(e.target.value) || 20)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-300">{copy.labels.quizSemInput}</span>
                  <input
                    type="number"
                    min="5"
                    max="25"
                    dir="ltr"
                    value={quizSem}
                    onChange={(e) => setQuizSem(Number(e.target.value) || 10)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                </label>
              </div>
            </details>

            {/* Questions List */}
            <div className="space-y-4">
              {shuffledQuiz.map((item, idx) => {
                const localizedItem = copy.quizItems[item.id];
                const selectedOpt = quizAnswers[item.id];
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#08111a]/75"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-500 dark:text-slate-400">
                        #<bdi dir="ltr">{idx + 1}</bdi> · {copy.domains[item.domain]}
                      </span>
                      <span className="rounded-md bg-slate-200/70 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {copy.labels.difficultyLabel}: <bdi dir="ltr">{item.difficulty}/5</bdi>
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                      {localizedItem.prompt}
                    </p>

                    {item.visualKind && <QuizSvgVisual kind={item.visualKind} />}

                    <div
                      role="radiogroup"
                      aria-label={localizedItem.prompt}
                      className="mt-3 grid gap-2 sm:grid-cols-2"
                    >
                      {item.shuffledOptions.map((optId) => {
                        const checked = selectedOpt === optId;
                        const isCorrect = optId === item.correctOptionId;
                        let styleClass =
                          "border-slate-200 bg-white text-slate-800 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100";
                        if (quizSubmitted) {
                          if (isCorrect) {
                            styleClass =
                              "border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200";
                          } else if (checked) {
                            styleClass =
                              "border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200";
                          }
                        } else if (checked) {
                          styleClass =
                            "border-amber-500 bg-amber-500/15 text-amber-950 dark:text-amber-200";
                        }

                        return (
                          <button
                            key={optId}
                            type="button"
                            role="radio"
                            aria-checked={checked}
                            onClick={() => {
                              if (!quizSubmitted) {
                                setQuizAnswers((prev) => ({ ...prev, [item.id]: optId }));
                              }
                            }}
                            className={`rounded-lg border px-3 py-2 text-start text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${styleClass}`}
                          >
                            {localizedItem.options[optId] ?? optId}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="mt-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-300">
                        <div>
                          <span className="font-semibold">{copy.labels.yourAnswer}: </span>
                          <span>
                            {selectedOpt ? (localizedItem.options[selectedOpt] ?? selectedOpt) : copy.labels.unanswered}
                          </span>
                          {" · "}
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                            {copy.labels.correctAnswer}: {localizedItem.options[item.correctOptionId] ?? item.correctOptionId}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-400">
                          {localizedItem.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setQuizSubmitted(true)}
                className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-400"
              >
                {copy.labels.submitQuiz}
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
              >
                {copy.labels.resetQuiz}
              </button>
            </div>
          </section>

          {quizSubmitted && (
            <section className="space-y-4 rounded-2xl border border-amber-400/50 bg-white p-5 dark:border-amber-500/35 dark:bg-[#0d1924]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-900 dark:text-amber-200">
                  {copy.labels.quizResultBadge}
                </span>
                {timerEnabled && (
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {copy.outputs.timeUsed}: <bdi dir="ltr">{formatDuration(quizResult.elapsedSeconds)}</bdi>
                  </span>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.estimatedRange}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    {quizResult.rangeLow} – {quizResult.rangeHigh}
                  </bdi>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.labels.quizRangeNote}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.rawQuizScore}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-sky-700 dark:text-sky-300">
                    {quizResult.correctCount} / {quizResult.totalQuestions}
                  </bdi>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.weightedQuizScore}:{" "}
                    <bdi dir="ltr">{quizResult.weightedPct.toFixed(1)}%</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.percentile}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {quizResult.relativePercentile.toFixed(1)}%
                  </bdi>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.labels.quizRelativePercentileNote}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                {copy.labels.practiceEffectNote}
              </p>

              <div className="grid gap-4 lg:grid-cols-2">
                <LiveBarChart
                  title={copy.labels.domainChartTitle}
                  ariaLabel={copy.labels.domainChartTitle}
                  labelA="%"
                  yFormat={(v) => `${Math.round(v)}%`}
                  items={quizResult.domainBreakdown.map((d) => ({
                    label: copy.domains[d.domain],
                    valueA: d.pct,
                    sublabel: `${d.correct}/${d.total}`,
                  }))}
                />
                <DonutChart
                  ariaLabel={copy.labels.domainChartTitle}
                  centerLabel={copy.outputs.rawQuizScore}
                  centerValue={`${quizResult.correctCount}/${quizResult.totalQuestions}`}
                  segments={quizResult.domainBreakdown.map((d, i) => ({
                    label: copy.domains[d.domain],
                    value: Math.max(0.01, d.correct),
                    displayValue: `${d.correct}/${d.total}`,
                    color: ["#f59e0b", "#0ea5e9", "#10b981", "#8b5cf6", "#ec4899"][i % 5],
                  }))}
                />
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: COMPARE A / B */}
      {activeTab === "compare" && (
        <div className="space-y-6">
          <ScenarioCompare
            title={copy.shared.deltaTitle}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            copyAToBLabel={copy.shared.copyAToB}
            resetLabel={copy.shared.reset}
            onCopyAToB={() => setScenarioB({ ...scenarioA })}
            onReset={() => {
              setScenarioA(createDefaultIqScenarioA());
              setScenarioB(createDefaultIqScenarioB());
            }}
            panelA={renderScenarioControls(scenarioA, setScenarioA, "cmp-a")}
            panelB={renderScenarioControls(scenarioB, setScenarioB, "cmp-b")}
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

          {resA.ok && resB.ok && (
            <LiveLineChart
              title={copy.labels.bellCurveTitle}
              ariaLabel={copy.labels.bellCurveTitle}
              xLabel={copy.labels.bellCurveX}
              yLabel={copy.labels.bellCurveY}
              xFormat={(x) => String(Math.round(x))}
              yFormat={(y) => `${y.toFixed(1)}%`}
              series={[
                {
                  id: "bellA",
                  label: `${copy.labels.bellCurveCurrent} (σ=${resA.selectedSd})`,
                  color: "#f59e0b",
                  points: resA.bellCurve.map((p) => ({ x: p.iq, y: p.densityPct })),
                },
                {
                  id: "bellB",
                  label: `${copy.labels.bellCurveB} (σ=${resB.selectedSd})`,
                  color: "#0ea5e9",
                  dashed: true,
                  points: resB.bellCurve.map((p) => ({ x: p.iq, y: p.densityPct })),
                },
              ]}
              referenceVLines={[
                {
                  x: resA.iqSelectedScale,
                  label: `A: ${resA.iqSelectedScale.toFixed(1)}`,
                  color: "#f59e0b",
                },
                {
                  x: resB.iqSelectedScale,
                  label: `B: ${resB.iqSelectedScale.toFixed(1)}`,
                  color: "#0ea5e9",
                },
              ]}
            />
          )}
        </div>
      )}
    </div>
  );
}
