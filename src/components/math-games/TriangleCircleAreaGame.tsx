"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE8_UI } from "@/i18n/math-games-stage8-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface AreaRound {
  kind: "triangle" | "circle";
  a: number; // base or radius
  b?: number; // height
  answer: number;
  options: number[];
}

const POOLS: Record<Difficulty, AreaRound[]> = {
  0: [
    { kind: "triangle", a: 4, b: 3, answer: 6, options: [6, 7, 12, 14] },
    { kind: "triangle", a: 6, b: 4, answer: 12, options: [10, 12, 18, 24] },
    { kind: "triangle", a: 8, b: 3, answer: 12, options: [11, 12, 16, 24] },
    { kind: "triangle", a: 5, b: 4, answer: 10, options: [9, 10, 15, 20] },
  ],
  1: [
    { kind: "triangle", a: 8, b: 5, answer: 20, options: [18, 20, 30, 40] },
    { kind: "triangle", a: 10, b: 6, answer: 30, options: [25, 30, 45, 60] },
    { kind: "triangle", a: 12, b: 5, answer: 30, options: [24, 30, 36, 60] },
    { kind: "triangle", a: 9, b: 6, answer: 27, options: [24, 27, 36, 54] },
  ],
  2: [
    { kind: "circle", a: 2, answer: 12.56, options: [6.28, 12.56, 15.7, 25.12] },
    { kind: "circle", a: 3, answer: 28.26, options: [18.84, 24.5, 28.26, 31.4] },
    { kind: "circle", a: 5, answer: 78.5, options: [31.4, 62.8, 78.5, 84.2] },
    { kind: "triangle", a: 14, b: 7, answer: 49, options: [42, 49, 63, 98] },
  ],
};

function pickRound(diff: Difficulty, prev?: AreaRound): AreaRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.kind}-${p.a}-${p.b}` !== `${prev?.kind}-${prev?.a}-${prev?.b}`);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function TriangleCircleAreaGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui8 = MATH_GAMES_STAGE8_UI[locale] || MATH_GAMES_STAGE8_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<AreaRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("triangle-circle-area-lab", difficulty);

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
      setFeedback({ type: "ok", text: `${ui.correct} (A = ${puzzle.answer})` });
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
          setPuzzle(pickRound(difficulty, puzzle));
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
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui8.tcPrompt}</p>
        <div dir="ltr" className="mt-1 font-mono text-sm font-bold text-indigo-700 dark:text-amber-300">
          {puzzle.kind === "triangle" ? "A = ½ × b × h" : "A = π × r²  (π = 3.14)"}
        </div>
      </div>

      <div dir="ltr" className="mx-auto max-w-sm rounded-2xl border border-indigo-200 bg-slate-900 p-4 dark:border-indigo-900/60">
        {puzzle.kind === "triangle" ? (
          <svg viewBox="0 0 280 180" className="mx-auto h-44 w-64" aria-hidden="true">
            <polygon points="36,144 244,144 140,28" fill="#10b981" fillOpacity="0.3" stroke="#6ee7b7" strokeWidth="4" strokeLinejoin="round" />
            <line x1="140" y1="28" x2="140" y2="144" stroke="#fde047" strokeWidth="3" strokeDasharray="6 4" />
            <path d="M140 128 L156 128 L156 144" fill="none" stroke="#fde047" strokeWidth="2.5" />
            <text x="140" y="168" textAnchor="middle" fill="#a7f3d0" fontSize="18" fontWeight="800" fontFamily="monospace">
              b = {puzzle.a}
            </text>
            <text x="164" y="92" textAnchor="start" fill="#fde047" fontSize="18" fontWeight="800" fontFamily="monospace">
              h = {puzzle.b}
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 280 180" className="mx-auto h-44 w-64" aria-hidden="true">
            <circle cx="140" cy="90" r="68" fill="#38bdf8" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="4" />
            <line x1="140" y1="90" x2="208" y2="90" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
            <circle cx="140" cy="90" r="5" fill="#fde047" />
            <text x="174" y="80" textAnchor="middle" fill="#fde047" fontSize="18" fontWeight="800" fontFamily="monospace">
              r = {puzzle.a}
            </text>
          </svg>
        )}
      </div>

      <div dir="ltr" className="mx-auto grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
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
                    : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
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
