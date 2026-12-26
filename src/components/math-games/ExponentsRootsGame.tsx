"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE10_UI } from "@/i18n/math-games-stage10-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface ExpRound {
  expr: string;
  hint: string;
  answer: number;
  choices: number[];
}

const POOLS: Record<Difficulty, ExpRound[]> = {
  0: [
    { expr: "3²", hint: "3 × 3", answer: 9, choices: [6, 8, 9, 12] },
    { expr: "5²", hint: "5 × 5", answer: 25, choices: [10, 20, 25, 30] },
    { expr: "√16", hint: "? × ? = 16", answer: 4, choices: [2, 4, 8, 16] },
    { expr: "√36", hint: "? × ? = 36", answer: 6, choices: [5, 6, 9, 18] },
    { expr: "2³", hint: "2 × 2 × 2", answer: 8, choices: [6, 8, 9, 12] },
  ],
  1: [
    { expr: "3³", hint: "3 × 3 × 3", answer: 27, choices: [9, 18, 27, 81] },
    { expr: "√81", hint: "?² = 81", answer: 9, choices: [7, 8, 9, 11] },
    { expr: "2⁴", hint: "2×2×2×2", answer: 16, choices: [8, 12, 16, 32] },
    { expr: "√144", hint: "?² = 144", answer: 12, choices: [10, 11, 12, 14] },
    { expr: "∛27", hint: "?³ = 27", answer: 3, choices: [3, 6, 9, 13] },
  ],
  2: [
    { expr: "4³", hint: "4 × 4 × 4", answer: 64, choices: [12, 16, 48, 64] },
    { expr: "∛64", hint: "?³ = 64", answer: 4, choices: [4, 6, 8, 16] },
    { expr: "2⁵", hint: "2×2×2×2×2", answer: 32, choices: [10, 16, 25, 32] },
    { expr: "√169", hint: "?² = 169", answer: 13, choices: [11, 12, 13, 14] },
    { expr: "7⁰", hint: "a⁰ = 1 (a≠0)", answer: 1, choices: [0, 1, 7, 49] },
  ],
};

function pickRound(diff: Difficulty, prev?: ExpRound): ExpRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.expr !== prev?.expr);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function ExponentsRootsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui10 = MATH_GAMES_STAGE10_UI[locale] || MATH_GAMES_STAGE10_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<ExpRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("exponents-square-roots-tower", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const handlePick = (c: number) => {
    if (locked || completed) return;
    if (c === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui10.correctMsg} (${puzzle.expr} = ${puzzle.answer})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui10.tryAgainMsg });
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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui10.expPrompt}</p>

      {/* Tower progress blocks */}
      <div dir="ltr" className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-purple-300 bg-gradient-to-b from-purple-900 to-indigo-950 p-6 text-white shadow-sm">
        <div className="flex items-end gap-2">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <div
              key={i}
              style={{ height: `${18 + i * 10}px` }}
              className={`w-10 rounded-t-lg transition-colors ${
                i < score ? "bg-amber-400" : i === round ? "bg-sky-400" : "bg-white/20"
              }`}
            />
          ))}
        </div>
        <div className="mt-2 font-mono text-5xl font-black text-amber-300">{puzzle.expr}</div>
        <div className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs font-bold text-purple-100">
          {puzzle.hint}
        </div>
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
        {puzzle.choices.map((c) => (
          <button
            key={c}
            type="button"
            disabled={locked}
            onClick={() => handlePick(c)}
            dir="ltr"
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 tabular-nums hover:border-purple-400 hover:bg-purple-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            {c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
