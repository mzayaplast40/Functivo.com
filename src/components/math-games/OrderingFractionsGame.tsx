"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE5_UI } from "@/i18n/math-games-stage5-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface LineRound {
  num: number;
  den: number;
}

const DEFAULT_ROUND: LineRound = { num: 3, den: 4 };

function makeLineRound(diff: Difficulty, prevKey?: string): LineRound {
  const dens = diff === 0 ? [2, 4] : diff === 1 ? [3, 5, 6] : [6, 8, 10];
  for (let i = 0; i < 16; i++) {
    const den = dens[Math.floor(Math.random() * dens.length)];
    const num = 1 + Math.floor(Math.random() * (den - 1));
    if (`${num}/${den}` !== prevKey) return { num, den };
  }
  return DEFAULT_ROUND;
}

export function OrderingFractionsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui5 = MATH_GAMES_STAGE5_UI[locale] || MATH_GAMES_STAGE5_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<LineRound>(DEFAULT_ROUND);
  const [pickedTick, setPickedTick] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("comparing-ordering-fractions", difficulty);

  useEffect(() => {
    setPuzzle(makeLineRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPickedTick(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makeLineRound(d));
  }, []);

  const handleTick = (idx: number) => {
    if (locked || completed) return;
    setPickedTick(idx);
    if (idx === puzzle.num) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.num}/${puzzle.den})` });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle((prev) => makeLineRound(difficulty, `${prev.num}/${prev.den}`));
          setPickedTick(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const ticks = Array.from({ length: puzzle.den + 1 }, (_, i) => i);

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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-5 py-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/35">
        <div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {ui5.placeOnLinePrompt}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{ui5.orderAscPrompt}</p>
        </div>
        <span
          dir="ltr"
          className="inline-flex h-12 min-w-[74px] items-center justify-center rounded-xl bg-amber-400 px-3.5 text-2xl font-black tabular-nums text-slate-950 shadow-sm"
        >
          {puzzle.num} / {puzzle.den}
        </span>
      </div>

      {/* Interactive 0–1 Number Line */}
      <div dir="ltr" className="rounded-2xl border border-slate-200 bg-white px-5 py-8 shadow-inner dark:border-slate-800 dark:bg-[#08111a]">
        <div className="relative mx-auto max-w-2xl">
          {/* Base Line */}
          <div className="absolute left-0 right-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-slate-200 dark:bg-slate-700" />
          {/* Filled preview on lock */}
          {locked && (
            <div
              className="absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${(puzzle.num / puzzle.den) * 100}%` }}
            />
          )}

          {/* Tick Buttons */}
          <div className="relative flex items-center justify-between">
            {ticks.map((idx) => {
              const isEnd = idx === 0 || idx === puzzle.den;
              const isCorrect = locked && idx === puzzle.num;
              const isWrong = !locked && pickedTick === idx && idx !== puzzle.num;
              return (
                <div key={idx} className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTick(idx)}
                    disabled={locked || isEnd}
                    aria-label={`${idx}/${puzzle.den}`}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-xs font-black tabular-nums transition-transform active:scale-90 sm:h-12 sm:w-12 ${
                      isEnd
                        ? "cursor-default border-slate-700 bg-slate-900 text-white dark:border-slate-200 dark:bg-white dark:text-slate-950"
                        : isCorrect
                        ? "border-emerald-600 bg-emerald-500 text-white scale-110"
                        : isWrong
                        ? "border-rose-500 bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200"
                        : "border-sky-400 bg-white text-slate-700 hover:scale-105 hover:border-amber-400 hover:bg-amber-50 dark:border-sky-600 dark:bg-[#0d1924] dark:text-slate-200"
                    }`}
                  >
                    {idx === 0 ? "0" : idx === puzzle.den ? "1" : isCorrect ? `${idx}/${puzzle.den}` : "·"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Helpful denominator label */}
      <div dir="ltr" className="text-center text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
        0 → 1 ({puzzle.den} equal steps)
      </div>
    </MathGameShell>
  );
}
