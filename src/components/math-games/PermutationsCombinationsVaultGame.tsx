"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE12_UI } from "@/i18n/math-games-stage12-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface VaultRound {
  kind: "P" | "C";
  n: number;
  r: number;
  formula: string;
  answer: number;
  choices: number[];
}

const POOLS: Record<Difficulty, VaultRound[]> = {
  0: [
    { kind: "P", n: 3, r: 3, formula: "3P3 = 3!", answer: 6, choices: [3, 6, 9, 12] },
    { kind: "C", n: 4, r: 2, formula: "4C2", answer: 6, choices: [4, 6, 8, 12] },
    { kind: "P", n: 4, r: 2, formula: "4P2", answer: 12, choices: [6, 8, 12, 16] },
    { kind: "C", n: 3, r: 2, formula: "3C2", answer: 3, choices: [2, 3, 6, 9] },
    { kind: "P", n: 4, r: 3, formula: "4P3", answer: 24, choices: [12, 16, 24, 36] },
  ],
  1: [
    { kind: "C", n: 5, r: 2, formula: "5C2", answer: 10, choices: [10, 15, 20, 25] },
    { kind: "P", n: 5, r: 2, formula: "5P2", answer: 20, choices: [10, 15, 20, 25] },
    { kind: "C", n: 6, r: 2, formula: "6C2", answer: 15, choices: [12, 15, 20, 30] },
    { kind: "P", n: 4, r: 4, formula: "4P4 = 4!", answer: 24, choices: [16, 20, 24, 32] },
    { kind: "C", n: 5, r: 3, formula: "5C3", answer: 10, choices: [10, 15, 20, 60] },
  ],
  2: [
    { kind: "P", n: 5, r: 3, formula: "5P3", answer: 60, choices: [15, 30, 60, 120] },
    { kind: "C", n: 6, r: 3, formula: "6C3", answer: 20, choices: [15, 18, 20, 120] },
    { kind: "P", n: 6, r: 2, formula: "6P2", answer: 30, choices: [15, 24, 30, 36] },
    { kind: "P", n: 5, r: 5, formula: "5P5 = 5!", answer: 120, choices: [60, 100, 120, 150] },
    { kind: "C", n: 7, r: 2, formula: "7C2", answer: 21, choices: [14, 21, 28, 42] },
  ],
};

function pickRound(diff: Difficulty, prev?: VaultRound): VaultRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((x) => x.formula !== prev?.formula);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function PermutationsCombinationsVaultGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui12 = MATH_GAMES_STAGE12_UI[locale] || MATH_GAMES_STAGE12_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<VaultRound>(POOLS[0][0]);
  const [dialRot, setDialRot] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("permutations-combinations-vault", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setUnlocked(false);
    setDialRot(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const handlePick = (choice: number) => {
    if (locked || completed) return;
    if (choice === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      setUnlocked(true);
      setDialRot((d) => d + 135);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui12.correctMsg} (${puzzle.formula} = ${puzzle.answer})` });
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
          setUnlocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui12.tryAgainMsg });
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
      <div className="space-y-4">
        <div className="text-center">
          <span
            className={`inline-block rounded-full px-3.5 py-1 text-xs font-extrabold tracking-wide ${
              puzzle.kind === "P"
                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200"
                : "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200"
            }`}
          >
            {puzzle.kind === "P" ? ui12.permOrderMatters : ui12.permOrderNoMatter}
          </span>
          <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">{ui12.permPrompt}</p>
        </div>

        <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-slate-200 bg-slate-900 p-5 shadow-md dark:border-slate-700" dir="ltr">
          <svg viewBox="0 0 280 180" className="h-auto w-full max-w-[280px]">
            <rect x={16} y={14} width={248} height={152} rx={22} fill="#1e293b" stroke={unlocked ? "#10b981" : "#f59e0b"} strokeWidth={4} />
            {/* Vault dial */}
            <g
              transform="translate(96,90)"
              style={{
                transformOrigin: "0px 0px",
              }}
            >
              <g style={{ transform: `rotate(${dialRot}deg)`, transition: "transform 0.55s ease-out" }}>
                <circle r={48} fill="#0f172a" stroke={unlocked ? "#34d399" : "#f59e0b"} strokeWidth={5} />
                <line x1={-32} y1={0} x2={32} y2={0} stroke="#fde68a" strokeWidth={5} strokeLinecap="round" />
                <line x1={0} y1={-32} x2={0} y2={32} stroke="#fde68a" strokeWidth={5} strokeLinecap="round" />
                <circle r={13} fill={unlocked ? "#10b981" : "#f59e0b"} />
              </g>
            </g>
            {/* Digital screen */}
            <rect x={160} y={40} width={88} height={100} rx={12} fill="#0f172a" stroke="#334155" strokeWidth={2} />
            <text x={204} y={70} textAnchor="middle" className="fill-slate-400 text-[11px] font-bold">
              n = {puzzle.n}, r = {puzzle.r}
            </text>
            <text x={204} y={102} textAnchor="middle" className="fill-amber-300 text-[20px] font-black">
              {puzzle.formula}
            </text>
            <text x={204} y={128} textAnchor="middle" className={`text-[12px] font-bold ${unlocked ? "fill-emerald-400" : "fill-slate-400"}`}>
              {unlocked ? `OPEN: ${puzzle.answer}` : "LOCKED"}
            </text>
          </svg>
        </div>

        <div className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
          {puzzle.choices.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handlePick(c)}
              disabled={locked || completed}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-extrabold text-slate-900 shadow-sm transition hover:border-amber-500 hover:bg-amber-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-amber-400 dark:hover:bg-slate-700"
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </MathGameShell>
  );
}
