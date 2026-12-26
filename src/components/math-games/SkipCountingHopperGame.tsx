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

interface HopRound {
  step: 2 | 5 | 10;
  shown: number[];
  answer: number;
  choices: number[];
}

function makeHopRound(diff: Difficulty, roundIdx: number): HopRound {
  const step: 2 | 5 | 10 =
    diff === 0 ? 2 : diff === 1 ? 5 : ([2, 5, 10] as const)[roundIdx % 3];
  const baseMul = diff === 2 ? Math.floor(Math.random() * 6) + 2 : Math.floor(Math.random() * 4) + 1;
  const start = baseMul * step;
  const shown = [start, start + step, start + step * 2];
  const answer = start + step * 3;

  const set = new Set<number>([answer]);
  const offsets = [step, -step, 1, -1, 2, step * 2];
  while (set.size < 4) {
    const off = offsets[Math.floor(Math.random() * offsets.length)];
    const cand = answer + off;
    if (cand > 0 && !shown.includes(cand)) set.add(cand);
  }
  return {
    step,
    shown,
    answer,
    choices: Array.from(set).sort(() => Math.random() - 0.5),
  };
}

function FrogSvg({ hopping }: { hopping: boolean }) {
  return (
    <svg
      width="56"
      height="50"
      viewBox="0 0 64 56"
      aria-hidden="true"
      className={`transition-transform duration-300 ${hopping ? "-translate-y-4 scale-110" : ""}`}
    >
      <ellipse cx="32" cy="34" rx="22" ry="15" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" />
      <ellipse cx="32" cy="38" rx="13" ry="8" fill="#bbf7d0" />
      <circle cx="20" cy="18" r="9" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" />
      <circle cx="44" cy="18" r="9" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" />
      <circle cx="20" cy="18" r="4.8" fill="#fff" />
      <circle cx="44" cy="18" r="4.8" fill="#fff" />
      <circle cx="21.5" cy="18" r="2.6" fill="#0f172a" />
      <circle cx="45.5" cy="18" r="2.6" fill="#0f172a" />
      <path d="M24 34 Q32 40 40 34" fill="none" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function SkipCountingHopperGame({ locale }: { locale: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [soundOn, setSoundOn] = useState(true);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [problem, setProblem] = useState<HopRound>(() => ({
    step: 2,
    shown: [2, 4, 6],
    answer: 8,
    choices: [7, 8, 9, 10],
  }));
  const [hopped, setHopped] = useState(false);
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const { best, record } = useBestStars("skip-counting-hopper", difficulty);

  const startNew = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setRound(0);
    setScore(0);
    setCompleted(false);
    setHopped(false);
    setWrongPick(null);
    setFeedback(null);
    setProblem(makeHopRound(diff, 0));
  }, []);

  useEffect(() => {
    setProblem(makeHopRound(0, 0));
  }, []);

  const choose = (val: number) => {
    if (hopped) return;
    if (val === problem.answer) {
      playGameTone("success", soundOn);
      setHopped(true);
      setWrongPick(null);
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback({ type: "ok", text: `${ui.correct} (+${problem.step} → ${problem.answer})` });
      setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          record(stars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          const nr = round + 1;
          setRound(nr);
          setHopped(false);
          setFeedback(null);
          setProblem(makeHopRound(difficulty, nr));
        }
      }, 900);
    } else {
      playGameTone("wrong", soundOn);
      setWrongPick(val);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : 1;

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
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{ui.hopPrompt}</p>
        <div className="text-sm font-extrabold tabular-nums text-sky-700 dark:text-amber-300">
          {ui.skipStepLabel} +{problem.step}
        </div>
      </div>

      {/* Sunlit Pond & Lily Pads */}
      <div
        className="rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-200/80 to-sky-400/70 px-4 py-8 dark:border-sky-900 dark:from-[#0c2d48] dark:to-[#071f33]"
        dir="ltr"
      >
        <div className="grid grid-cols-4 items-end gap-2 sm:gap-5">
          {problem.shown.map((num, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <span className="text-[11px] font-bold text-sky-900/70 dark:text-sky-200/70">
                {idx > 0 ? `+${problem.step}` : "Start"}
              </span>
              <div className="flex h-16 w-20 items-center justify-center rounded-full border-4 border-emerald-700 bg-emerald-500 text-2xl font-extrabold tabular-nums text-white shadow-md sm:h-20 sm:w-24">
                {num}
              </div>
            </div>
          ))}

          {/* Target Pad with animated frog */}
          <div className="flex flex-col items-center gap-1">
            <FrogSvg hopping={hopped} />
            <div
              className={`flex h-16 w-20 items-center justify-center rounded-full border-4 text-2xl font-extrabold tabular-nums shadow-md transition-colors sm:h-20 sm:w-24 ${
                hopped
                  ? "border-emerald-700 bg-emerald-500 text-white"
                  : "border-dashed border-amber-600 bg-amber-200 text-amber-950 dark:border-amber-400 dark:bg-amber-400/25 dark:text-amber-200"
              }`}
            >
              {hopped ? problem.answer : "?"}
            </div>
          </div>
        </div>
      </div>

      {/* Choice Lily Pads / Balloons */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
        {problem.choices.map((val) => {
          const isWrong = wrongPick === val;
          return (
            <button
              key={val}
              type="button"
              onClick={() => choose(val)}
              className={`min-h-[60px] rounded-xl border-2 text-2xl font-extrabold tabular-nums transition-transform duration-150 active:scale-95 ${
                hopped && val === problem.answer
                  ? "border-emerald-600 bg-emerald-500 text-white"
                  : isWrong
                    ? "border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                    : "border-slate-200 bg-white text-slate-900 hover:border-sky-500 hover:bg-sky-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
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
