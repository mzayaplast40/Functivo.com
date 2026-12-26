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

type AbsRound =
  | { kind: "dist"; n: number; choices: number[] }
  | { kind: "compare"; a: number; b: number; answer: "<" | "=" | ">" };

const POOLS: Record<Difficulty, AbsRound[]> = {
  0: [
    { kind: "dist", n: -5, choices: [-5, 0, 5, 10] },
    { kind: "dist", n: -8, choices: [-8, 4, 8, 9] },
    { kind: "dist", n: 6, choices: [-6, 0, 3, 6] },
    { kind: "dist", n: -3, choices: [-3, 1, 3, 6] },
    { kind: "dist", n: -9, choices: [-9, 6, 8, 9] },
  ],
  1: [
    { kind: "compare", a: -6, b: 4, answer: ">" },
    { kind: "compare", a: -5, b: 5, answer: "=" },
    { kind: "compare", a: -2, b: -7, answer: "<" },
    { kind: "compare", a: -9, b: 8, answer: ">" },
    { kind: "compare", a: 3, b: -3, answer: "=" },
  ],
  2: [
    { kind: "compare", a: -12, b: 11, answer: ">" },
    { kind: "dist", n: -14, choices: [-14, 7, 13, 14] },
    { kind: "compare", a: -8, b: -10, answer: "<" },
    { kind: "compare", a: -15, b: 15, answer: "=" },
    { kind: "dist", n: -11, choices: [-11, 10, 11, 12] },
  ],
};

function fmtAbs(n: number): string {
  return n < 0 ? `|−${Math.abs(n)}|` : `|${n}|`;
}

function pickRound(diff: Difficulty, prev?: AbsRound): AbsRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => JSON.stringify(p) !== JSON.stringify(prev));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function AbsoluteValueGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui10 = MATH_GAMES_STAGE10_UI[locale] || MATH_GAMES_STAGE10_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<AbsRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("absolute-value-distance", difficulty);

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

  const handleCheck = (ok: boolean, detail: string) => {
    if (locked || completed) return;
    if (ok) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui10.correctMsg} (${detail})` });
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

  const maxSpan = puzzle.kind === "dist" ? Math.max(10, Math.abs(puzzle.n) + 1) : Math.max(10, Math.abs(puzzle.a), Math.abs(puzzle.b)) + 1;
  const xOf = (v: number) => 240 + (v / maxSpan) * 200;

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
        {puzzle.kind === "dist" ? ui10.absPromptDist : ui10.absPromptCompare}
      </p>

      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-teal-50 p-4 dark:border-indigo-900/50 dark:from-[#0f1730] dark:to-[#082026]">
        <div className="mb-2 text-center font-mono text-2xl font-black text-indigo-900 dark:text-amber-300">
          {puzzle.kind === "dist"
            ? `${fmtAbs(puzzle.n)} = ?`
            : `${fmtAbs(puzzle.a)}  ?  ${fmtAbs(puzzle.b)}`}
        </div>
        <svg viewBox="0 0 480 120" className="h-auto w-full" role="img" aria-label="Absolute value number line">
          <line x1="24" y1="74" x2="456" y2="74" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <circle cx={xOf(0)} cy="74" r="7" fill="#eab308" stroke="#0f172a" strokeWidth="2" />
          <text x={xOf(0)} y="102" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300" fontSize="13" fontWeight="900" fontFamily="ui-monospace,monospace">
            0
          </text>
          {puzzle.kind === "dist" ? (
            <>
              <path
                d={`M ${xOf(0)} 72 Q ${(xOf(0) + xOf(puzzle.n)) / 2} 18 ${xOf(puzzle.n)} 72`}
                stroke="#f43f5e"
                strokeWidth="4"
                fill="none"
              />
              <circle cx={xOf(puzzle.n)} cy="74" r="9" fill="#f43f5e" stroke="#fff" strokeWidth="2.5" />
              <text x={xOf(puzzle.n)} y="102" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300" fontSize="13" fontWeight="900" fontFamily="ui-monospace,monospace">
                {puzzle.n < 0 ? `−${Math.abs(puzzle.n)}` : puzzle.n}
              </text>
            </>
          ) : (
            <>
              <path d={`M ${xOf(0)} 72 Q ${(xOf(0) + xOf(puzzle.a)) / 2} 18 ${xOf(puzzle.a)} 72`} stroke="#f43f5e" strokeWidth="3.5" fill="none" />
              <path d={`M ${xOf(0)} 72 Q ${(xOf(0) + xOf(puzzle.b)) / 2} 26 ${xOf(puzzle.b)} 72`} stroke="#14b8a6" strokeWidth="3.5" fill="none" />
              <circle cx={xOf(puzzle.a)} cy="74" r="8" fill="#f43f5e" stroke="#fff" strokeWidth="2" />
              <circle cx={xOf(puzzle.b)} cy="74" r="8" fill="#14b8a6" stroke="#fff" strokeWidth="2" />
              <text x={xOf(puzzle.a)} y="102" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300" fontSize="12" fontWeight="900" fontFamily="ui-monospace,monospace">
                {puzzle.a < 0 ? `−${Math.abs(puzzle.a)}` : puzzle.a}
              </text>
              <text x={xOf(puzzle.b)} y="102" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300" fontSize="12" fontWeight="900" fontFamily="ui-monospace,monospace">
                {puzzle.b < 0 ? `−${Math.abs(puzzle.b)}` : puzzle.b}
              </text>
            </>
          )}
        </svg>
      </div>

      {puzzle.kind === "dist" ? (
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
          {puzzle.choices.map((c) => (
            <button
              key={c}
              type="button"
              disabled={locked}
              onClick={() => handleCheck(c === Math.abs(puzzle.n), `${fmtAbs(puzzle.n)} = ${Math.abs(puzzle.n)}`)}
              dir="ltr"
              className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 tabular-nums hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
            >
              {c}
            </button>
          ))}
        </div>
      ) : (
        <div dir="ltr" className="mx-auto flex max-w-md items-center justify-center gap-4">
          {(["<", "=", ">"] as const).map((op) => (
            <button
              key={op}
              type="button"
              disabled={locked}
              onClick={() => handleCheck(op === puzzle.answer, `${Math.abs(puzzle.a)} ${puzzle.answer} ${Math.abs(puzzle.b)}`)}
              className="flex h-16 w-24 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-3xl font-black text-slate-900 hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
            >
              {op}
            </button>
          ))}
        </div>
      )}
    </MathGameShell>
  );
}
