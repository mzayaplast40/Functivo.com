"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE7_UI } from "@/i18n/math-games-stage7-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

// 6 cols (0..2 left source, 3..5 right mirror), 5 rows (0..4)
const ROWS = 5;
const HALF = 3;

const POOLS: Record<Difficulty, string[][]> = {
  0: [
    ["0,2", "1,2", "2,2"],
    ["1,1", "2,1", "2,2", "2,3"],
    ["2,0", "1,1", "2,1", "2,2"],
    ["0,0", "1,1", "2,2"],
  ],
  1: [
    ["2,0", "1,1", "2,1", "0,2", "2,3"],
    ["1,0", "2,0", "0,2", "1,2", "2,4"],
    ["0,1", "1,1", "2,2", "1,3", "0,3"],
    ["2,0", "1,2", "2,2", "1,3", "2,4"],
  ],
  2: [
    ["2,0", "0,1", "1,1", "2,1", "1,2", "0,3", "2,4"],
    ["0,0", "1,0", "2,1", "0,2", "1,2", "1,3", "2,4"],
    ["1,0", "2,0", "0,1", "2,2", "1,3", "2,3", "0,4"],
    ["0,0", "2,1", "1,1", "0,2", "2,2", "1,4", "2,4"],
  ],
};

function mirrorKey(leftKey: string): string {
  const [c, r] = leftKey.split(",").map(Number);
  return `${5 - c},${r}`;
}

function pickPattern(diff: Difficulty, prev?: string[]): string[] {
  const pool = POOLS[diff];
  const prevStr = prev?.join("|");
  const filtered = pool.filter((p) => p.join("|") !== prevStr);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function SymmetryMirrorGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui7 = MATH_GAMES_STAGE7_UI[locale] || MATH_GAMES_STAGE7_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [source, setSource] = useState<string[]>(POOLS[0][0]);
  const [userRight, setUserRight] = useState<string[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("symmetry-mirror-grid", difficulty);

  useEffect(() => {
    setSource(pickPattern(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setUserRight([]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setSource(pickPattern(d));
  }, []);

  const toggleCell = (key: string) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setUserRight((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    const expected = new Set(source.map(mirrorKey));
    const actual = new Set(userRight);
    const match =
      expected.size === actual.size && [...expected].every((k) => actual.has(k));

    if (match) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: ui.correct });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setUserRight([]);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setSource(pickPattern(difficulty, source));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const sourceSet = new Set(source);
  const userSet = new Set(userRight);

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
          {ui7.symmetryPrompt}
        </p>
      </div>

      {/* Mirror Grid */}
      <div className="flex justify-center">
        <div
          dir="ltr"
          className="inline-flex items-stretch rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-[#08111a]"
        >
          {/* Left Source 3 cols */}
          <div className="grid grid-cols-3 gap-1.5 pe-2">
            {Array.from({ length: ROWS }).map((_, r) =>
              Array.from({ length: HALF }).map((__, c) => {
                const key = `${c},${r}`;
                const lit = sourceSet.has(key);
                return (
                  <div
                    key={key}
                    className={`h-11 w-11 rounded-lg border sm:h-12 sm:w-12 ${
                      lit
                        ? "border-sky-500 bg-sky-400 shadow-sm dark:border-sky-300 dark:bg-sky-500"
                        : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
                    }`}
                  />
                );
              })
            )}
          </div>

          {/* Center Mirror Line */}
          <div className="w-1 rounded-full border-e-4 border-dashed border-amber-400" />

          {/* Right Interactive 3 cols */}
          <div className="grid grid-cols-3 gap-1.5 ps-2">
            {Array.from({ length: ROWS }).map((_, r) =>
              Array.from({ length: HALF }).map((__, cOffset) => {
                const c = HALF + cOffset;
                const key = `${c},${r}`;
                const lit = userSet.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={`${c},${r}`}
                    onClick={() => toggleCell(key)}
                    disabled={locked}
                    className={`h-11 w-11 rounded-lg border-2 transition-all sm:h-12 sm:w-12 ${
                      lit
                        ? "border-emerald-500 bg-emerald-400 shadow-sm scale-[1.03] dark:border-emerald-300 dark:bg-emerald-500"
                        : "border-slate-300 bg-white hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-amber-400"
                    }`}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            setUserRight([]);
            setFeedback(null);
          }}
          disabled={locked}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {ui7.clearLabel}
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={locked || userRight.length === 0}
          className="min-h-[44px] rounded-xl bg-sky-600 px-8 py-2 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
        >
          {ui7.checkLabel}
        </button>
      </div>
    </MathGameShell>
  );
}
