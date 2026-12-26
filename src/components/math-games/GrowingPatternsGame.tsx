"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE3_UI } from "@/i18n/math-games-stage3-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface GrowingRound {
  terms: number[];
  ruleLabel: string;
  answer: number;
  choices: number[];
}

const DEFAULT_ROUND: GrowingRound = {
  terms: [3, 7, 11, 15],
  ruleLabel: "+4",
  answer: 19,
  choices: [17, 18, 19, 21],
};

function makeGrowingRound(diff: Difficulty, roundIdx: number): GrowingRound {
  const isMult = diff === 2 && roundIdx % 2 === 1;
  let terms: number[] = [];
  let ruleLabel = "+4";
  let answer = 19;

  if (isMult) {
    const mult = Math.random() < 0.7 ? 2 : 3;
    const start = mult === 2 ? 1 + Math.floor(Math.random() * 4) : 1 + Math.floor(Math.random() * 2);
    terms = [start, start * mult, start * mult * mult, start * mult * mult * mult];
    answer = terms[3] * mult;
    ruleLabel = `×${mult}`;
  } else {
    const step =
      diff === 0
        ? 2 + Math.floor(Math.random() * 4)
        : diff === 1
        ? 4 + Math.floor(Math.random() * 6)
        : 6 + Math.floor(Math.random() * 7);
    const start = 1 + Math.floor(Math.random() * 12);
    terms = [start, start + step, start + step * 2, start + step * 3];
    answer = start + step * 4;
    ruleLabel = `+${step}`;
  }

  const set = new Set<number>([answer]);
  const spreads = isMult ? [-4, -2, 2, 4, 6] : [-3, -2, -1, 1, 2, 3, 4];
  while (set.size < 4) {
    const cand = answer + spreads[Math.floor(Math.random() * spreads.length)];
    if (cand > terms[3] && cand > 0) set.add(cand);
  }
  return {
    terms,
    ruleLabel,
    answer,
    choices: Array.from(set).sort((a, b) => a - b),
  };
}

export function GrowingPatternsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui3 = MATH_GAMES_STAGE3_UI[locale] || MATH_GAMES_STAGE3_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<GrowingRound>(DEFAULT_ROUND);
  const [picked, setPicked] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("growing-number-patterns", difficulty);

  useEffect(() => {
    setPuzzle(makeGrowingRound(difficulty, 0));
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
    setPuzzle(makeGrowingRound(d, 0));
  }, []);

  const handleAnswer = (val: number) => {
    if (locked || completed) return;
    setPicked(val);
    if (val === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${ui3.pickRulePrompt}: ${puzzle.ruleLabel})` });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          const nextRound = round + 1;
          setRound(nextRound);
          setPuzzle(makeGrowingRound(difficulty, nextRound));
          setPicked(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 1050);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const maxBar = puzzle.answer;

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {ui3.growingPrompt}
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
          <span>{ui3.pickRulePrompt}:</span>
          <span dir="ltr" className="tabular-nums">{locked ? puzzle.ruleLabel : "?"}</span>
        </span>
      </div>

      {/* Stepped Ascending Bar Chart */}
      <div
        dir="ltr"
        className="flex flex-wrap items-end justify-center gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/70 to-white px-4 py-6 dark:border-emerald-900/60 dark:from-[#08241d] dark:to-[#08111a] sm:gap-3"
      >
        {puzzle.terms.map((val, idx) => {
          const hPct = Math.max(24, Math.round((val / maxBar) * 100));
          return (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-36 items-end">
                  <div
                    style={{ height: `${hPct}%` }}
                    className="flex w-14 items-center justify-center rounded-t-xl border-2 border-emerald-400 bg-emerald-500 text-lg font-extrabold tabular-nums text-white shadow-sm sm:w-16"
                  >
                    {val}
                  </div>
                </div>
              </div>
              <div className="mb-14 flex flex-col items-center text-xs font-extrabold text-amber-600 dark:text-amber-400">
                <span aria-hidden="true">→</span>
                <span className="tabular-nums">{locked ? puzzle.ruleLabel : "?"}</span>
              </div>
            </React.Fragment>
          );
        })}

        {/* Unknown Target Step */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-36 items-end">
            <div
              style={{ height: "100%" }}
              className={`flex w-14 items-center justify-center rounded-t-xl border-2 text-2xl font-black tabular-nums transition-colors sm:w-16 ${
                locked
                  ? "border-emerald-500 bg-amber-400 text-slate-950"
                  : "border-dashed border-amber-400 bg-amber-50/80 text-amber-600 dark:bg-amber-950/35 dark:text-amber-300"
              }`}
            >
              {locked ? puzzle.answer : "?"}
            </div>
          </div>
        </div>
      </div>

      {/* Answer Buttons */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((choice) => {
          const isChosen = picked === choice;
          const isCorrect = choice === puzzle.answer;
          let cls =
            "border-emerald-300 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
          if (locked && isCorrect) {
            cls = "border-emerald-500 bg-emerald-500 text-white";
          } else if (isChosen && !isCorrect) {
            cls = "border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200";
          }
          return (
            <button
              key={choice}
              type="button"
              onClick={() => handleAnswer(choice)}
              disabled={locked}
              className={`min-h-[60px] rounded-2xl border-2 text-2xl font-extrabold tabular-nums transition-transform active:scale-95 ${cls}`}
            >
              {choice}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
