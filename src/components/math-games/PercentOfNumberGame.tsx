"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE6_UI } from "@/i18n/math-games-stage6-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface PctRound {
  pct: number;
  base: number;
  answer: number;
  options: number[];
}

const POOLS: Record<Difficulty, PctRound[]> = {
  0: [
    { pct: 50, base: 40, answer: 20, options: [10, 15, 20, 25] },
    { pct: 50, base: 80, answer: 40, options: [20, 30, 40, 50] },
    { pct: 10, base: 70, answer: 7, options: [7, 10, 14, 17] },
    { pct: 10, base: 120, answer: 12, options: [10, 12, 15, 24] },
    { pct: 25, base: 40, answer: 10, options: [8, 10, 12, 15] },
    { pct: 25, base: 80, answer: 20, options: [16, 20, 25, 30] },
  ],
  1: [
    { pct: 20, base: 50, answer: 10, options: [5, 10, 15, 20] },
    { pct: 30, base: 60, answer: 18, options: [12, 15, 18, 24] },
    { pct: 75, base: 40, answer: 30, options: [20, 25, 30, 35] },
    { pct: 40, base: 90, answer: 36, options: [27, 32, 36, 45] },
    { pct: 60, base: 50, answer: 30, options: [25, 30, 35, 40] },
    { pct: 25, base: 200, answer: 50, options: [25, 40, 50, 75] },
  ],
  2: [
    { pct: 15, base: 80, answer: 12, options: [8, 10, 12, 16] },
    { pct: 35, base: 200, answer: 70, options: [60, 65, 70, 75] },
    { pct: 15, base: 140, answer: 21, options: [14, 18, 21, 28] },
    { pct: 45, base: 60, answer: 27, options: [24, 27, 30, 33] },
    { pct: 65, base: 200, answer: 130, options: [120, 125, 130, 140] },
    { pct: 85, base: 80, answer: 68, options: [64, 66, 68, 72] },
  ],
};

function pickRound(diff: Difficulty, prevKey?: string): PctRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.pct}-${p.base}` !== prevKey);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function PercentOfNumberGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui6 = MATH_GAMES_STAGE6_UI[locale] || MATH_GAMES_STAGE6_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<PctRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("percent-of-a-number-hunt", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setSelected(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const handlePick = (opt: number) => {
    if (locked || completed) return;
    setSelected(opt);
    if (opt === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.pct}% × ${puzzle.base} = ${puzzle.answer})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setSelected(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, `${puzzle.pct}-${puzzle.base}`));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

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
      <div className="text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {ui6.percentPrompt}
        </p>
        <div
          dir="ltr"
          className="mt-1 inline-flex items-baseline gap-2 font-mono text-3xl font-extrabold text-sky-700 tabular-nums dark:text-amber-300"
        >
          <span>{puzzle.pct}%</span>
          <span className="text-xl text-slate-400">×</span>
          <span>{puzzle.base}</span>
          <span className="text-xl text-slate-400">= ?</span>
        </div>
      </div>

      {/* Visual 0% - 100% Ribbon Bar */}
      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border border-sky-200 bg-sky-50/70 p-5 dark:border-sky-900/60 dark:bg-[#081523]">
        <div className="relative h-14 w-full overflow-hidden rounded-xl border-2 border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
          <div
            className="flex h-full items-center justify-end bg-gradient-to-r from-emerald-500 to-teal-400 pe-2 font-mono text-sm font-extrabold text-slate-950 transition-all duration-500"
            style={{ width: `${puzzle.pct}%`, minWidth: "38px" }}
          >
            {locked ? puzzle.answer : `${puzzle.pct}%`}
          </div>
          {/* Quarter guide lines */}
          {[25, 50, 75].map((mark) => (
            <div
              key={mark}
              className="pointer-events-none absolute top-0 h-full border-s border-dashed border-slate-400/70"
              style={{ left: `${mark}%` }}
            />
          ))}
        </div>

        {/* Benchmark labels */}
        <div className="mt-2 grid grid-cols-5 font-mono text-[11px] font-bold text-slate-600 tabular-nums dark:text-slate-400">
          <span className="text-start">0% (0)</span>
          <span className="text-center">25%</span>
          <span className="text-center">50%</span>
          <span className="text-center">75%</span>
          <span className="text-end">100% ({puzzle.base})</span>
        </div>
      </div>

      {/* 4 Option tiles */}
      <div dir="ltr" className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = locked && opt === puzzle.answer;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(opt)}
              disabled={locked}
              className={`min-h-[56px] rounded-xl border-2 font-mono text-xl font-extrabold tabular-nums transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md scale-[1.04]"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-sky-400 hover:bg-sky-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
