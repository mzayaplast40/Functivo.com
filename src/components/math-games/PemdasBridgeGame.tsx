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

interface PemdasRound {
  expr: string;
  answer: number;
  choices: number[];
}

const POOLS: Record<Difficulty, PemdasRound[]> = {
  0: [
    { expr: "3 + 4 × 2", answer: 11, choices: [10, 11, 14, 18] },
    { expr: "10 − 2 × 3", answer: 4, choices: [4, 16, 24, 26] },
    { expr: "(3 + 4) × 2", answer: 14, choices: [11, 12, 14, 18] },
    { expr: "8 + 6 ÷ 2", answer: 11, choices: [7, 10, 11, 14] },
    { expr: "5 × 3 − 4", answer: 11, choices: [-5, 11, 15, 19] },
  ],
  1: [
    { expr: "2 + 3² × 2", answer: 20, choices: [14, 20, 38, 100] },
    { expr: "(12 − 4) ÷ 2 + 5", answer: 9, choices: [6, 9, 10, 15] },
    { expr: "4 × (5 − 2) + 3", answer: 15, choices: [15, 19, 21, 32] },
    { expr: "18 ÷ 3 × 2", answer: 12, choices: [3, 6, 12, 18] },
    { expr: "20 − (3 + 2²)", answer: 13, choices: [11, 13, 15, 19] },
  ],
  2: [
    { expr: "(2 + 3)² − 4 × 2", answer: 17, choices: [17, 21, 29, 42] },
    { expr: "3 × (4² − 10) + 6 ÷ 2", answer: 21, choices: [15, 21, 24, 30] },
    { expr: "36 ÷ (2 + 4) + 3²", answer: 15, choices: [9, 12, 15, 27] },
    { expr: "(5 + 1) × 2³ − 8", answer: 40, choices: [28, 36, 40, 48] },
    { expr: "50 − 2 × (3 + 4)²", answer: -48, choices: [-48, -14, 2, 36] },
  ],
};

function pickRound(diff: Difficulty, prev?: PemdasRound): PemdasRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.expr !== prev?.expr);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function PemdasBridgeGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui10 = MATH_GAMES_STAGE10_UI[locale] || MATH_GAMES_STAGE10_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<PemdasRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("order-of-operations-pemdas", difficulty);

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
      setFeedback({ type: "ok", text: `${ui10.correctMsg} (= ${puzzle.answer})` });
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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui10.pemdasPrompt}</p>

      {/* PEMDAS Priority Strip */}
      <div dir="ltr" className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2">
        {[
          { sym: "( )", cls: "bg-rose-500 text-white" },
          { sym: "x²", cls: "bg-amber-400 text-slate-950" },
          { sym: "× ÷", cls: "bg-sky-500 text-white" },
          { sym: "+ −", cls: "bg-emerald-500 text-white" },
        ].map((step, i) => (
          <React.Fragment key={step.sym}>
            <span className={`rounded-xl px-3.5 py-1.5 font-mono text-sm font-black shadow-sm ${step.cls}`}>
              {step.sym}
            </span>
            {i < 3 && <span className="text-slate-400">→</span>}
          </React.Fragment>
        ))}
      </div>

      {/* Expression lock card */}
      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border-2 border-amber-400 bg-slate-950 px-6 py-6 text-center shadow-sm">
        <div className="font-mono text-3xl font-black text-amber-300 sm:text-4xl">{puzzle.expr} = ?</div>
        <div className="mt-3 flex justify-center gap-2">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 w-10 rounded-full ${
                i < score ? "bg-emerald-400" : i === round ? "bg-amber-400" : "bg-slate-700"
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
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 tabular-nums hover:border-amber-400 hover:bg-amber-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            {c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
