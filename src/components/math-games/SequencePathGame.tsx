"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import type { LocaleCode } from "@/i18n/translations";
import {
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
  type Difficulty,
} from "./MathGameShell";

interface PathRound {
  sequence: number[];
  missingIdx: number;
  choices: number[];
}

function makePathRound(diff: Difficulty): PathRound {
  const maxVal = diff === 0 ? 30 : diff === 1 ? 60 : 120;
  const len = 6;
  const start = Math.floor(Math.random() * (maxVal - len)) + 1;
  const sequence = Array.from({ length: len }, (_, i) => start + i);
  const missingIdx = Math.floor(Math.random() * (len - 2)) + 1;
  const answer = sequence[missingIdx];

  const choiceSet = new Set<number>([answer]);
  while (choiceSet.size < 4) {
    const delta = [-10, -3, -2, -1, 1, 2, 3, 10][Math.floor(Math.random() * 8)];
    const candidate = answer + delta;
    if (candidate >= 1 && candidate <= maxVal + 5 && !sequence.includes(candidate)) {
      choiceSet.add(candidate);
    }
  }
  const choices = Array.from(choiceSet).sort(() => Math.random() - 0.5);
  return { sequence, missingIdx, choices };
}

export function SequencePathGame({ locale }: { locale: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [soundOn, setSoundOn] = useState(true);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [problem, setProblem] = useState<PathRound>(() => ({
    sequence: [4, 5, 6, 7, 8, 9],
    missingIdx: 2,
    choices: [5, 6, 16, 10],
  }));
  const [revealed, setRevealed] = useState(false);
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const { best, record } = useBestStars("number-sequence-path-120", difficulty);

  const startNew = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setRound(0);
    setScore(0);
    setCompleted(false);
    setRevealed(false);
    setWrongPick(null);
    setFeedback(null);
    setProblem(makePathRound(diff));
  }, []);

  useEffect(() => {
    setProblem(makePathRound(0));
  }, []);

  const target = problem.sequence[problem.missingIdx];

  const handlePick = (val: number) => {
    if (revealed) return;
    if (val === target) {
      playGameTone("success", soundOn);
      setRevealed(true);
      setWrongPick(null);
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback({ type: "ok", text: `${ui.correct} (${target})` });
      setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          record(stars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setRevealed(false);
          setFeedback(null);
          setProblem(makePathRound(difficulty));
        }
      }, 850);
    } else {
      playGameTone("wrong", soundOn);
      setWrongPick(val);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
  const maxLabel = difficulty === 0 ? "1–30" : difficulty === 1 ? "1–60" : "1–120";

  return (
    <MathGameShell
      ui={ui}
      difficulty={difficulty}
      onDifficultyChange={startNew}
      round={round}
      score={score}
      bestStars={best}
      soundOn={soundOn}
      onToggleSound={() => setSoundOn((v) => !v)}
      onReset={() => startNew(difficulty)}
      completed={completed}
      earnedStars={earnedStars}
      feedback={feedback}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{ui.missingPrompt}</p>
        <span className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
          {maxLabel}
        </span>
      </div>

      {/* Illustrated Winding Stepping-Stone Trail */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-teal-50 p-5 sm:p-7 dark:border-emerald-900/60 dark:from-[#0a231c] dark:to-[#081a1f]" dir="ltr">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-6 sm:items-center">
          {problem.sequence.map((num, idx) => {
            const isMissing = idx === problem.missingIdx;
            const offsetClass = idx % 2 === 0 ? "sm:translate-y-2" : "sm:-translate-y-2";
            return (
              <div
                key={idx}
                className={`relative flex flex-col items-center ${offsetClass} transition-transform duration-200`}
              >
                <div
                  className={`flex h-20 w-20 items-center justify-center rounded-full border-4 text-2xl font-extrabold tabular-nums shadow-sm transition-colors ${
                    isMissing && !revealed
                      ? "border-dashed border-amber-500 bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-300"
                      : isMissing && revealed
                        ? "border-emerald-600 bg-emerald-500 text-white"
                        : "border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  }`}
                >
                  {isMissing && !revealed ? "?" : num}
                </div>
                {idx === problem.sequence.length - 1 && (
                  <span className="mt-1.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    ▲
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Large Touch Answer Buttons */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
        {problem.choices.map((val) => {
          const isWrong = wrongPick === val;
          return (
            <button
              key={val}
              type="button"
              onClick={() => handlePick(val)}
              className={`min-h-[60px] rounded-xl border-2 text-2xl font-extrabold tabular-nums transition-transform duration-150 active:scale-95 ${
                revealed && val === target
                  ? "border-emerald-600 bg-emerald-500 text-white"
                  : isWrong
                    ? "border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                    : "border-slate-200 bg-white text-slate-900 hover:border-amber-500 hover:bg-amber-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
              }`}
            >
              {val}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
