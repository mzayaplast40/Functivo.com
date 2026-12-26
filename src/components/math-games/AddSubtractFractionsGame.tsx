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

interface BarRound {
  a: number;
  b: number;
  den: number;
  op: "+" | "−";
  ans: number;
  choices: number[];
}

const DEFAULT_ROUND: BarRound = {
  a: 2,
  b: 1,
  den: 5,
  op: "+",
  ans: 3,
  choices: [1, 2, 3, 4],
};

function makeBarRound(diff: Difficulty, roundIdx: number): BarRound {
  const dens = diff === 0 ? [3, 4, 5] : diff === 1 ? [5, 6, 8] : [6, 8, 10, 12];
  const den = dens[Math.floor(Math.random() * dens.length)];
  const op: "+" | "−" = diff === 2 && roundIdx % 2 === 1 ? "−" : "+";

  let a = 2;
  let b = 1;
  let ans = 3;
  if (op === "+") {
    ans = 2 + Math.floor(Math.random() * (den - 1));
    a = 1 + Math.floor(Math.random() * (ans - 1));
    b = ans - a;
  } else {
    a = 3 + Math.floor(Math.random() * (den - 2));
    b = 1 + Math.floor(Math.random() * (a - 1));
    ans = a - b;
  }

  const set = new Set<number>([ans]);
  const offsets = [-2, -1, 1, 2, 3];
  let guard = 0;
  while (set.size < 4 && guard < 30) {
    guard++;
    const cand = ans + offsets[Math.floor(Math.random() * offsets.length)];
    if (cand >= 1 && cand <= den) set.add(cand);
  }
  return {
    a,
    b,
    den,
    op,
    ans,
    choices: Array.from(set).sort((x, y) => x - y),
  };
}

export function AddSubtractFractionsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui5 = MATH_GAMES_STAGE5_UI[locale] || MATH_GAMES_STAGE5_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<BarRound>(DEFAULT_ROUND);
  const [picked, setPicked] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("adding-subtracting-fractions", difficulty);

  useEffect(() => {
    setPuzzle(makeBarRound(difficulty, 0));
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
    setPuzzle(makeBarRound(d, 0));
  }, []);

  const handleAnswer = (num: number) => {
    if (locked || completed) return;
    setPicked(num);
    if (num === puzzle.ans) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui.correct} (${puzzle.a}/${puzzle.den} ${puzzle.op} ${puzzle.b}/${puzzle.den} = ${puzzle.ans}/${puzzle.den})`,
      });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          const nextRound = round + 1;
          setRound(nextRound);
          setPuzzle(makeBarRound(difficulty, nextRound));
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
          {ui5.solveBarPrompt}
        </p>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2 text-2xl font-black tabular-nums text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200"
        >
          <span className="text-sky-700 dark:text-sky-300">{puzzle.a}/{puzzle.den}</span>
          <span>{puzzle.op}</span>
          <span className="text-amber-600 dark:text-amber-300">{puzzle.b}/{puzzle.den}</span>
          <span>=</span>
          <span>{locked ? `${puzzle.ans}/${puzzle.den}` : "?"}</span>
        </div>
      </div>

      {/* Illustrated Fraction Bars */}
      <div dir="ltr" className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#08111a]/75">
        <div className="flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {Array.from({ length: puzzle.den }).map((_, i) => (
              <div
                key={i}
                className={`h-10 flex-1 rounded-lg border ${
                  i < puzzle.a
                    ? "border-sky-500 bg-sky-500"
                    : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800"
                }`}
              />
            ))}
          </div>
          <span className="w-12 text-end text-sm font-black tabular-nums text-sky-700 dark:text-sky-300">
            {puzzle.a}/{puzzle.den}
          </span>
        </div>

        <div className="text-center text-2xl font-black text-amber-500">{puzzle.op}</div>

        <div className="flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {Array.from({ length: puzzle.den }).map((_, i) => (
              <div
                key={i}
                className={`h-10 flex-1 rounded-lg border ${
                  i < puzzle.b
                    ? puzzle.op === "+"
                      ? "border-amber-500 bg-amber-400"
                      : "border-rose-500 bg-rose-400"
                    : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800"
                }`}
              />
            ))}
          </div>
          <span className="w-12 text-end text-sm font-black tabular-nums text-amber-600 dark:text-amber-300">
            {puzzle.b}/{puzzle.den}
          </span>
        </div>
      </div>

      {/* Choice Buttons */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((ch) => {
          const isChosen = picked === ch;
          const isCorrect = ch === puzzle.ans;
          let cls =
            "border-indigo-300 bg-white text-slate-950 hover:border-indigo-500 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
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
