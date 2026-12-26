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

type UnitRound =
  | { kind: "convert"; value: number; from: string; to: string; answer: number; choices: number[] }
  | { kind: "compare"; left: string; right: string; answer: "<" | "=" | ">" };

const POOLS: Record<Difficulty, UnitRound[]> = {
  0: [
    { kind: "convert", value: 2, from: "m", to: "cm", answer: 200, choices: [20, 100, 200, 2000] },
    { kind: "convert", value: 3, from: "kg", to: "g", answer: 3000, choices: [30, 300, 3000, 30000] },
    { kind: "convert", value: 500, from: "cm", to: "m", answer: 5, choices: [5, 50, 500, 0.5] },
    { kind: "convert", value: 4, from: "m", to: "cm", answer: 400, choices: [40, 200, 400, 4000] },
    { kind: "convert", value: 2000, from: "g", to: "kg", answer: 2, choices: [0.2, 2, 20, 200] },
  ],
  1: [
    { kind: "compare", left: "2 kg", right: "1500 g", answer: ">" },
    { kind: "compare", left: "3 m", right: "300 cm", answer: "=" },
    { kind: "compare", left: "1 km", right: "900 m", answer: ">" },
    { kind: "convert", value: 2.5, from: "kg", to: "g", answer: 2500, choices: [250, 1250, 2500, 5000] },
    { kind: "compare", left: "450 cm", right: "5 m", answer: "<" },
  ],
  2: [
    { kind: "compare", left: "1.5 km", right: "1500 m", answer: "=" },
    { kind: "convert", value: 3750, from: "g", to: "kg", answer: 3.75, choices: [0.375, 3.75, 37.5, 375] },
    { kind: "compare", left: "2.4 m", right: "235 cm", answer: ">" },
    { kind: "convert", value: 0.6, from: "km", to: "m", answer: 600, choices: [6, 60, 600, 6000] },
    { kind: "compare", left: "850 g", right: "0.9 kg", answer: "<" },
  ],
};

function pickRound(diff: Difficulty, prev?: UnitRound): UnitRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => JSON.stringify(p) !== JSON.stringify(prev));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function UnitConverterGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui9 = MATH_GAMES_STAGE9_UI[locale] || MATH_GAMES_STAGE9_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<UnitRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("length-mass-unit-converter-game", difficulty);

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

  const handleCheck = (ok: boolean, label: string) => {
    if (locked || completed) return;
    if (ok) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui9.correctMsg} (${label})` });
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
        {puzzle.kind === "convert" ? ui9.unitPromptConvert : ui9.unitPromptCompare}
      </p>

      {/* SVG Balance Visual */}
      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-4 dark:border-violet-900/50 dark:from-[#1b1236] dark:to-[#24102e]">
        <svg viewBox="0 0 460 155" className="h-auto w-full" role="img" aria-label="Unit balance scale">
          <rect x="220" y="72" width="20" height="58" rx="6" fill="#94a3b8" />
          <rect x="175" y="125" width="110" height="16" rx="8" fill="#64748b" />
          <rect x="65" y="64" width="330" height="14" rx="7" fill="#eab308" />
          <circle cx="230" cy="71" r="11" fill="#0f172a" stroke="#eab308" strokeWidth="3" />

          {/* Left pan */}
          <rect x="44" y="14" width="124" height="50" rx="12" fill="#0284c7" />
          <text x="106" y="46" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="900" fontFamily="ui-monospace,monospace">
            {puzzle.kind === "convert" ? `${puzzle.value} ${puzzle.from}` : puzzle.left}
          </text>

          {/* Right pan */}
          <rect x="292" y="14" width="124" height="50" rx="12" fill="#db2777" />
          <text x="354" y="46" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="900" fontFamily="ui-monospace,monospace">
            {puzzle.kind === "convert" ? `? ${puzzle.to}` : puzzle.right}
          </text>
        </svg>
        <div className="mt-1 text-center text-[11px] font-bold text-slate-600 dark:text-slate-300">
          1 m = 100 cm · 1 km = 1000 m · 1 kg = 1000 g
        </div>
      </div>

      {puzzle.kind === "convert" ? (
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
          {puzzle.choices.map((c) => (
            <button
              key={c}
              type="button"
              disabled={locked}
              onClick={() => handleCheck(c === puzzle.answer, `${puzzle.answer} ${puzzle.to}`)}
              dir="ltr"
              className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-lg font-extrabold text-slate-900 tabular-nums transition-colors hover:border-violet-400 hover:bg-violet-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400 dark:hover:bg-slate-800"
            >
              {c} {puzzle.to}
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
              onClick={() => handleCheck(op === puzzle.answer, `${puzzle.left} ${puzzle.answer} ${puzzle.right}`)}
              className="flex h-16 w-24 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-3xl font-black text-slate-900 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
            >
              {op}
            </button>
          ))}
        </div>
      )}
    </MathGameShell>
  );
}
