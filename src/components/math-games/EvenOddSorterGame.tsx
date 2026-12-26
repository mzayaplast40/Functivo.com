"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE3_UI } from "@/i18n/math-games-stage3-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

function makeNumber(diff: Difficulty, prev?: number): number {
  const min = diff === 0 ? 2 : diff === 1 ? 10 : 100;
  const max = diff === 0 ? 30 : diff === 1 ? 99 : 999;
  for (let i = 0; i < 16; i++) {
    const val = min + Math.floor(Math.random() * (max - min + 1));
    if (val !== prev) return val;
  }
  return min;
}

const DEFAULT_NUM: Record<Difficulty, number> = { 0: 14, 1: 47, 2: 248 };

export function EvenOddSorterGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui3 = MATH_GAMES_STAGE3_UI[locale] || MATH_GAMES_STAGE3_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [current, setCurrent] = useState<number>(DEFAULT_NUM[0]);
  const [evenBucket, setEvenBucket] = useState<number[]>([]);
  const [oddBucket, setOddBucket] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("even-odd-sorter", difficulty);

  useEffect(() => {
    setCurrent(makeNumber(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setEvenBucket([]);
    setOddBucket([]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setCurrent(makeNumber(d));
  }, []);

  const handleSort = (choice: "even" | "odd") => {
    if (locked || completed) return;
    const isEven = current % 2 === 0;
    const correct = (choice === "even" && isEven) || (choice === "odd" && !isEven);
    if (correct) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      if (isEven) setEvenBucket((b) => [...b, current]);
      else setOddBucket((b) => [...b, current]);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui.correct} — ${current} (${isEven ? ui3.evenLabel : ui3.oddLabel})`,
      });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setCurrent((prev) => makeNumber(difficulty, prev));
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 850);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: `${ui.tryAgain} (${ui3.lastDigitHint}: ${current % 10})` });
    }
  };

  const str = String(current);
  const head = str.slice(0, -1);
  const tail = str.slice(-1);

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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
        {ui3.sortPrompt}
      </p>

      {/* Active Number Orb with Highlighted Ones Digit */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-indigo-200 bg-gradient-to-b from-indigo-50 to-white py-6 dark:border-indigo-900/60 dark:from-[#161838] dark:to-[#08111a]">
        <div
          dir="ltr"
          className="inline-flex h-28 min-w-[128px] items-center justify-center rounded-full border-4 border-amber-300 bg-amber-400/20 px-6 text-5xl font-black tabular-nums text-slate-950 shadow-sm dark:border-amber-400 dark:bg-amber-400/15 dark:text-white"
        >
          <span>{head}</span>
          <span className="underline decoration-amber-500 decoration-4 underline-offset-4 text-amber-700 dark:text-amber-300">
            {tail}
          </span>
        </div>
        <span className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {ui3.lastDigitHint}: <strong className="tabular-nums text-amber-700 dark:text-amber-300">{tail}</strong>
        </span>
      </div>

      {/* Two Sorting Bins */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleSort("even")}
          disabled={locked}
          className="flex min-h-[146px] flex-col items-center justify-between rounded-2xl border-2 border-teal-400 bg-gradient-to-b from-teal-50 to-teal-100/70 p-4 transition-transform hover:-translate-y-0.5 hover:border-teal-500 active:scale-95 disabled:opacity-70 dark:border-teal-600 dark:from-teal-950/60 dark:to-[#062422]"
        >
          <div className="text-center">
            <div className="text-xl font-black text-teal-900 dark:text-teal-200">{ui3.evenLabel}</div>
            <div dir="ltr" className="mt-0.5 text-xs font-bold tabular-nums text-teal-700 dark:text-teal-400">
              0 · 2 · 4 · 6 · 8
            </div>
          </div>
          <div dir="ltr" className="mt-3 flex min-h-[34px] flex-wrap justify-center gap-1.5">
            {evenBucket.map((n, i) => (
              <span
                key={i}
                className="inline-flex h-8 min-w-[36px] items-center justify-center rounded-lg bg-teal-600 px-2 text-xs font-extrabold tabular-nums text-white"
              >
                {n}
              </span>
            ))}
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSort("odd")}
          disabled={locked}
          className="flex min-h-[146px] flex-col items-center justify-between rounded-2xl border-2 border-orange-400 bg-gradient-to-b from-orange-50 to-orange-100/70 p-4 transition-transform hover:-translate-y-0.5 hover:border-orange-500 active:scale-95 disabled:opacity-70 dark:border-orange-600 dark:from-orange-950/60 dark:to-[#291506]"
        >
          <div className="text-center">
            <div className="text-xl font-black text-orange-900 dark:text-orange-200">{ui3.oddLabel}</div>
            <div dir="ltr" className="mt-0.5 text-xs font-bold tabular-nums text-orange-700 dark:text-orange-400">
              1 · 3 · 5 · 7 · 9
            </div>
          </div>
          <div dir="ltr" className="mt-3 flex min-h-[34px] flex-wrap justify-center gap-1.5">
            {oddBucket.map((n, i) => (
              <span
                key={i}
                className="inline-flex h-8 min-w-[36px] items-center justify-center rounded-lg bg-orange-600 px-2 text-xs font-extrabold tabular-nums text-white"
              >
                {n}
              </span>
            ))}
          </div>
        </button>
      </div>
    </MathGameShell>
  );
}
