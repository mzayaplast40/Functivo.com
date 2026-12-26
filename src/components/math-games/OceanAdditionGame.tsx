"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface OceanRound {
  a: number;
  b: number;
  choices: number[];
}

const DEFAULT_ROUND: OceanRound = { a: 2, b: 3, choices: [4, 5, 6, 7] };

function makeOceanRound(diff: Difficulty, prevSum?: number): OceanRound {
  const maxSum = diff === 0 ? 5 : diff === 1 ? 8 : 10;
  let a = 1;
  let b = 2;
  for (let i = 0; i < 16; i++) {
    const sum = 2 + Math.floor(Math.random() * (maxSum - 1));
    const left = 1 + Math.floor(Math.random() * (sum - 1));
    const right = sum - left;
    if (sum !== prevSum && left > 0 && right > 0) {
      a = left;
      b = right;
      break;
    }
  }
  const ans = a + b;
  const set = new Set<number>([ans]);
  const offsets = [-2, -1, 1, 2, 3, -3];
  while (set.size < 4) {
    const cand = ans + offsets[Math.floor(Math.random() * offsets.length)];
    if (cand >= 1 && cand <= 12) set.add(cand);
  }
  const choices = Array.from(set).sort((x, y) => x - y);
  return { a, b, choices };
}

function FishSvg({ color, fin, flip }: { color: string; fin: string; flip?: boolean }) {
  return (
    <svg
      width="44"
      height="28"
      viewBox="0 0 44 28"
      aria-hidden="true"
      className={`transition-transform duration-200 ${flip ? "-scale-x-100" : ""}`}
    >
      <path d="M9 14 L1 6 L1 22 Z" fill={fin} />
      <ellipse cx="23" cy="14" rx="15" ry="9.5" fill={color} />
      <path d="M21 5 Q25 1 28 6" fill={fin} />
      <circle cx="31" cy="11.5" r="2.2" fill="#0f172a" />
      <circle cx="31.7" cy="10.8" r="0.8" fill="#ffffff" />
      <path d="M18 11 Q21 14 18 17" stroke="#ffffff" strokeWidth="1.3" fill="none" opacity="0.55" />
    </svg>
  );
}

export function OceanAdditionGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<OceanRound>(DEFAULT_ROUND);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("ocean-addition-10", difficulty);

  useEffect(() => {
    setPuzzle(makeOceanRound(difficulty));
  }, [difficulty]);

  const ans = puzzle.a + puzzle.b;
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
    setPuzzle(makeOceanRound(d));
  }, []);

  const handleAnswer = (val: number) => {
    if (locked || completed) return;
    setPicked(val);
    if (val === ans) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.a} + ${puzzle.b} = ${ans})` });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle(makeOceanRound(difficulty, ans));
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
      {/* Equation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{ui2.pickSum}</p>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-2 text-2xl font-extrabold tabular-nums text-cyan-950 dark:border-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-200"
        >
          <span className="text-orange-600 dark:text-orange-300">{puzzle.a}</span>
          <span>+</span>
          <span className="text-emerald-700 dark:text-emerald-300">{puzzle.b}</span>
          <span>=</span>
          <span className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg bg-white px-2 text-slate-950 shadow-sm dark:bg-[#08111a] dark:text-amber-300">
            {locked ? ans : "?"}
          </span>
        </div>
      </div>

      {/* Sunlit Ocean Tank */}
      <div
        dir="ltr"
        className="relative overflow-hidden rounded-2xl border border-cyan-300/70 bg-gradient-to-b from-sky-300/40 via-cyan-500/20 to-blue-800/35 p-5 dark:border-cyan-800/80 dark:from-[#0a364d] dark:via-[#082c42] dark:to-[#041827]"
      >
        <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
          {/* Group A: Coral Fish */}
          <div className="flex min-h-[120px] flex-wrap items-center justify-center gap-2 rounded-xl bg-white/35 p-3 dark:bg-slate-900/35">
            {Array.from({ length: puzzle.a }).map((_, i) => (
              <FishSvg key={i} color="#f97316" fin="#fb923c" />
            ))}
            <div className="w-full text-center text-xs font-extrabold tabular-nums text-orange-900 dark:text-orange-200">
              {puzzle.a}
            </div>
          </div>

          <div className="text-center text-3xl font-black text-cyan-900 dark:text-amber-300">+</div>

          {/* Group B: Teal/Emerald Fish */}
          <div className="flex min-h-[120px] flex-wrap items-center justify-center gap-2 rounded-xl bg-white/35 p-3 dark:bg-slate-900/35">
            {Array.from({ length: puzzle.b }).map((_, i) => (
              <FishSvg key={i} color="#10b981" fin="#34d399" flip />
            ))}
            <div className="w-full text-center text-xs font-extrabold tabular-nums text-emerald-950 dark:text-emerald-200">
              {puzzle.b}
            </div>
          </div>
        </div>
      </div>

      {/* Answer Buttons */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((choice) => {
          const isChosen = picked === choice;
          const isCorrect = choice === ans;
          let cls =
            "border-cyan-300 bg-white text-slate-900 hover:border-cyan-500 hover:bg-cyan-50 dark:border-cyan-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
          if (locked && isCorrect) {
            cls = "border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-500";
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
