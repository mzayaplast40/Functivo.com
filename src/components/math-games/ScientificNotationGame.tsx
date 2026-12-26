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

interface SciRound {
  standard: string;
  answer: string;
  choices: string[];
}

const POOLS: Record<Difficulty, SciRound[]> = {
  0: [
    { standard: "3,000", answer: "3 × 10³", choices: ["3 × 10²", "3 × 10³", "3 × 10⁴", "30 × 10³"] },
    { standard: "50,000", answer: "5 × 10⁴", choices: ["5 × 10³", "5 × 10⁴", "5 × 10⁵", "50 × 10⁴"] },
    { standard: "700", answer: "7 × 10²", choices: ["7 × 10¹", "7 × 10²", "7 × 10³", "0.7 × 10²"] },
    { standard: "900,000", answer: "9 × 10⁵", choices: ["9 × 10⁴", "9 × 10⁵", "9 × 10⁶", "90 × 10⁵"] },
    { standard: "4,000,000", answer: "4 × 10⁶", choices: ["4 × 10⁵", "4 × 10⁶", "4 × 10⁷", "40 × 10⁶"] },
  ],
  1: [
    { standard: "4,500", answer: "4.5 × 10³", choices: ["4.5 × 10²", "4.5 × 10³", "45 × 10³", "4.5 × 10⁴"] },
    { standard: "620,000", answer: "6.2 × 10⁵", choices: ["6.2 × 10⁴", "6.2 × 10⁵", "62 × 10⁵", "6.2 × 10⁶"] },
    { standard: "1,250,000", answer: "1.25 × 10⁶", choices: ["1.25 × 10⁵", "1.25 × 10⁶", "12.5 × 10⁶", "1.25 × 10⁷"] },
    { standard: "84,000", answer: "8.4 × 10⁴", choices: ["8.4 × 10³", "8.4 × 10⁴", "84 × 10⁴", "8.4 × 10⁵"] },
    { standard: "3,900,000", answer: "3.9 × 10⁶", choices: ["3.9 × 10⁵", "3.9 × 10⁶", "3.9 × 10⁷", "39 × 10⁶"] },
  ],
  2: [
    { standard: "0.004", answer: "4 × 10⁻³", choices: ["4 × 10⁻²", "4 × 10⁻³", "4 × 10⁻⁴", "4 × 10³"] },
    { standard: "0.00072", answer: "7.2 × 10⁻⁴", choices: ["7.2 × 10⁻³", "7.2 × 10⁻⁴", "7.2 × 10⁻⁵", "7.2 × 10⁴"] },
    { standard: "0.056", answer: "5.6 × 10⁻²", choices: ["5.6 × 10⁻¹", "5.6 × 10⁻²", "5.6 × 10⁻³", "56 × 10⁻²"] },
    { standard: "0.00009", answer: "9 × 10⁻⁵", choices: ["9 × 10⁻⁴", "9 × 10⁻⁵", "9 × 10⁻⁶", "9 × 10⁵"] },
    { standard: "0.00315", answer: "3.15 × 10⁻³", choices: ["3.15 × 10⁻²", "3.15 × 10⁻³", "3.15 × 10⁻⁴", "31.5 × 10⁻³"] },
  ],
};

function pickRound(diff: Difficulty, prev?: SciRound): SciRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.standard !== prev?.standard);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function ScientificNotationGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui10 = MATH_GAMES_STAGE10_UI[locale] || MATH_GAMES_STAGE10_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<SciRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("scientific-notation-rocket", difficulty);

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

  const handlePick = (c: string) => {
    if (locked || completed) return;
    if (c === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui10.correctMsg} (${puzzle.answer})` });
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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui10.sciPrompt}</p>

      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border border-indigo-400/50 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6 text-center shadow-sm">
        <div className="mb-2 text-xs font-bold uppercase tracking-widest text-sky-300">a × 10ⁿ (1 ≤ a &lt; 10)</div>
        <div className="font-mono text-4xl font-black text-amber-300 tabular-nums sm:text-5xl">
          {puzzle.standard}
        </div>
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 w-8 rounded-full ${
                i < score ? "bg-sky-400" : i === round ? "bg-amber-400" : "bg-white/20"
              }`}
            />
          ))}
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
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-lg font-black text-slate-900 tabular-nums hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            {c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
