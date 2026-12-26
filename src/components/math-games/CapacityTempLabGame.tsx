"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE9_UI } from "@/i18n/math-games-stage9-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

type LabRound =
  | { kind: "beaker"; ml: number; choices: number[] }
  | { kind: "temp"; c: number; choices: number[] }
  | { kind: "convert"; l: number; choices: number[] };

const POOLS: Record<Difficulty, LabRound[]> = {
  0: [
    { kind: "beaker", ml: 500, choices: [250, 500, 750, 1000] },
    { kind: "beaker", ml: 750, choices: [500, 600, 750, 900] },
    { kind: "temp", c: 20, choices: [10, 20, 30, 40] },
    { kind: "temp", c: 30, choices: [20, 25, 30, 40] },
    { kind: "beaker", ml: 250, choices: [150, 250, 500, 750] },
  ],
  1: [
    { kind: "temp", c: 25, choices: [20, 25, 30, 35] },
    { kind: "beaker", ml: 600, choices: [400, 500, 600, 700] },
    { kind: "convert", l: 1.5, choices: [150, 1050, 1500, 2500] },
    { kind: "temp", c: 15, choices: [5, 10, 15, 25] },
    { kind: "beaker", ml: 850, choices: [750, 800, 850, 950] },
  ],
  2: [
    { kind: "temp", c: -5, choices: [-10, -5, 0, 5] },
    { kind: "convert", l: 2.25, choices: [225, 1250, 2025, 2250] },
    { kind: "temp", c: -10, choices: [-15, -10, -5, 10] },
    { kind: "beaker", ml: 350, choices: [250, 300, 350, 450] },
    { kind: "temp", c: 35, choices: [25, 30, 35, 45] },
  ],
};

function pickRound(diff: Difficulty, prev?: LabRound): LabRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => JSON.stringify(p) !== JSON.stringify(prev));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function CapacityTempLabGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui9 = MATH_GAMES_STAGE9_UI[locale] || MATH_GAMES_STAGE9_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<LabRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("capacity-temperature-lab", difficulty);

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

  const handlePick = (val: number) => {
    if (locked || completed) return;
    const expected =
      puzzle.kind === "beaker" ? puzzle.ml : puzzle.kind === "temp" ? puzzle.c : Math.round(puzzle.l * 1000);
    const unit = puzzle.kind === "temp" ? "°C" : "mL";
    if (val === expected) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui9.correctMsg} (${expected}${unit})` });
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
      setFeedback({ type: "err", text: ui9.tryAgainMsg });
    }
  };

  const prompt =
    puzzle.kind === "beaker"
      ? ui9.labPromptCapacity
      : puzzle.kind === "temp"
      ? ui9.labPromptTemp
      : ui9.labPromptConvertCap;

  // Thermometer maps -20..50 onto height 150..20
  const tempToY = (c: number) => 150 - ((c + 20) / 70) * 130;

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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{prompt}</p>

      <div dir="ltr" className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 to-cyan-50 p-5 dark:border-sky-900/50 dark:from-[#082032] dark:to-[#07262e]">
        {puzzle.kind === "beaker" && (
          <svg viewBox="0 0 220 200" className="h-48 w-auto" role="img" aria-label="Graduated beaker">
            <rect x="45" y="18" width="120" height="162" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="4" />
            <rect
              x="49"
              y={176 - (puzzle.ml / 1000) * 150}
              width="112"
              height={(puzzle.ml / 1000) * 150}
              rx="6"
              fill="#0ea5e9"
            />
            {[0, 250, 500, 750, 1000].map((mark) => {
              const y = 176 - (mark / 1000) * 150;
              return (
                <g key={mark}>
                  <line x1="45" y1={y} x2="72" y2={y} stroke="#0f172a" strokeWidth="2.5" />
                  <text x="172" y={y + 4} className="fill-slate-900 dark:fill-sky-100" fontSize="12" fontWeight="800" fontFamily="ui-monospace,monospace">
                    {mark === 1000 ? "1 L" : `${mark}`}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {puzzle.kind === "temp" && (
          <svg viewBox="0 0 190 215" className="h-48 w-auto" role="img" aria-label="Celsius thermometer">
            <rect x="64" y="10" width="32" height="156" rx="16" fill="#f8fafc" stroke="#94a3b8" strokeWidth="3.5" />
            <rect x="73" y={tempToY(puzzle.c)} width="14" height={175 - tempToY(puzzle.c)} rx="7" fill="#e11d48" />
            <circle cx="80" cy="180" r="24" fill="#e11d48" stroke="#f8fafc" strokeWidth="4" />
            {[-20, -10, 0, 10, 20, 30, 40, 50].map((deg) => {
              const y = tempToY(deg);
              return (
                <g key={deg}>
                  <line x1="100" y1={y} x2="114" y2={y} stroke={deg === 0 ? "#0284c7" : "#475569"} strokeWidth="2.5" />
                  <text
                    x="120"
                    y={y + 4}
                    className={deg === 0 ? "fill-sky-600 dark:fill-sky-300" : "fill-slate-900 dark:fill-slate-100"}
                    fontSize="12"
                    fontWeight="800"
                    fontFamily="ui-monospace,monospace"
                  >
                    {deg}°C
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {puzzle.kind === "convert" && (
          <div className="py-8 text-center">
            <div className="inline-flex items-center gap-3 rounded-2xl border-2 border-sky-400 bg-white px-6 py-4 text-3xl font-black text-sky-900 tabular-nums shadow-sm dark:bg-slate-900 dark:text-sky-200">
              <span>{puzzle.l} L</span>
              <span className="text-slate-400">=</span>
              <span className="text-amber-500">? mL</span>
            </div>
            <p className="mt-3 text-xs font-bold text-slate-600 dark:text-slate-300">1 L = 1,000 mL</p>
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
        {puzzle.choices.map((c) => (
          <button
            key={c}
            type="button"
            disabled={locked}
            onClick={() => handlePick(c)}
            dir="ltr"
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-lg font-extrabold text-slate-900 tabular-nums transition-colors hover:border-sky-400 hover:bg-sky-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400 dark:hover:bg-slate-800"
          >
            {puzzle.kind === "temp" ? `${c}°C` : `${c} mL`}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
