"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE4_UI } from "@/i18n/math-games-stage4-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface Target {
  rows: number;
  cols: number;
}

const DEFAULT_TARGET: Record<Difficulty, Target> = {
  0: { rows: 3, cols: 4 },
  1: { rows: 4, cols: 5 },
  2: { rows: 5, cols: 7 },
};

const ROW_COLORS = [
  "bg-amber-400 border-amber-500",
  "bg-emerald-400 border-emerald-500",
  "bg-sky-400 border-sky-500",
  "bg-violet-400 border-violet-500",
  "bg-rose-400 border-rose-500",
  "bg-cyan-400 border-cyan-500",
  "bg-orange-400 border-orange-500",
  "bg-teal-400 border-teal-500",
  "bg-pink-400 border-pink-500",
];

function makeTarget(diff: Difficulty, prev?: Target): Target {
  const min = diff === 0 ? 2 : diff === 1 ? 3 : 4;
  const max = diff === 0 ? 5 : diff === 1 ? 7 : 9;
  for (let i = 0; i < 16; i++) {
    const rows = min + Math.floor(Math.random() * (max - min + 1));
    const cols = min + Math.floor(Math.random() * (max - min + 1));
    if (!prev || rows !== prev.rows || cols !== prev.cols) return { rows, cols };
  }
  return DEFAULT_TARGET[diff];
}

export function ArraysRepeatedAdditionGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui4 = MATH_GAMES_STAGE4_UI[locale] || MATH_GAMES_STAGE4_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<Target>(DEFAULT_TARGET[0]);
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(2);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("arrays-repeated-addition", difficulty);

  useEffect(() => {
    setTarget(makeTarget(difficulty));
  }, [difficulty]);

  const maxDim = difficulty === 0 ? 5 : difficulty === 1 ? 7 : 9;
  const total = rows * cols;
  const targetTotal = target.rows * target.cols;
  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setRows(2);
    setCols(2);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setTarget(makeTarget(d));
  }, []);

  const bump = (axis: "r" | "c", delta: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setFeedback(null);
    if (axis === "r") setRows((v) => Math.max(1, Math.min(maxDim, v + delta)));
    else setCols((v) => Math.max(1, Math.min(maxDim, v + delta)));
  };

  const handleCheck = () => {
    if (locked || completed) return;
    const exactMatch = rows === target.rows && cols === target.cols;
    if (exactMatch) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${rows} × ${cols} = ${targetTotal})` });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setTarget((prev) => makeTarget(difficulty, prev));
          setRows(2);
          setCols(2);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: `${ui.tryAgain} (${rows} × ${cols} = ${total})` });
    }
  };

  const repeatedStr = Array.from({ length: rows }, () => cols).join(" + ");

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
      {/* Prompt Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/80 px-5 py-3.5 dark:border-sky-900/60 dark:bg-sky-950/35">
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {ui4.buildArrayPrompt}
        </span>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-2xl font-black tabular-nums text-white shadow-sm dark:bg-amber-400 dark:text-slate-950"
        >
          <span>{target.rows}</span>
          <span>×</span>
          <span>{target.cols}</span>
          <span>=</span>
          <span>{locked ? targetTotal : "?"}</span>
        </div>
      </div>

      {/* Interactive Array Grid */}
      <div
        dir="ltr"
        className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#08111a]/75"
      >
        <div className="flex flex-col gap-2">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div key={rIdx} className="flex items-center gap-2">
              <span className="w-6 text-end text-xs font-bold tabular-nums text-slate-400 dark:text-slate-500">
                {rIdx + 1}
              </span>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
                {Array.from({ length: cols }).map((__, cIdx) => (
                  <span
                    key={cIdx}
                    className={`inline-block h-6 w-6 rounded-full border-2 sm:h-7 sm:w-7 ${ROW_COLORS[rIdx % ROW_COLORS.length]}`}
                  />
                ))}
              </div>
              <span className="w-8 text-xs font-extrabold tabular-nums text-slate-500 dark:text-slate-400">
                {cols}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-center text-sm font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:bg-[#0d1924] dark:text-amber-300">
          {repeatedStr} = {total} ({rows} × {cols})
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-[#0d1924]">
          <button
            type="button"
            onClick={() => bump("r", -1)}
            disabled={locked || rows <= 1}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 bg-slate-50 text-lg font-black text-slate-900 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            −
          </button>
          <div className="text-center">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{ui4.rowsLabel}</div>
            <div className="text-xl font-black tabular-nums text-slate-950 dark:text-white">{rows}</div>
          </div>
          <button
            type="button"
            onClick={() => bump("r", 1)}
            disabled={locked || rows >= maxDim}
            className="min-h-[44px] min-w-[44px] rounded-lg bg-sky-600 text-lg font-black text-white hover:bg-sky-500 disabled:opacity-40"
          >
            +
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-[#0d1924]">
          <button
            type="button"
            onClick={() => bump("c", -1)}
            disabled={locked || cols <= 1}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 bg-slate-50 text-lg font-black text-slate-900 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            −
          </button>
          <div className="text-center">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{ui4.colsLabel}</div>
            <div className="text-xl font-black tabular-nums text-slate-950 dark:text-white">{cols}</div>
          </div>
          <button
            type="button"
            onClick={() => bump("c", 1)}
            disabled={locked || cols >= maxDim}
            className="min-h-[44px] min-w-[44px] rounded-lg bg-emerald-600 text-lg font-black text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={handleCheck}
          disabled={locked}
          className="min-h-[58px] rounded-xl bg-amber-500 px-6 text-base font-extrabold text-slate-950 transition-transform hover:bg-amber-400 active:scale-95 disabled:opacity-50"
        >
          {ui.check}
        </button>
      </div>
    </MathGameShell>
  );
}
