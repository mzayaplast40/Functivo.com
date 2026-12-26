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

interface EqMRound {
  eq: string;
  hint: string;
  answer: number;
  choices: number[];
}

const POOLS: Record<Difficulty, EqMRound[]> = {
  0: [
    { eq: "2x + 3 = 11", hint: "−3 ⇒ 2x = 8 ⇒ ÷2", answer: 4, choices: [3, 4, 5, 7] },
    { eq: "3x − 2 = 10", hint: "+2 ⇒ 3x = 12 ⇒ ÷3", answer: 4, choices: [2, 3, 4, 6] },
    { eq: "2x + 5 = 17", hint: "−5 ⇒ 2x = 12 ⇒ ÷2", answer: 6, choices: [5, 6, 7, 11] },
    { eq: "4x + 1 = 13", hint: "−1 ⇒ 4x = 12 ⇒ ÷4", answer: 3, choices: [2, 3, 4, 5] },
    { eq: "5x − 5 = 20", hint: "+5 ⇒ 5x = 25 ⇒ ÷5", answer: 5, choices: [3, 4, 5, 6] },
  ],
  1: [
    { eq: "2(x + 3) = 16", hint: "÷2 ⇒ x + 3 = 8 ⇒ −3", answer: 5, choices: [4, 5, 6, 10] },
    { eq: "3(x − 2) = 15", hint: "÷3 ⇒ x − 2 = 5 ⇒ +2", answer: 7, choices: [5, 6, 7, 9] },
    { eq: "4(x + 1) = 24", hint: "÷4 ⇒ x + 1 = 6 ⇒ −1", answer: 5, choices: [4, 5, 6, 7] },
    { eq: "2(x − 4) = 6", hint: "÷2 ⇒ x − 4 = 3 ⇒ +4", answer: 7, choices: [5, 6, 7, 8] },
    { eq: "5(x + 2) = 35", hint: "÷5 ⇒ x + 2 = 7 ⇒ −2", answer: 5, choices: [3, 5, 6, 9] },
  ],
  2: [
    { eq: "4x + 2 = 2x + 10", hint: "−2x ⇒ 2x + 2 = 10 ⇒ x = 4", answer: 4, choices: [2, 3, 4, 6] },
    { eq: "5x − 3 = 2x + 9", hint: "−2x ⇒ 3x − 3 = 9 ⇒ x = 4", answer: 4, choices: [2, 4, 5, 6] },
    { eq: "3x + 7 = x + 17", hint: "−x ⇒ 2x + 7 = 17 ⇒ x = 5", answer: 5, choices: [4, 5, 6, 10] },
    { eq: "6x − 4 = 4x + 6", hint: "−4x ⇒ 2x − 4 = 6 ⇒ x = 5", answer: 5, choices: [1, 3, 5, 7] },
    { eq: "7x + 1 = 5x − 5", hint: "−5x ⇒ 2x + 1 = −5 ⇒ x = −3", answer: -3, choices: [-3, -2, 2, 3] },
  ],
};

function pickRound(diff: Difficulty, prev?: EqMRound): EqMRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.eq !== prev?.eq);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function MultiStepEquationsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui11 = MATH_GAMES_STAGE11_UI[locale] || MATH_GAMES_STAGE11_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<EqMRound>(POOLS[0][0]);
  const [showHint, setShowHint] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("multi-step-equations-solver", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setShowHint(false);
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
      setFeedback({ type: "ok", text: `${ui11.correctMsg} (x = ${puzzle.answer})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setShowHint(false);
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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui11.eqMPrompt}</p>

      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border-2 border-purple-400 bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 p-6 text-center text-white shadow-sm">
        <div className="font-mono text-3xl font-black text-amber-300 sm:text-4xl">{puzzle.eq}</div>
        <div className="mt-4">
          {showHint ? (
            <div className="inline-block rounded-xl bg-white/10 px-4 py-1.5 font-mono text-sm font-bold text-sky-200">
              {puzzle.hint}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="rounded-lg border border-sky-400/50 bg-sky-500/20 px-4 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/30"
            >
              {ui11.eqHintBtn}
            </button>
          )}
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
            x = {c < 0 ? `−${Math.abs(c)}` : c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
