"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE12_UI } from "@/i18n/math-games-stage12-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

type StatKind = "mean" | "median" | "mode";

interface MmmRound {
  initial: number[];
  targetStat: StatKind;
  targetValue: number;
  minV: number;
  maxV: number;
}

const DOT_COLORS = ["#38bdf8", "#34d399", "#f472b6", "#a78bfa", "#fb923c"];

const POOLS: Record<Difficulty, MmmRound[]> = {
  0: [
    { initial: [1, 2, 4, 5], targetStat: "mean", targetValue: 4, minV: 0, maxV: 8 },
    { initial: [1, 3, 5, 6, 7], targetStat: "median", targetValue: 4, minV: 0, maxV: 8 },
    { initial: [2, 3, 4, 5, 6], targetStat: "mode", targetValue: 5, minV: 0, maxV: 8 },
    { initial: [2, 2, 5, 7], targetStat: "mean", targetValue: 5, minV: 0, maxV: 8 },
    { initial: [1, 4, 6, 6, 7], targetStat: "median", targetValue: 5, minV: 0, maxV: 8 },
  ],
  1: [
    { initial: [1, 2, 3, 6, 8], targetStat: "mean", targetValue: 5, minV: 0, maxV: 9 },
    { initial: [0, 2, 5, 7, 9], targetStat: "median", targetValue: 4, minV: 0, maxV: 9 },
    { initial: [1, 3, 4, 6, 8], targetStat: "mode", targetValue: 3, minV: 0, maxV: 9 },
    { initial: [2, 3, 4, 5, 6], targetStat: "mean", targetValue: 6, minV: 0, maxV: 9 },
    { initial: [1, 1, 4, 7, 9], targetStat: "median", targetValue: 6, minV: 0, maxV: 9 },
  ],
  2: [
    { initial: [1, 2, 4, 7, 9], targetStat: "mean", targetValue: 6, minV: 0, maxV: 10 },
    { initial: [2, 3, 4, 8, 10], targetStat: "median", targetValue: 5, minV: 0, maxV: 10 },
    { initial: [0, 2, 5, 8, 9], targetStat: "mode", targetValue: 7, minV: 0, maxV: 10 },
    { initial: [1, 1, 2, 6, 10], targetStat: "mean", targetValue: 5, minV: 0, maxV: 10 },
    { initial: [3, 4, 5, 8, 10], targetStat: "mean", targetValue: 7, minV: 0, maxV: 10 },
  ],
};

function calcMean(arr: number[]): number {
  const s = arr.reduce((a, b) => a + b, 0);
  return Math.round((s / arr.length) * 100) / 100;
}

function calcMedian(arr: number[]): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

function calcModes(arr: number[]): number[] {
  const counts = new Map<number, number>();
  for (const v of arr) counts.set(v, (counts.get(v) || 0) + 1);
  const maxC = Math.max(...counts.values());
  if (maxC <= 1) return [];
  return [...counts.entries()]
    .filter(([, c]) => c === maxC)
    .map(([v]) => v)
    .sort((a, b) => a - b);
}

function pickRound(diff: Difficulty, prev?: MmmRound): MmmRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((r) => !(r.targetStat === prev?.targetStat && r.targetValue === prev?.targetValue));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function MeanMedianModeLabGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui12 = MATH_GAMES_STAGE12_UI[locale] || MATH_GAMES_STAGE12_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<MmmRound>(POOLS[0][0]);
  const [dots, setDots] = useState<number[]>(POOLS[0][0].initial);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("mean-median-mode-lab", difficulty);

  useEffect(() => {
    const r = pickRound(difficulty);
    setPuzzle(r);
    setDots([...r.initial]);
  }, [difficulty]);

  const mean = calcMean(dots);
  const median = calcMedian(dots);
  const modes = calcModes(dots);

  const targetLabel =
    puzzle.targetStat === "mean"
      ? ui12.mmmTargetMean
      : puzzle.targetStat === "median"
        ? ui12.mmmTargetMedian
        : ui12.mmmTargetMode;

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    const r = pickRound(d);
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPuzzle(r);
    setDots([...r.initial]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
  }, []);

  const moveDot = (idx: number, delta: number) => {
    if (locked || completed) return;
    setDots((prev) =>
      prev.map((v, i) => (i === idx ? Math.max(puzzle.minV, Math.min(puzzle.maxV, v + delta)) : v))
    );
  };

  const handleCheck = () => {
    if (locked || completed) return;
    const isOk =
      puzzle.targetStat === "mean"
        ? Math.abs(mean - puzzle.targetValue) < 0.001
        : puzzle.targetStat === "median"
          ? Math.abs(median - puzzle.targetValue) < 0.001
          : modes.length === 1 && modes[0] === puzzle.targetValue;

    if (isOk) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: ui12.correctMsg });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          const next = pickRound(difficulty, puzzle);
          setRound((r) => r + 1);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(next);
          setDots([...next.initial]);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui12.tryAgainMsg });
    }
  };

  const svgW = 540;
  const svgH = 190;
  const padX = 36;
  const span = puzzle.maxV - puzzle.minV;
  const toX = (v: number) => padX + ((v - puzzle.minV) / span) * (svgW - padX * 2);

  // Stack dots sharing the same integer position
  const stackSeen = new Map<number, number>();
  const plotted = dots.map((val, idx) => {
    const level = stackSeen.get(val) || 0;
    stackSeen.set(val, level + 1);
    return { val, idx, cx: toX(val), cy: 112 - level * 26 };
  });

  const meanX = toX(mean);

  return (
    <MathGameShell
      ui={ui}
      difficulty={difficulty}
      onDifficultyChange={startFresh}
      round={round}
      score={score}
      bestStars={best}
      soundOn={soundOn}
      onToggleSound={() => setSoundOn((s) => !s)}
      onReset={() => startFresh(difficulty)}
      completed={completed}
      earnedStars={earnedStars}
      feedback={feedback}
      timerOnLabel={ui2.timerOn}
      timerOffLabel={ui2.timerOff}
    >
      <div className="space-y-4">
        <div className="text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui12.mmmReadPrompt}</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {targetLabel} = <span className="text-amber-500">{puzzle.targetValue}</span>
          </p>
        </div>

        <div className="mx-auto grid max-w-md grid-cols-3 gap-2 text-center" dir="ltr">
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-2 dark:border-sky-800 dark:bg-sky-950/60">
            <div className="text-[11px] font-bold uppercase text-sky-700 dark:text-sky-300">{ui12.mmmTargetMean}</div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white">{mean}</div>
          </div>
          <div className="rounded-xl border border-pink-200 bg-pink-50 p-2 dark:border-pink-800 dark:bg-pink-950/60">
            <div className="text-[11px] font-bold uppercase text-pink-700 dark:text-pink-300">{ui12.mmmTargetMedian}</div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white">{median}</div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 dark:border-emerald-800 dark:bg-emerald-950/60">
            <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">{ui12.mmmTargetMode}</div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white">{modes.length ? modes.join(", ") : "—"}</div>
          </div>
        </div>

        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900" dir="ltr">
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full">
            {/* Fulcrum for Mean */}
            <polygon points={`${meanX},136 ${meanX - 14},164 ${meanX + 14},164`} fill="#f59e0b" />
            <text x={meanX} y={180} textAnchor="middle" className="fill-amber-600 text-[11px] font-extrabold dark:fill-amber-300">
              ▲ {mean}
            </text>

            {/* Number line */}
            <line x1={padX} y1={130} x2={svgW - padX} y2={130} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth={4} strokeLinecap="round" />
            {Array.from({ length: span + 1 }, (_, i) => {
              const v = puzzle.minV + i;
              const x = toX(v);
              return (
                <g key={v}>
                  <line x1={x} y1={124} x2={x} y2={136} className="stroke-slate-500 dark:stroke-slate-400" strokeWidth={2} />
                  <text x={x} y={152} textAnchor="middle" className="fill-slate-600 text-[12px] font-bold dark:fill-slate-300">
                    {v}
                  </text>
                </g>
              );
            })}

            {/* Data dots */}
            {plotted.map((d) => (
              <g key={d.idx} className="transition-all duration-200">
                <circle cx={d.cx} cy={d.cy} r={12} fill={DOT_COLORS[d.idx % DOT_COLORS.length]} stroke="#ffffff" strokeWidth={2.5} />
                <text x={d.cx} y={d.cy + 4} textAnchor="middle" className="fill-slate-950 text-[10px] font-extrabold">
                  {d.val}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="mx-auto flex max-w-xl flex-wrap justify-center gap-2" dir="ltr">
          {dots.map((val, i) => (
            <div key={i} className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-700 dark:bg-slate-800">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: DOT_COLORS[i % DOT_COLORS.length] }} />
              <button
                type="button"
                onClick={() => moveDot(i, -1)}
                disabled={locked || completed}
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-200 text-lg font-bold text-slate-900 hover:bg-slate-300 disabled:opacity-50 dark:bg-slate-700 dark:text-white"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-extrabold text-slate-900 dark:text-white">{val}</span>
              <button
                type="button"
                onClick={() => moveDot(i, 1)}
                disabled={locked || completed}
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-500 text-lg font-bold text-white hover:bg-sky-600 disabled:opacity-50"
              >
                +
              </button>
            </div>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleCheck}
            disabled={locked || completed}
            className="min-h-[44px] rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
          >
            {ui12.checkBtn}
          </button>
        </div>
      </div>
    </MathGameShell>
  );
}
