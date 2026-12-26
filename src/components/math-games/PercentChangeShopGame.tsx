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

interface ShopRound {
  price: number;
  pct: number;
  isIncrease: boolean;
  answer: number;
  options: number[];
  icon: "bag" | "book" | "headphones" | "sneaker" | "watch";
}

const POOLS: Record<Difficulty, ShopRound[]> = {
  0: [
    { price: 100, pct: 20, isIncrease: false, answer: 80, options: [70, 75, 80, 90], icon: "bag" },
    { price: 50, pct: 10, isIncrease: false, answer: 45, options: [40, 42, 45, 48], icon: "book" },
    { price: 80, pct: 25, isIncrease: false, answer: 60, options: [55, 60, 65, 70], icon: "headphones" },
    { price: 40, pct: 50, isIncrease: false, answer: 20, options: [15, 20, 25, 30], icon: "sneaker" },
    { price: 60, pct: 10, isIncrease: false, answer: 54, options: [50, 52, 54, 56], icon: "watch" },
    { price: 100, pct: 35, isIncrease: false, answer: 65, options: [55, 60, 65, 75], icon: "bag" },
  ],
  1: [
    { price: 120, pct: 25, isIncrease: false, answer: 90, options: [80, 85, 90, 95], icon: "headphones" },
    { price: 50, pct: 20, isIncrease: true, answer: 60, options: [55, 58, 60, 65], icon: "book" },
    { price: 90, pct: 30, isIncrease: false, answer: 63, options: [60, 63, 66, 70], icon: "sneaker" },
    { price: 40, pct: 25, isIncrease: true, answer: 50, options: [45, 48, 50, 55], icon: "bag" },
    { price: 200, pct: 15, isIncrease: false, answer: 170, options: [165, 170, 175, 185], icon: "watch" },
    { price: 80, pct: 10, isIncrease: true, answer: 88, options: [84, 86, 88, 92], icon: "book" },
  ],
  2: [
    { price: 80, pct: 15, isIncrease: false, answer: 68, options: [64, 65, 68, 72], icon: "sneaker" },
    { price: 60, pct: 35, isIncrease: true, answer: 81, options: [75, 78, 81, 84], icon: "headphones" },
    { price: 140, pct: 15, isIncrease: false, answer: 119, options: [115, 119, 125, 126], icon: "watch" },
    { price: 200, pct: 12, isIncrease: true, answer: 224, options: [212, 220, 224, 232], icon: "bag" },
    { price: 160, pct: 35, isIncrease: false, answer: 104, options: [96, 104, 112, 120], icon: "sneaker" },
    { price: 120, pct: 15, isIncrease: true, answer: 138, options: [132, 135, 138, 144], icon: "headphones" },
  ],
};

function ShopIcon({ kind }: { kind: ShopRound["icon"] }) {
  const cls = "h-12 w-12 text-amber-600 dark:text-amber-300";
  switch (kind) {
    case "bag":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M6 7h12l1.5 13h-15z" />
          <path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
      );
    case "book":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z" />
          <path d="M6 17h14" />
        </svg>
      );
    case "headphones":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
          <rect x="3" y="13" width="4" height="6" rx="2" />
          <rect x="17" y="13" width="4" height="6" rx="2" />
        </svg>
      );
    case "watch":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="6" />
          <path d="M12 9v3l2 1" />
          <path d="M9 3h6l1 3H8zM9 21h6l1-3H8z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M3 16h18v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
          <path d="M4 16l3-6 4 2 4-5 5 6v3" />
        </svg>
      );
  }
}

function pickRound(diff: Difficulty, prevKey?: string): ShopRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.price}-${p.pct}-${p.isIncrease}` !== prevKey);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function PercentChangeShopGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui6 = MATH_GAMES_STAGE6_UI[locale] || MATH_GAMES_STAGE6_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<ShopRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("percent-change-discounts-shop", difficulty);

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
      const sign = puzzle.isIncrease ? "+" : "−";
      const delta = Math.abs(puzzle.answer - puzzle.price);
      setFeedback({ type: "ok", text: `${ui.correct} ($${puzzle.price} ${sign} $${delta} = $${puzzle.answer})` });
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
          setPuzzle(pickRound(difficulty, `${puzzle.price}-${puzzle.pct}-${puzzle.isIncrease}`));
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
          {ui6.newPricePrompt}
        </p>
      </div>

      {/* Price tag showcase card */}
      <div className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-rose-50 p-6 dark:border-amber-900/50 dark:from-[#231413] dark:via-[#0d1924] dark:to-[#1a131c]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-amber-200 bg-white dark:border-amber-800/60 dark:bg-[#08111a]">
            <ShopIcon kind={puzzle.icon} />
          </div>

          <div className="flex-1 text-center">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {ui6.originalPriceLabel}
            </div>
            <div dir="ltr" className="font-mono text-4xl font-black text-slate-900 tabular-nums dark:text-white">
              ${puzzle.price}
            </div>
          </div>

          <div
            className={`rounded-2xl border-2 px-4 py-3 text-center ${
              puzzle.isIncrease
                ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-500/60 dark:bg-rose-950/60 dark:text-rose-300"
            }`}
          >
            <div className="text-[11px] font-bold">
              {puzzle.isIncrease ? ui6.shopIncreaseLabel : ui6.shopDiscountLabel}
            </div>
            <div dir="ltr" className="font-mono text-2xl font-black tabular-nums">
              {puzzle.isIncrease ? `+${puzzle.pct}%` : `−${puzzle.pct}%`}
            </div>
          </div>
        </div>

        {/* Visual bar comparing original vs final proportion */}
        <div dir="ltr" className="mt-5 space-y-1.5">
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                puzzle.isIncrease ? "bg-emerald-500" : "bg-rose-400"
              }`}
              style={{
                width: `${puzzle.isIncrease ? 100 : Math.max(10, 100 - puzzle.pct)}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 4 Price register buttons */}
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
                    : "border-slate-200 bg-white text-slate-900 hover:border-amber-400 hover:bg-amber-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
              }`}
            >
              ${opt}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
