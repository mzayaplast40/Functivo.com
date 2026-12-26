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

interface PythRound {
  a: number;
  b: number;
  c: number;
  missing: "c" | "a" | "b";
  options: number[];
}

const POOLS: Record<Difficulty, PythRound[]> = {
  0: [
    { a: 3, b: 4, c: 5, missing: "c", options: [5, 6, 7, 8] },
    { a: 6, b: 8, c: 10, missing: "c", options: [9, 10, 12, 14] },
    { a: 5, b: 12, c: 13, missing: "c", options: [13, 14, 15, 17] },
    { a: 9, b: 12, c: 15, missing: "c", options: [14, 15, 16, 18] },
  ],
  1: [
    { a: 8, b: 15, c: 17, missing: "c", options: [16, 17, 19, 21] },
    { a: 12, b: 16, c: 20, missing: "c", options: [18, 20, 22, 24] },
    { a: 7, b: 24, c: 25, missing: "c", options: [23, 25, 27, 29] },
    { a: 9, b: 40, c: 41, missing: "c", options: [40, 41, 43, 45] },
  ],
  2: [
    { a: 3, b: 4, c: 5, missing: "b", options: [2, 3, 4, 6] },
    { a: 6, b: 8, c: 10, missing: "a", options: [4, 5, 6, 7] },
    { a: 5, b: 12, c: 13, missing: "b", options: [9, 10, 11, 12] },
    { a: 8, b: 15, c: 17, missing: "a", options: [6, 8, 9, 10] },
  ],
};

function pickRound(diff: Difficulty, prev?: PythRound): PythRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.a}-${p.b}-${p.missing}` !== `${prev?.a}-${prev?.b}-${prev?.missing}`);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function PythagoreanVisualGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui8 = MATH_GAMES_STAGE8_UI[locale] || MATH_GAMES_STAGE8_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<PythRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("pythagorean-theorem-visual", difficulty);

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

  const answer = puzzle[puzzle.missing];

  const handlePick = (opt: number) => {
    if (locked || completed) return;
    setSelected(opt);
    if (opt === answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.a}² + ${puzzle.b}² = ${puzzle.c}²)` });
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

  const labelA = puzzle.missing === "a" ? "?" : String(puzzle.a);
  const labelB = puzzle.missing === "b" ? "?" : String(puzzle.b);
  const labelC = puzzle.missing === "c" ? "?" : String(puzzle.c);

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
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui8.pythPrompt}</p>
      </div>

      {/* Visual Pythagorean Theorem Squares Diagram */}
      <div dir="ltr" className="mx-auto max-w-md rounded-2xl border border-slate-300 bg-slate-900 p-4 dark:border-slate-700">
        <svg viewBox="0 0 360 220" className="mx-auto h-52 w-full max-w-[360px]" aria-hidden="true">
          {/* Square on leg a (left) */}
          <rect x="66" y="76" width="60" height="60" fill="#38bdf8" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="2.5" />
          <text x="96" y="112" textAnchor="middle" fill="#bae6fd" fontSize="15" fontWeight="800" fontFamily="monospace">
            {puzzle.missing === "a" ? "a²=?" : `${puzzle.a * puzzle.a}`}
          </text>
          {/* Square on leg b (bottom) */}
          <rect x="126" y="136" width="80" height="80" fill="#34d399" fillOpacity="0.28" stroke="#6ee7b7" strokeWidth="2.5" />
          <text x="166" y="182" textAnchor="middle" fill="#a7f3d0" fontSize="15" fontWeight="800" fontFamily="monospace">
            {puzzle.missing === "b" ? "b²=?" : `${puzzle.b * puzzle.b}`}
          </text>
          {/* Right triangle */}
          <polygon points="126,136 126,76 206,136" fill="#f8fafc" fillOpacity="0.16" stroke="#fde047" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M126 120 L142 120 L142 136" fill="none" stroke="#fde047" strokeWidth="2.5" />
          {/* Tilted square on hypotenuse c */}
          <polygon points="126,76 206,136 266,56 186,-4" fill="#fbbf24" fillOpacity="0.28" stroke="#fde047" strokeWidth="2.5" />
          <text x="196" y="68" textAnchor="middle" fill="#fef08a" fontSize="16" fontWeight="800" fontFamily="monospace">
            {puzzle.missing === "c" ? "c²=?" : `${puzzle.c * puzzle.c}`}
          </text>

          {/* Side labels */}
          <text x="115" y="109" textAnchor="end" fill="#7dd3fc" fontSize="15" fontWeight="900" fontFamily="monospace">
            {labelA}
          </text>
          <text x="166" y="154" textAnchor="middle" fill="#6ee7b7" fontSize="15" fontWeight="900" fontFamily="monospace">
            {labelB}
          </text>
          <text x="176" y="104" textAnchor="middle" fill="#fde047" fontSize="16" fontWeight="900" fontFamily="monospace">
            {labelC}
          </text>
        </svg>
      </div>

      <div dir="ltr" className="mx-auto grid max-w-md grid-cols-4 gap-3">
        {puzzle.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = locked && opt === answer;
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
                    : "border-slate-200 bg-white text-slate-900 hover:border-amber-400 hover:bg-amber-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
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
