"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE4_UI } from "@/i18n/math-games-stage4-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

type MissionKind = "primes" | "factors" | "multiples";

interface SieveRound {
  kind: MissionKind;
  target?: number;
  numbers: number[];
  answerSet: number[];
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

const DEFAULT_ROUND: SieveRound = {
  kind: "primes",
  numbers: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
  answerSet: [2, 3, 5, 7, 11, 13],
};

function makeSieveRound(diff: Difficulty, roundIdx: number): SieveRound {
  const kind: MissionKind =
    diff === 0
      ? roundIdx % 2 === 0
        ? "primes"
        : "multiples"
      : roundIdx % 3 === 0
      ? "primes"
      : roundIdx % 3 === 1
      ? "factors"
      : "multiples";

  if (kind === "primes") {
    const start = diff === 0 ? 2 : diff === 1 ? 6 : 14;
    const maxStart = diff === 0 ? 8 : diff === 1 ? 18 : 30;
    const base = start + Math.floor(Math.random() * (maxStart - start + 1));
    const numbers = Array.from({ length: 12 }, (_, i) => base + i);
    const answerSet = numbers.filter(isPrime);
    return { kind: "primes", numbers, answerSet };
  }

  if (kind === "factors") {
    const pool = diff === 1 ? [12, 16, 18, 20, 24] : [18, 24, 28, 30, 36, 48];
    const target = pool[Math.floor(Math.random() * pool.length)];
    const numsSet = new Set<number>();
    const allFactors: number[] = [];
    for (let i = 1; i <= target; i++) {
      if (target % i === 0) allFactors.push(i);
    }
    // Include up to 5 real factors
    allFactors
      .filter((f) => f <= 24)
      .sort(() => Math.random() - 0.5)
      .slice(0, 5)
      .forEach((f) => numsSet.add(f));
    let guard = 0;
    while (numsSet.size < 12 && guard < 80) {
      guard++;
      const cand = 2 + Math.floor(Math.random() * 20);
      numsSet.add(cand);
    }
    const numbers = Array.from(numsSet).sort((a, b) => a - b);
    const answerSet = numbers.filter((n) => target % n === 0);
    return { kind: "factors", target, numbers, answerSet };
  }

  // Multiples
  const targetPool = diff === 0 ? [2, 3, 4] : diff === 1 ? [3, 4, 5, 6] : [4, 6, 7, 8];
  const target = targetPool[Math.floor(Math.random() * targetPool.length)];
  const maxVal = diff === 0 ? 24 : diff === 1 ? 36 : 48;
  const numsSet = new Set<number>();
  // Guarantee at least 3 multiples
  let m = 1;
  while (numsSet.size < 4 && m * target <= maxVal) {
    numsSet.add((m + Math.floor(Math.random() * 2)) * target);
    m++;
  }
  let guard = 0;
  while (numsSet.size < 12 && guard < 80) {
    guard++;
    const cand = 2 + Math.floor(Math.random() * (maxVal - 2));
    numsSet.add(cand);
  }
  const numbers = Array.from(numsSet).sort((a, b) => a - b);
  const answerSet = numbers.filter((n) => n % target === 0);
  return { kind: "multiples", target, numbers, answerSet };
}

export function FactorsMultiplesPrimesGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui4 = MATH_GAMES_STAGE4_UI[locale] || MATH_GAMES_STAGE4_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<SieveRound>(DEFAULT_ROUND);
  const [selected, setSelected] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("factors-multiples-primes", difficulty);

  useEffect(() => {
    setPuzzle(makeSieveRound(difficulty, 0));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setSelected([]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makeSieveRound(d, 0));
  }, []);

  const toggleNum = (num: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setSelected((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]
    );
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    const expected = [...puzzle.answerSet].sort((a, b) => a - b);
    const chosen = [...selected].sort((a, b) => a - b);
    const exact =
      expected.length === chosen.length && expected.every((v, i) => v === chosen[i]);
    if (exact) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: ui.correct });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          const nextRound = round + 1;
          setRound(nextRound);
          setPuzzle(makeSieveRound(difficulty, nextRound));
          setSelected([]);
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
        text: `${ui.tryAgain} (${chosen.length}/${expected.length})`,
      });
    }
  };

  const missionText =
    puzzle.kind === "primes"
      ? ui4.findPrimesPrompt
      : puzzle.kind === "factors"
      ? `${ui4.findFactorsPrompt} ${puzzle.target}`
      : `${ui4.findMultiplesPrompt} ${puzzle.target}`;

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
      {/* Mission Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-5 py-3.5 dark:border-amber-900/60 dark:bg-amber-950/35">
        <span className="text-sm font-extrabold text-amber-950 dark:text-amber-200">
          {missionText}
        </span>
        <span className="text-xs font-bold tabular-nums text-amber-800 dark:text-amber-300">
          {ui4.foundCount}: {selected.length} / {puzzle.answerSet.length}
        </span>
      </div>

      {/* 12-Tile Interactive Grid */}
      <div dir="ltr" className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {puzzle.numbers.map((num) => {
          const isPicked = selected.includes(num);
          const isAnswer = puzzle.answerSet.includes(num);
          let cls =
            "border-slate-300 bg-white text-slate-900 hover:border-amber-400 hover:bg-amber-50/60 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
          if (locked && isAnswer) {
            cls = "border-emerald-500 bg-emerald-500 text-white";
          } else if (isPicked) {
            cls = "border-amber-500 bg-amber-400 text-slate-950 shadow-sm";
          }
          return (
            <button
              key={num}
              type="button"
              onClick={() => toggleNum(num)}
              disabled={locked}
              aria-pressed={isPicked}
              className={`flex min-h-[62px] items-center justify-center gap-1.5 rounded-2xl border-2 text-2xl font-black tabular-nums transition-transform active:scale-95 ${cls}`}
            >
              <span>{num}</span>
              {locked && isAnswer && <span className="text-base" aria-hidden="true">✓</span>}
            </button>
          );
        })}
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
