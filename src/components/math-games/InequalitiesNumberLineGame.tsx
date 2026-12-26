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

interface IneqRound {
  boundary: number;
  dir: "right" | "left";
  inclusive: boolean;
  answer: string;
  choices: string[];
}

const POOLS: Record<Difficulty, IneqRound[]> = {
  0: [
    { boundary: 2, dir: "right", inclusive: false, answer: "x > 2", choices: ["x > 2", "x ≥ 2", "x < 2", "x ≤ 2"] },
    { boundary: 0, dir: "left", inclusive: true, answer: "x ≤ 0", choices: ["x < 0", "x ≤ 0", "x > 0", "x ≥ 0"] },
    { boundary: 3, dir: "right", inclusive: true, answer: "x ≥ 3", choices: ["x > 3", "x ≥ 3", "x < 3", "x ≤ 3"] },
    { boundary: 1, dir: "left", inclusive: false, answer: "x < 1", choices: ["x < 1", "x ≤ 1", "x > 1", "x ≥ 1"] },
    { boundary: 4, dir: "left", inclusive: true, answer: "x ≤ 4", choices: ["x < 4", "x ≤ 4", "x > 4", "x ≥ 4"] },
  ],
  1: [
    { boundary: -2, dir: "right", inclusive: false, answer: "x > −2", choices: ["x > −2", "x ≥ −2", "x < −2", "x ≤ −2"] },
    { boundary: -3, dir: "left", inclusive: true, answer: "x ≤ −3", choices: ["x < −3", "x ≤ −3", "x > −3", "x ≥ −3"] },
    { boundary: -1, dir: "right", inclusive: true, answer: "x ≥ −1", choices: ["x > −1", "x ≥ −1", "x < −1", "x ≤ −1"] },
    { boundary: -4, dir: "left", inclusive: false, answer: "x < −4", choices: ["x < −4", "x ≤ −4", "x > −4", "x ≥ −4"] },
    { boundary: 2, dir: "left", inclusive: false, answer: "x < 2", choices: ["x < 2", "x ≤ 2", "x > 2", "x ≥ 2"] },
  ],
  2: [
    { boundary: -5, dir: "right", inclusive: true, answer: "x ≥ −5", choices: ["x > −5", "x ≥ −5", "x < −5", "x ≤ −5"] },
    { boundary: 5, dir: "left", inclusive: false, answer: "x < 5", choices: ["x < 5", "x ≤ 5", "x > 5", "x ≥ 5"] },
    { boundary: -2, dir: "left", inclusive: true, answer: "x ≤ −2", choices: ["x < −2", "x ≤ −2", "x > −2", "x ≥ −2"] },
    { boundary: 3, dir: "right", inclusive: false, answer: "x > 3", choices: ["x > 3", "x ≥ 3", "x < 3", "x ≤ 3"] },
    { boundary: -4, dir: "right", inclusive: false, answer: "x > −4", choices: ["x > −4", "x ≥ −4", "x < −4", "x ≤ −4"] },
  ],
};

function pickRound(diff: Difficulty, prev?: IneqRound): IneqRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.answer !== prev?.answer);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function InequalitiesNumberLineGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui11 = MATH_GAMES_STAGE11_UI[locale] || MATH_GAMES_STAGE11_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<IneqRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("inequalities-number-line", difficulty);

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
      setFeedback({ type: "ok", text: `${ui11.correctMsg} (${puzzle.answer})` });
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

  // Number line -6..+6 mapped to x=40..440
  const xOf = (v: number) => 240 + (v / 6) * 200;
  const bx = xOf(puzzle.boundary);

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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui11.ineqPrompt}</p>

      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border border-sky-200 bg-slate-900 p-4 shadow-sm dark:border-sky-800">
        <svg viewBox="0 0 480 128" className="h-auto w-full" role="img" aria-label="Inequality number line">
          <line x1="28" y1="60" x2="452" y2="60" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          {/* Highlighted ray */}
          {puzzle.dir === "right" ? (
            <>
              <line x1={bx} y1="60" x2="444" y2="60" stroke="#34d399" strokeWidth="10" strokeLinecap="round" />
              <polygon points="462,60 440,46 440,74" fill="#34d399" />
            </>
          ) : (
            <>
              <line x1="36" y1="60" x2={bx} y2="60" stroke="#34d399" strokeWidth="10" strokeLinecap="round" />
              <polygon points="18,60 40,46 40,74" fill="#34d399" />
            </>
          )}
          {/* Ticks */}
          {[-6, -4, -2, 0, 2, 4, 6].map((v) => (
            <g key={v}>
              <line x1={xOf(v)} y1="50" x2={xOf(v)} y2="70" stroke="#cbd5e1" strokeWidth="2.5" />
              <text x={xOf(v)} y="96" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="800" fontFamily="ui-monospace,monospace">
                {v < 0 ? `−${Math.abs(v)}` : v}
              </text>
            </g>
          ))}
          {/* Boundary circle */}
          <circle
            cx={bx}
            cy="60"
            r="11"
            fill={puzzle.inclusive ? "#34d399" : "#0f172a"}
            stroke="#fde047"
            strokeWidth="4"
          />
        </svg>
        <div className="mt-1 flex items-center justify-center gap-6 text-[11px] font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full border-2 border-amber-300 bg-slate-950" />
            {ui11.ineqOpen}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full border-2 border-amber-300 bg-emerald-400" />
            {ui11.ineqClosed}
          </span>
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
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            {c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
