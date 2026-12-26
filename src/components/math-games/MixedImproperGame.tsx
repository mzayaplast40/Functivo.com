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

interface MixedRound {
  whole: number;
  rem: number;
  den: number;
  improperNum: number;
  choices: number[];
}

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

const DEFAULT_ROUND: MixedRound = {
  whole: 1,
  rem: 3,
  den: 4,
  improperNum: 7,
  choices: [5, 6, 7, 8],
};

function makeMixedRound(diff: Difficulty, prevKey?: string): MixedRound {
  const dens = diff === 0 ? [2, 3, 4] : diff === 1 ? [3, 4, 5] : [4, 5, 6, 8];
  const maxWhole = diff === 0 ? 1 : diff === 1 ? 2 : 3;
  let whole = 1;
  let rem = 1;
  let den = 4;
  for (let i = 0; i < 20; i++) {
    den = dens[Math.floor(Math.random() * dens.length)];
    whole = 1 + Math.floor(Math.random() * maxWhole);
    rem = 1 + Math.floor(Math.random() * (den - 1));
    if (`${whole}-${rem}/${den}` !== prevKey) break;
  }
  const improperNum = whole * den + rem;
  const set = new Set<number>([improperNum]);
  const offsets = [-2, -1, 1, 2, 3];
  while (set.size < 4) {
    const cand = improperNum + offsets[Math.floor(Math.random() * offsets.length)];
    if (cand > den) set.add(cand);
  }
  return {
    whole,
    rem,
    den,
    improperNum,
    choices: Array.from(set).sort((a, b) => a - b),
  };
}

export function MixedImproperGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui5 = MATH_GAMES_STAGE5_UI[locale] || MATH_GAMES_STAGE5_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<MixedRound>(DEFAULT_ROUND);
  const [picked, setPicked] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("mixed-improper-fractions", difficulty);

  useEffect(() => {
    setPuzzle(makeMixedRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPicked(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makeMixedRound(d));
  }, []);

  const handleAnswer = (num: number) => {
    if (locked || completed) return;
    setPicked(num);
    if (num === puzzle.improperNum) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui.correct} (${puzzle.whole} ${puzzle.rem}/${puzzle.den} = ${puzzle.improperNum}/${puzzle.den})`,
      });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle((prev) => makeMixedRound(difficulty, `${prev.whole}-${prev.rem}/${prev.den}`));
          setPicked(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {ui5.convertMixedPrompt}
        </p>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-violet-50 px-4 py-2 text-2xl font-black tabular-nums text-violet-950 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200"
        >
          <span className="text-amber-600 dark:text-amber-300">{puzzle.whole}</span>
          <span className="text-emerald-700 dark:text-emerald-300">{puzzle.rem}/{puzzle.den}</span>
          <span>=</span>
          <span>{locked ? `${puzzle.improperNum}/${puzzle.den}` : "?"}</span>
        </div>
      </div>

      {/* Illustrated Whole Pies + Partial Pie */}
      <div dir="ltr" className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-6 dark:border-slate-800 dark:bg-[#08111a]/75">
        {Array.from({ length: puzzle.whole }).map((_, wIdx) => (
          <svg key={wIdx} viewBox="0 0 120 120" className="h-28 w-28 sm:h-32 sm:w-32">
            {Array.from({ length: puzzle.den }).map((__, sIdx) => (
              <path
                key={sIdx}
                d={slicePath(60, 60, 52, sIdx, puzzle.den)}
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
            ))}
          </svg>
        ))}

        <span className="text-3xl font-black text-slate-400">+</span>

        <svg viewBox="0 0 120 120" className="h-28 w-28 sm:h-32 sm:w-32">
          {Array.from({ length: puzzle.den }).map((_, sIdx) => (
            <path
              key={sIdx}
              d={slicePath(60, 60, 52, sIdx, puzzle.den)}
              fill={sIdx < puzzle.rem ? "#10b981" : "#e2e8f0"}
              stroke="#ffffff"
              strokeWidth="2.5"
              className={sIdx < puzzle.rem ? "" : "dark:fill-slate-700"}
            />
          ))}
        </svg>
      </div>

      {/* Answer Buttons */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((ch) => {
          const isChosen = picked === ch;
          const isCorrect = ch === puzzle.improperNum;
          let cls =
            "border-violet-300 bg-white text-slate-950 hover:border-violet-500 hover:bg-violet-50 dark:border-violet-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
          if (locked && isCorrect) {
            cls = "border-emerald-500 bg-emerald-500 text-white";
          } else if (isChosen && !isCorrect) {
            cls = "border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200";
          }
          return (
            <button
              key={ch}
              type="button"
              onClick={() => handleAnswer(ch)}
              disabled={locked}
              className={`min-h-[62px] rounded-2xl border-2 text-2xl font-black tabular-nums transition-transform active:scale-95 ${cls}`}
            >
              {ch}/{puzzle.den}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
