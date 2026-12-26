"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface RoundPuzzle {
  numbers: number[];
  ascending: boolean;
}

const DEFAULT_PUZZLES: Record<Difficulty, RoundPuzzle> = {
  0: { numbers: [34, 18, 27], ascending: true },
  1: { numbers: [62, 19, 48, 25], ascending: true },
  2: { numbers: [81, 37, 94, 52, 16], ascending: false },
};

function makePuzzle(diff: Difficulty, roundIndex: number): RoundPuzzle {
  const count = diff === 0 ? 3 : diff === 1 ? 4 : 5;
  const min = diff === 0 ? 11 : 10;
  const max = diff === 0 ? 59 : 99;
  const set = new Set<number>();
  // Force at least one close pair on harder rounds to encourage tens+ones comparison
  while (set.size < count) {
    set.add(min + Math.floor(Math.random() * (max - min + 1)));
  }
  const arr = Array.from(set);
  // Shuffle
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const ascending = diff === 0 ? roundIndex % 2 === 0 : Math.random() >= 0.45;
  // Ensure initial order isn't already solved
  const sorted = [...arr].sort((a, b) => (ascending ? a - b : b - a));
  if (arr.every((v, i) => v === sorted[i])) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return { numbers: arr, ascending };
}

export function OrderingTwoDigitGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<RoundPuzzle>(DEFAULT_PUZZLES[0]);
  const [picked, setPicked] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("ordering-two-digit-numbers", difficulty);

  useEffect(() => {
    setPuzzle(makePuzzle(difficulty, 0));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPicked([]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makePuzzle(d, 0));
  }, []);

  const handlePick = (num: number) => {
    if (locked || completed || picked.includes(num)) return;
    playGameTone("pop", soundOn);
    setFeedback(null);
    const nextPicked = [...picked, num];
    setPicked(nextPicked);

    if (nextPicked.length === puzzle.numbers.length) {
      const targetOrder = [...puzzle.numbers].sort((a, b) =>
        puzzle.ascending ? a - b : b - a
      );
      const isRight = nextPicked.every((v, i) => v === targetOrder[i]);
      if (isRight) {
        const gained = wrongAttempts === 0 ? 1 : 0;
        const nextScore = score + gained;
        setScore(nextScore);
        setLocked(true);
        playGameTone("success", soundOn);
        setFeedback({ type: "ok", text: ui.correct });

        window.setTimeout(() => {
          if (round + 1 >= TOTAL_ROUNDS) {
            const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
            record(stars);
            setCompleted(true);
            playGameTone("win", soundOn);
          } else {
            const nextRound = round + 1;
            setRound(nextRound);
            setPuzzle(makePuzzle(difficulty, nextRound));
            setPicked([]);
            setWrongAttempts(0);
            setLocked(false);
            setFeedback(null);
          }
        }, 900);
      } else {
        setWrongAttempts((w) => w + 1);
        playGameTone("wrong", soundOn);
        setFeedback({ type: "err", text: ui.tryAgain });
        window.setTimeout(() => {
          setPicked([]);
        }, 650);
      }
    }
  };

  const handleUndo = () => {
    if (locked || completed || picked.length === 0) return;
    playGameTone("pop", soundOn);
    setPicked((prev) => prev.slice(0, -1));
    setFeedback(null);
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
      {/* Direction Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/80 px-5 py-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/35">
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {ui2.tapOrderPrompt}
          </div>
          <div className="flex items-center gap-2 text-base font-extrabold text-indigo-900 dark:text-amber-300">
            <span aria-hidden="true">{puzzle.ascending ? "↗" : "↘"}</span>
            <span>{puzzle.ascending ? ui2.ascending : ui2.descending}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleUndo}
          disabled={locked || picked.length === 0}
          className="min-h-[40px] rounded-lg border border-indigo-300 bg-white px-4 text-xs font-bold text-indigo-900 hover:bg-indigo-50 disabled:opacity-40 dark:border-indigo-700 dark:bg-[#08111a] dark:text-indigo-200"
        >
          {ui2.undo}
        </button>
      </div>

      {/* Illustrated Escalating / Descending Bar Slots */}
      <div
        dir="ltr"
        className="flex flex-wrap items-end justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#08111a]/70"
      >
        {puzzle.numbers.map((_, idx) => {
          const val = picked[idx];
          const barPct = puzzle.ascending
            ? 38 + idx * (62 / Math.max(1, puzzle.numbers.length - 1))
            : 100 - idx * (62 / Math.max(1, puzzle.numbers.length - 1));
          return (
            <div key={idx} className="flex flex-col items-center gap-2">
              <div className="flex h-28 items-end">
                <div
                  style={{ height: `${barPct}%` }}
                  className={`flex w-16 flex-col items-center justify-center rounded-t-xl border-2 text-xl font-extrabold tabular-nums transition-colors sm:w-20 ${
                    val !== undefined
                      ? "border-emerald-500 bg-emerald-500 text-white shadow-sm dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950"
                      : "border-dashed border-slate-300 bg-white/80 text-slate-400 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-600"
                  }`}
                >
                  {val !== undefined ? val : "?"}
                </div>
              </div>
              <span className="text-[11px] font-bold tabular-nums text-slate-500 dark:text-slate-400">
                #{idx + 1}
              </span>
            </div>
          );
        })}
      </div>

      {/* Selectable Number Tiles */}
      <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3">
        {puzzle.numbers.map((num) => {
          const used = picked.includes(num);
          return (
            <button
              key={num}
              type="button"
              onClick={() => handlePick(num)}
              disabled={locked || used}
              className={`min-h-[64px] min-w-[78px] rounded-2xl border-2 px-4 text-2xl font-extrabold tabular-nums transition-transform active:scale-95 ${
                used
                  ? "cursor-default border-slate-200 bg-slate-100 text-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-700"
                  : "border-sky-300 bg-white text-slate-900 shadow-sm hover:-translate-y-0.5 hover:border-sky-500 hover:bg-sky-50 dark:border-sky-700 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400"
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
