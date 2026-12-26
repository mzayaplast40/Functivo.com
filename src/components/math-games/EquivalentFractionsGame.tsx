"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE5_UI } from "@/i18n/math-games-stage5-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface EqRound {
  baseNum: number;
  baseDen: number;
  targetDen: number;
  targetNum: number;
}

const POOLS: Record<Difficulty, EqRound[]> = {
  0: [
    { baseNum: 1, baseDen: 2, targetDen: 4, targetNum: 2 },
    { baseNum: 1, baseDen: 2, targetDen: 6, targetNum: 3 },
    { baseNum: 1, baseDen: 3, targetDen: 6, targetNum: 2 },
    { baseNum: 2, baseDen: 3, targetDen: 6, targetNum: 4 },
    { baseNum: 1, baseDen: 4, targetDen: 8, targetNum: 2 },
    { baseNum: 3, baseDen: 4, targetDen: 8, targetNum: 6 },
  ],
  1: [
    { baseNum: 1, baseDen: 2, targetDen: 8, targetNum: 4 },
    { baseNum: 2, baseDen: 3, targetDen: 9, targetNum: 6 },
    { baseNum: 1, baseDen: 3, targetDen: 9, targetNum: 3 },
    { baseNum: 1, baseDen: 2, targetDen: 10, targetNum: 5 },
    { baseNum: 2, baseDen: 5, targetDen: 10, targetNum: 4 },
    { baseNum: 3, baseDen: 5, targetDen: 10, targetNum: 6 },
  ],
  2: [
    { baseNum: 1, baseDen: 2, targetDen: 12, targetNum: 6 },
    { baseNum: 1, baseDen: 3, targetDen: 12, targetNum: 4 },
    { baseNum: 2, baseDen: 3, targetDen: 12, targetNum: 8 },
    { baseNum: 1, baseDen: 4, targetDen: 12, targetNum: 3 },
    { baseNum: 3, baseDen: 4, targetDen: 12, targetNum: 9 },
    { baseNum: 4, baseDen: 5, targetDen: 10, targetNum: 8 },
  ],
};

function slicePath(cx: number, cy: number, r: number, startIdx: number, total: number): string {
  const a1 = (startIdx / total) * Math.PI * 2 - Math.PI / 2;
  const a2 = ((startIdx + 1) / total) * Math.PI * 2 - Math.PI / 2;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy + r * Math.sin(a2);
  const large = 1 / total > 0.5 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function pickRound(diff: Difficulty, prevKey?: string): EqRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.baseNum}/${p.baseDen}-${p.targetDen}` !== prevKey);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function EquivalentFractionsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui5 = MATH_GAMES_STAGE5_UI[locale] || MATH_GAMES_STAGE5_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<EqRound>(POOLS[0][0]);
  const [shaded, setShaded] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("visual-equivalent-fractions", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setShaded([]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const toggleSlice = (idx: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setShaded((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (shaded.length === puzzle.targetNum) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui.correct} (${puzzle.baseNum}/${puzzle.baseDen} = ${puzzle.targetNum}/${puzzle.targetDen})`,
      });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle((prev) => pickRound(difficulty, `${prev.baseNum}/${prev.baseDen}-${prev.targetDen}`));
          setShaded([]);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({
        type: "err",
        text: `${ui.tryAgain} (${shaded.length}/${puzzle.targetDen})`,
      });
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {ui5.shadeEquivalentPrompt}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{ui5.tapSlicesHint}</p>
        </div>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-2xl font-black tabular-nums text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
        >
          <span>{puzzle.baseNum}/{puzzle.baseDen}</span>
          <span>=</span>
          <span className="text-sky-700 dark:text-sky-300">
            {locked ? puzzle.targetNum : "?"}/{puzzle.targetDen}
          </span>
        </div>
      </div>

      {/* Dual Interactive Fraction Pies */}
      <div dir="ltr" className="grid items-center gap-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#08111a]/75 sm:grid-cols-[1fr_auto_1fr]">
        {/* Reference Pie */}
        <div className="flex flex-col items-center gap-3">
          <svg viewBox="0 0 200 200" className="h-44 w-44">
            {Array.from({ length: puzzle.baseDen }).map((_, i) => (
              <path
                key={i}
                d={slicePath(100, 100, 88, i, puzzle.baseDen)}
                fill={i < puzzle.baseNum ? "#f59e0b" : "#cbd5e1"}
                stroke="#ffffff"
                strokeWidth="3"
                className={i < puzzle.baseNum ? "" : "dark:fill-slate-700"}
              />
            ))}
          </svg>
          <span className="rounded-lg bg-amber-500 px-3 py-1 text-lg font-black tabular-nums text-slate-950">
            {puzzle.baseNum} / {puzzle.baseDen}
          </span>
        </div>

        <div className="text-center text-4xl font-black text-slate-400 dark:text-amber-300">=</div>

        {/* Interactive Target Pie */}
        <div className="flex flex-col items-center gap-3">
          <svg viewBox="0 0 200 200" className="h-44 w-44">
            {Array.from({ length: puzzle.targetDen }).map((_, i) => {
              const isFilled = shaded.includes(i);
              return (
                <path
                  key={i}
                  d={slicePath(100, 100, 88, i, puzzle.targetDen)}
                  fill={isFilled ? (locked ? "#10b981" : "#0ea5e9") : "#e2e8f0"}
                  stroke="#ffffff"
                  strokeWidth="3"
                  role="button"
                  tabIndex={0}
                  aria-label={`Slice ${i + 1}`}
                  aria-pressed={isFilled}
                  onClick={() => toggleSlice(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleSlice(i);
                    }
                  }}
                  className={`cursor-pointer transition-colors ${isFilled ? "" : "hover:fill-sky-200 dark:fill-slate-700 dark:hover:fill-slate-600"}`}
                />
              );
            })}
          </svg>
          <span className="rounded-lg bg-sky-600 px-3 py-1 text-lg font-black tabular-nums text-white">
            {shaded.length} / {puzzle.targetDen}
          </span>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleCheck}
          disabled={locked}
          className="min-h-[50px] min-w-[200px] rounded-xl bg-emerald-600 px-8 text-base font-bold text-white transition-transform hover:bg-emerald-500 active:scale-95 disabled:opacity-50"
        >
          {ui.check}
        </button>
      </div>
    </MathGameShell>
  );
}
