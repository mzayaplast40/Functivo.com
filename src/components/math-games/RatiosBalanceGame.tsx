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

interface RatioRound {
  a: number;
  b: number;
  c: number | null; // null means missing
  d: number | null;
  answer: number;
  options: number[];
}

const POOLS: Record<Difficulty, RatioRound[]> = {
  0: [
    { a: 1, b: 2, c: 2, d: null, answer: 4, options: [3, 4, 5, 6] },
    { a: 1, b: 3, c: 2, d: null, answer: 6, options: [4, 5, 6, 9] },
    { a: 2, b: 3, c: 4, d: null, answer: 6, options: [5, 6, 7, 8] },
    { a: 1, b: 4, c: null, d: 8, answer: 2, options: [2, 3, 4, 6] },
    { a: 2, b: 5, c: 4, d: null, answer: 10, options: [8, 9, 10, 12] },
    { a: 3, b: 4, c: null, d: 8, answer: 6, options: [4, 5, 6, 7] },
  ],
  1: [
    { a: 2, b: 3, c: 6, d: null, answer: 9, options: [8, 9, 10, 12] },
    { a: 3, b: 5, c: 9, d: null, answer: 15, options: [12, 14, 15, 18] },
    { a: 4, b: 5, c: null, d: 20, answer: 16, options: [12, 15, 16, 18] },
    { a: 3, b: 4, c: 12, d: null, answer: 16, options: [14, 15, 16, 20] },
    { a: 5, b: 6, c: null, d: 18, answer: 15, options: [12, 15, 16, 20] },
    { a: 2, b: 7, c: 6, d: null, answer: 21, options: [14, 18, 21, 24] },
  ],
  2: [
    { a: 3, b: 7, c: 12, d: null, answer: 28, options: [21, 24, 28, 32] },
    { a: 4, b: 9, c: null, d: 27, answer: 12, options: [9, 12, 15, 16] },
    { a: 5, b: 8, c: 20, d: null, answer: 32, options: [24, 28, 32, 40] },
    { a: 6, b: 10, c: null, d: 5, answer: 3, options: [2, 3, 4, 5] },
    { a: 9, b: 12, c: 3, d: null, answer: 4, options: [3, 4, 6, 8] },
    { a: 7, b: 4, c: null, d: 20, answer: 35, options: [28, 32, 35, 42] },
  ],
};

function pickRound(diff: Difficulty, prevKey?: string): RatioRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.a}:${p.b}` !== prevKey);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function RatiosBalanceGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui6 = MATH_GAMES_STAGE6_UI[locale] || MATH_GAMES_STAGE6_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<RatioRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("ratios-proportions-balance", difficulty);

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
      const rc = puzzle.c === null ? opt : puzzle.c;
      const rd = puzzle.d === null ? opt : puzzle.d;
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.a}:${puzzle.b} = ${rc}:${rd})` });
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
          setPuzzle(pickRound(difficulty, `${puzzle.a}:${puzzle.b}`));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  // Beam tilt in degrees
  const tiltDeg =
    selected === null
      ? -7
      : selected === puzzle.answer
        ? 0
        : selected > puzzle.answer
          ? 8
          : -8;

  const rightC = puzzle.c === null ? (selected ?? "?") : puzzle.c;
  const rightD = puzzle.d === null ? (selected ?? "?") : puzzle.d;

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
          {ui6.ratioPrompt}
        </p>
        <div
          className={`mt-1 inline-flex items-center gap-1.5 text-xs font-bold ${
            tiltDeg === 0 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-300"
          }`}
        >
          <span>{tiltDeg === 0 ? ui6.balancedLabel : ui6.tiltedLabel}</span>
        </div>
      </div>

      {/* SVG Balance Scale */}
      <div dir="ltr" className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-slate-50 p-4 dark:border-emerald-900/50 dark:from-[#0b2321] dark:to-[#08111a]">
        <svg viewBox="0 0 460 190" className="mx-auto h-48 w-full max-w-[460px]" aria-hidden="true">
          {/* Base & Fulcrum */}
          <rect x="175" y="164" width="110" height="14" rx="7" className="fill-slate-400 dark:fill-slate-600" />
          <polygon points="230,96 205,164 255,164" className="fill-amber-400 dark:fill-amber-500" />

          {/* Pivoting Beam */}
          <g
            transform={`rotate(${tiltDeg} 230 96)`}
            style={{ transition: "transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)" }}
          >
            <rect x="44" y="88" width="372" height="14" rx="7" className="fill-slate-700 dark:fill-slate-200" />
            <circle cx="230" cy="95" r="9" className="fill-amber-400 stroke-slate-800 dark:stroke-slate-900" strokeWidth="3" />

            {/* Left pan */}
            <rect x="38" y="34" width="136" height="54" rx="12" className="fill-white stroke-sky-500 dark:fill-[#0d1924] dark:stroke-sky-400" strokeWidth="2.5" />
            <text x="106" y="69" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="26" fontWeight="800" fontFamily="monospace">
              {puzzle.a} : {puzzle.b}
            </text>

            {/* Right pan */}
            <rect
              x="286"
              y="34"
              width="136"
              height="54"
              rx="12"
              className={
                tiltDeg === 0
                  ? "fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/60 dark:stroke-emerald-400"
                  : "fill-white stroke-amber-500 dark:fill-[#0d1924] dark:stroke-amber-400"
              }
              strokeWidth="2.5"
            />
            <text x="354" y="69" textAnchor="middle" className="fill-slate-900 dark:fill-amber-200" fontSize="26" fontWeight="800" fontFamily="monospace">
              {rightC} : {rightD}
            </text>
          </g>
        </svg>
      </div>

      {/* 4 Answer buttons */}
      <div dir="ltr" className="mx-auto grid max-w-md grid-cols-4 gap-3">
        {puzzle.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = locked && opt === puzzle.answer;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(opt)}
              disabled={locked}
              className={`min-h-[54px] rounded-xl border-2 font-mono text-xl font-extrabold tabular-nums transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md scale-[1.04]"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-emerald-400 hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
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
