"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE6_UI } from "@/i18n/math-games-stage6-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface FdpRound {
  promptLabel: string;
  promptPct: number;
  answer: string;
  options: string[];
  targetKind: "frac" | "dec" | "pct";
}

const POOLS: Record<Difficulty, FdpRound[]> = {
  0: [
    { promptLabel: "1/2", promptPct: 50, answer: "50%", options: ["25%", "50%", "20%", "75%"], targetKind: "pct" },
    { promptLabel: "1/4", promptPct: 25, answer: "0.25", options: ["0.14", "0.25", "0.4", "0.5"], targetKind: "dec" },
    { promptLabel: "50%", promptPct: 50, answer: "0.5", options: ["0.05", "0.25", "0.5", "0.75"], targetKind: "dec" },
    { promptLabel: "0.1", promptPct: 10, answer: "10%", options: ["1%", "10%", "20%", "100%"], targetKind: "pct" },
    { promptLabel: "75%", promptPct: 75, answer: "3/4", options: ["1/4", "2/3", "3/4", "4/5"], targetKind: "frac" },
    { promptLabel: "1/5", promptPct: 20, answer: "20%", options: ["15%", "20%", "25%", "50%"], targetKind: "pct" },
  ],
  1: [
    { promptLabel: "3/5", promptPct: 60, answer: "60%", options: ["35%", "50%", "60%", "75%"], targetKind: "pct" },
    { promptLabel: "0.4", promptPct: 40, answer: "2/5", options: ["1/4", "2/5", "3/5", "1/5"], targetKind: "frac" },
    { promptLabel: "4/5", promptPct: 80, answer: "0.8", options: ["0.45", "0.75", "0.8", "0.85"], targetKind: "dec" },
    { promptLabel: "35%", promptPct: 35, answer: "0.35", options: ["0.035", "0.35", "0.53", "3.5"], targetKind: "dec" },
    { promptLabel: "3/10", promptPct: 30, answer: "30%", options: ["3%", "13%", "30%", "33%"], targetKind: "pct" },
    { promptLabel: "0.9", promptPct: 90, answer: "9/10", options: ["9/10", "1/9", "4/5", "9/100"], targetKind: "frac" },
  ],
  2: [
    { promptLabel: "1/8", promptPct: 12.5, answer: "12.5%", options: ["8%", "12.5%", "15%", "18%"], targetKind: "pct" },
    { promptLabel: "3/8", promptPct: 37.5, answer: "0.375", options: ["0.35", "0.375", "0.38", "0.425"], targetKind: "dec" },
    { promptLabel: "15%", promptPct: 15, answer: "3/20", options: ["1/15", "3/20", "1/5", "3/10"], targetKind: "frac" },
    { promptLabel: "0.625", promptPct: 62.5, answer: "5/8", options: ["3/5", "5/8", "2/3", "7/10"], targetKind: "frac" },
    { promptLabel: "7/20", promptPct: 35, answer: "35%", options: ["27%", "32%", "35%", "70%"], targetKind: "pct" },
    { promptLabel: "87.5%", promptPct: 87.5, answer: "7/8", options: ["6/7", "7/8", "4/5", "9/10"], targetKind: "frac" },
  ],
};

function pickRound(diff: Difficulty, prevLabel?: string): FdpRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.promptLabel !== prevLabel);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function FdpMatchGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui6 = MATH_GAMES_STAGE6_UI[locale] || MATH_GAMES_STAGE6_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<FdpRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("fractions-decimals-percents-match", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setSelected(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const handlePick = (opt: string) => {
    if (locked || completed) return;
    setSelected(opt);
    if (opt === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.promptLabel} = ${puzzle.answer})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setSelected(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle.promptLabel));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const kindColor =
    puzzle.targetKind === "pct"
      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
      : puzzle.targetKind === "dec"
        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
        : "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300";

  const kindSymbol = puzzle.targetKind === "pct" ? "%" : puzzle.targetKind === "dec" ? "0.x" : "a/b";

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
      <div className="text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {ui6.matchPrompt}
        </p>
      </div>

      {/* Spotlight card + visual meter */}
      <div className="mx-auto max-w-md rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 text-center dark:border-indigo-900/60 dark:from-[#121633] dark:via-[#0d1924] dark:to-[#0c2238]">
        <div className="flex items-center justify-center gap-3">
          <div
            dir="ltr"
            className="rounded-xl border-2 border-indigo-400 bg-white px-6 py-4 font-mono text-4xl font-black text-indigo-950 shadow-sm tabular-nums dark:border-indigo-500 dark:bg-[#08111a] dark:text-white"
          >
            {puzzle.promptLabel}
          </div>
          <span className="text-2xl font-black text-slate-400">=</span>
          <span
            dir="ltr"
            className={`inline-flex min-h-[56px] min-w-[68px] items-center justify-center rounded-xl px-3 font-mono text-lg font-extrabold ${kindColor}`}
          >
            {kindSymbol}
          </span>
        </div>

        {/* Visual proportion meter */}
        <div dir="ltr" className="mt-5">
          <div className="h-4 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(2, puzzle.promptPct))}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>0</span>
            <span>0.5</span>
            <span>1</span>
          </div>
        </div>
      </div>

      {/* 4 Option cards */}
      <div dir="ltr" className="mx-auto grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = locked && opt === puzzle.answer;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(opt)}
              disabled={locked}
              className={`min-h-[60px] rounded-2xl border-2 px-3 py-3 font-mono text-xl font-extrabold tabular-nums transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md scale-[1.03]"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
