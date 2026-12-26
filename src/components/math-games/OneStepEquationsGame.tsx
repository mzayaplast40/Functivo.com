"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE11_UI } from "@/i18n/math-games-stage11-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface Eq1Round {
  left: string;
  right: string;
  step: string;
  answer: number;
  choices: number[];
}

const POOLS: Record<Difficulty, Eq1Round[]> = {
  0: [
    { left: "x + 4", right: "11", step: "− 4", answer: 7, choices: [6, 7, 8, 15] },
    { left: "x + 6", right: "14", step: "− 6", answer: 8, choices: [6, 8, 9, 20] },
    { left: "x − 3", right: "9", step: "+ 3", answer: 12, choices: [6, 10, 12, 15] },
    { left: "x + 5", right: "12", step: "− 5", answer: 7, choices: [5, 7, 8, 17] },
    { left: "x − 7", right: "4", step: "+ 7", answer: 11, choices: [3, 9, 11, 14] },
  ],
  1: [
    { left: "3x", right: "18", step: "÷ 3", answer: 6, choices: [5, 6, 9, 15] },
    { left: "4x", right: "28", step: "÷ 4", answer: 7, choices: [6, 7, 8, 24] },
    { left: "x ÷ 5", right: "4", step: "× 5", answer: 20, choices: [9, 15, 20, 25] },
    { left: "6x", right: "42", step: "÷ 6", answer: 7, choices: [6, 7, 8, 36] },
    { left: "x ÷ 3", right: "8", step: "× 3", answer: 24, choices: [5, 11, 21, 24] },
  ],
  2: [
    { left: "x + 9", right: "4", step: "− 9", answer: -5, choices: [-5, 5, 13, -13] },
    { left: "−2x", right: "14", step: "÷ (−2)", answer: -7, choices: [-7, 7, -12, 12] },
    { left: "x − 5", right: "−2", step: "+ 5", answer: 3, choices: [-7, -3, 3, 7] },
    { left: "5x", right: "−30", step: "÷ 5", answer: -6, choices: [-6, 6, -25, 25] },
    { left: "x + 12", right: "7", step: "− 12", answer: -5, choices: [-19, -5, 5, 19] },
  ],
};

function pickRound(diff: Difficulty, prev?: Eq1Round): Eq1Round {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.left !== prev?.left || p.right !== prev?.right);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function OneStepEquationsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui11 = MATH_GAMES_STAGE11_UI[locale] || MATH_GAMES_STAGE11_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<Eq1Round>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("one-step-equations-balance", difficulty);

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
      setFeedback({ type: "ok", text: `${ui11.correctMsg} (${puzzle.step} → x = ${puzzle.answer})` });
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
      setFeedback({ type: "err", text: ui11.tryAgainMsg });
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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui11.eq1Prompt}</p>

      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-sky-50 p-4 dark:border-emerald-900/50 dark:from-[#07201a] dark:to-[#081d2c]">
        <svg viewBox="0 0 460 160" className="h-auto w-full" role="img" aria-label="Equation balance scale">
          <rect x="220" y="78" width="20" height="58" rx="6" fill="#94a3b8" />
          <rect x="175" y="130" width="110" height="16" rx="8" fill="#64748b" />
          <rect x="64" y="70" width="332" height="14" rx="7" fill="#eab308" />
          <circle cx="230" cy="77" r="11" fill="#0f172a" stroke="#eab308" strokeWidth="3" />
          <rect x="44" y="18" width="132" height="52" rx="12" fill="#0284c7" />
          <text x="110" y="51" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="900" fontFamily="ui-monospace,monospace">
            {puzzle.left}
          </text>
          <rect x="284" y="18" width="132" height="52" rx="12" fill="#e11d48" />
          <text x="350" y="51" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="900" fontFamily="ui-monospace,monospace">
            {puzzle.right}
          </text>
        </svg>
        <div className="mt-1 text-center font-mono text-xs font-bold text-slate-600 dark:text-emerald-200">
          {locked ? `${puzzle.step}  ⇒  x = ${puzzle.answer}` : `${puzzle.left} = ${puzzle.right}`}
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
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 tabular-nums hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            x = {c < 0 ? `−${Math.abs(c)}` : c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
