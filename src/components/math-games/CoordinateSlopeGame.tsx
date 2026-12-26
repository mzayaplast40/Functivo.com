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

type CoordRound =
  | { kind: "point"; x: number; y: number; answer: string; choices: string[] }
  | { kind: "slope"; x1: number; y1: number; x2: number; y2: number; answer: string; choices: string[] };

const POOLS: Record<Difficulty, CoordRound[]> = {
  0: [
    { kind: "point", x: 3, y: 2, answer: "(3, 2)", choices: ["(3, 2)", "(2, 3)", "(−3, 2)", "(3, −2)"] },
    { kind: "point", x: -2, y: 4, answer: "(−2, 4)", choices: ["(−2, 4)", "(2, 4)", "(4, −2)", "(−2, −4)"] },
    { kind: "point", x: -3, y: -1, answer: "(−3, −1)", choices: ["(−3, −1)", "(−1, −3)", "(3, −1)", "(−3, 1)"] },
    { kind: "point", x: 4, y: -3, answer: "(4, −3)", choices: ["(4, −3)", "(−3, 4)", "(4, 3)", "(−4, −3)"] },
    { kind: "point", x: 0, y: 3, answer: "(0, 3)", choices: ["(0, 3)", "(3, 0)", "(0, −3)", "(−3, 0)"] },
  ],
  1: [
    { kind: "slope", x1: 0, y1: 0, x2: 2, y2: 2, answer: "1", choices: ["1", "2", "−1", "0"] },
    { kind: "slope", x1: 0, y1: 0, x2: 2, y2: 4, answer: "2", choices: ["1", "2", "3", "1/2"] },
    { kind: "slope", x1: -2, y1: -1, x2: 2, y2: 3, answer: "1", choices: ["1", "2", "−1", "4"] },
    { kind: "slope", x1: -3, y1: 2, x2: 3, y2: 2, answer: "0", choices: ["0", "1", "2", "−2"] },
    { kind: "slope", x1: -1, y1: -3, x2: 1, y2: 3, answer: "3", choices: ["1", "2", "3", "−3"] },
  ],
  2: [
    { kind: "slope", x1: -2, y1: 3, x2: 2, y2: -1, answer: "−1", choices: ["−1", "1", "−2", "2"] },
    { kind: "slope", x1: -1, y1: 4, x2: 2, y2: -2, answer: "−2", choices: ["−2", "2", "−1", "−3"] },
    { kind: "slope", x1: -2, y1: 0, x2: 2, y2: 2, answer: "1/2", choices: ["1/2", "2", "−1/2", "1"] },
    { kind: "slope", x1: -3, y1: 1, x2: 3, y2: -1, answer: "−1/3", choices: ["−1/3", "1/3", "−3", "3"] },
    { kind: "slope", x1: 0, y1: 4, x2: 2, y2: -2, answer: "−3", choices: ["−3", "3", "−2", "−1/3"] },
  ],
};

function pickRound(diff: Difficulty, prev?: CoordRound): CoordRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => JSON.stringify(p) !== JSON.stringify(prev));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function CoordinateSlopeGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui11 = MATH_GAMES_STAGE11_UI[locale] || MATH_GAMES_STAGE11_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<CoordRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("coordinate-plane-slope-finder", difficulty);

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

  // Map -5..5 onto 20..260 (step 24)
  const gx = (x: number) => 140 + x * 24;
  const gy = (y: number) => 140 - y * 24;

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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
        {puzzle.kind === "point" ? ui11.coordPromptPoint : ui11.coordPromptSlope}
      </p>

      <div dir="ltr" className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-slate-700 bg-slate-950 p-4 shadow-sm">
        <svg viewBox="0 0 280 280" className="h-64 w-64 sm:h-72 sm:w-72" role="img" aria-label="4-quadrant coordinate plane">
          {Array.from({ length: 11 }).map((_, i) => {
            const v = i - 5;
            return (
              <g key={v}>
                <line x1={gx(v)} y1="20" x2={gx(v)} y2="260" stroke={v === 0 ? "#cbd5e1" : "#1e293b"} strokeWidth={v === 0 ? 2.5 : 1} />
                <line x1="20" y1={gy(v)} x2="260" y2={gy(v)} stroke={v === 0 ? "#cbd5e1" : "#1e293b"} strokeWidth={v === 0 ? 2.5 : 1} />
                {v !== 0 && v % 2 === 0 && (
                  <>
                    <text x={gx(v)} y="153" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="ui-monospace,monospace">
                      {v}
                    </text>
                    <text x="131" y={gy(v) + 3} textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="ui-monospace,monospace">
                      {v}
                    </text>
                  </>
                )}
              </g>
            );
          })}
          <text x="266" y="144" fill="#38bdf8" fontSize="11" fontWeight="900">x</text>
          <text x="136" y="13" fill="#38bdf8" fontSize="11" fontWeight="900">y</text>

          {puzzle.kind === "point" ? (
            <>
              <circle cx={gx(puzzle.x)} cy={gy(puzzle.y)} r="9" fill="#facc15" stroke="#0f172a" strokeWidth="2.5" />
              <circle cx={gx(puzzle.x)} cy={gy(puzzle.y)} r="3.5" fill="#ef4444" />
            </>
          ) : (
            <>
              <line x1={gx(puzzle.x1)} y1={gy(puzzle.y1)} x2={gx(puzzle.x2)} y2={gy(puzzle.y1)} stroke="#fde047" strokeWidth="2" strokeDasharray="4 3" />
              <line x1={gx(puzzle.x2)} y1={gy(puzzle.y1)} x2={gx(puzzle.x2)} y2={gy(puzzle.y2)} stroke="#fb7185" strokeWidth="2" strokeDasharray="4 3" />
              <line x1={gx(puzzle.x1)} y1={gy(puzzle.y1)} x2={gx(puzzle.x2)} y2={gy(puzzle.y2)} stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
              <circle cx={gx(puzzle.x1)} cy={gy(puzzle.y1)} r="7" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
              <circle cx={gx(puzzle.x2)} cy={gy(puzzle.y2)} r="7" fill="#fb7185" stroke="#0f172a" strokeWidth="2" />
            </>
          )}
        </svg>
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
        {puzzle.choices.map((c) => (
          <button
            key={c}
            type="button"
            disabled={locked}
            onClick={() => handlePick(c)}
            dir="ltr"
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 hover:border-sky-400 hover:bg-sky-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            {puzzle.kind === "slope" ? `m = ${c}` : c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
