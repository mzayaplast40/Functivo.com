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

interface ShareRound {
  total: number;
  baskets: number;
}

const DEFAULT_ROUND: Record<Difficulty, ShareRound> = {
  0: { total: 12, baskets: 3 },
  1: { total: 16, baskets: 4 },
  2: { total: 24, baskets: 6 },
};

function makeShareRound(diff: Difficulty, prevKey?: string): ShareRound {
  const minB = diff === 0 ? 2 : diff === 1 ? 3 : 3;
  const maxB = diff === 0 ? 3 : diff === 1 ? 4 : 6;
  const minQ = diff === 0 ? 2 : diff === 1 ? 3 : 4;
  const maxQ = diff === 0 ? 5 : diff === 1 ? 6 : 7;
  for (let i = 0; i < 16; i++) {
    const baskets = minB + Math.floor(Math.random() * (maxB - minB + 1));
    const q = minQ + Math.floor(Math.random() * (maxQ - minQ + 1));
    const total = baskets * q;
    if (`${total}/${baskets}` !== prevKey) return { total, baskets };
  }
  return DEFAULT_ROUND[diff];
}

export function EqualSharingDivisionGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui4 = MATH_GAMES_STAGE4_UI[locale] || MATH_GAMES_STAGE4_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<ShareRound>(DEFAULT_ROUND[0]);
  const [perBasket, setPerBasket] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("equal-sharing-division", difficulty);

  useEffect(() => {
    setPuzzle(makeShareRound(difficulty));
  }, [difficulty]);

  const quotient = puzzle.total / puzzle.baskets;
  const dealt = perBasket * puzzle.baskets;
  const remaining = Math.max(0, puzzle.total - dealt);
  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPerBasket(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makeShareRound(d));
  }, []);

  const handleDeal = () => {
    if (locked || completed || remaining < puzzle.baskets) return;
    playGameTone("pop", soundOn);
    setPerBasket((p) => p + 1);
    setFeedback(null);
  };

  const handleUndo = () => {
    if (locked || completed || perBasket <= 0) return;
    playGameTone("pop", soundOn);
    setPerBasket((p) => Math.max(0, p - 1));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (perBasket === quotient) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.total} ÷ ${puzzle.baskets} = ${quotient})` });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle((prev) => makeShareRound(difficulty, `${prev.total}/${prev.baskets}`));
          setPerBasket(0);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: `${ui.tryAgain} (${remaining} left)` });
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
      {/* Equation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-5 py-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/35">
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {ui4.sharePrompt}
        </span>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-2xl font-black tabular-nums text-white shadow-sm dark:bg-amber-400 dark:text-slate-950"
        >
          <span>{puzzle.total}</span>
          <span>÷</span>
          <span>{puzzle.baskets}</span>
          <span>=</span>
          <span>{locked ? quotient : perBasket}</span>
        </div>
      </div>

      {/* Remaining Pool */}
      <div className="rounded-xl border border-dashed border-rose-300 bg-rose-50/50 p-4 dark:border-rose-800/70 dark:bg-rose-950/20">
        <div className="mb-2 flex items-center justify-end text-xs font-bold text-rose-700 dark:text-rose-300">
          <span dir="ltr" className="tabular-nums">{remaining} / {puzzle.total}</span>
        </div>
        <div className="flex min-h-[38px] flex-wrap items-center justify-center gap-2">
          {remaining === 0 ? (
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">✓ 0</span>
          ) : (
            Array.from({ length: remaining }).map((_, idx) => (
              <span
                key={idx}
                className="inline-block h-6 w-6 rounded-full bg-rose-500 shadow-sm ring-2 ring-rose-200 dark:ring-rose-800"
                aria-hidden="true"
              />
            ))
          )}
        </div>
      </div>

      {/* Baskets Grid */}
      <div
        dir="ltr"
        className={`grid gap-3 ${
          puzzle.baskets <= 3
            ? "grid-cols-2 sm:grid-cols-3"
            : puzzle.baskets === 4
            ? "grid-cols-2 sm:grid-cols-4"
            : "grid-cols-2 sm:grid-cols-3"
        }`}
      >
        {Array.from({ length: puzzle.baskets }).map((_, bIdx) => (
          <div
            key={bIdx}
            className="flex min-h-[124px] flex-col justify-between rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-amber-50 to-amber-100/70 p-3 dark:border-amber-700 dark:from-[#261a08] dark:to-[#1a1104]"
          >
            <div className="flex flex-wrap justify-center gap-1.5">
              {Array.from({ length: perBasket }).map((__, i) => (
                <span
                  key={i}
                  className="inline-block h-5 w-5 rounded-full bg-rose-500 shadow-sm"
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className="mt-2 rounded-lg bg-amber-600/90 py-1 text-center text-xs font-extrabold tabular-nums text-white dark:bg-amber-500 dark:text-slate-950">
              {ui4.perBasket}: {perBasket}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={handleDeal}
          disabled={locked || remaining < puzzle.baskets}
          className="min-h-[50px] rounded-xl bg-rose-500 px-4 text-sm font-extrabold text-white transition-transform hover:bg-rose-400 active:scale-95 disabled:opacity-40"
        >
          {ui4.dealOneAll}
        </button>
        <button
          type="button"
          onClick={handleUndo}
          disabled={locked || perBasket <= 0}
          className="min-h-[50px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50 active:scale-95 disabled:opacity-40 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100"
        >
          {ui4.undoDeal}
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={locked}
          className="min-h-[50px] rounded-xl bg-emerald-600 px-4 text-sm font-extrabold text-white transition-transform hover:bg-emerald-500 active:scale-95 disabled:opacity-50"
        >
          {ui.check}
        </button>
      </div>
    </MathGameShell>
  );
}
