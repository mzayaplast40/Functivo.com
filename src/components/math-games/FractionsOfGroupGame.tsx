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

interface GroupRound {
  total: number;
  num: number;
  den: number;
  targetCount: number;
}

const POOLS: Record<Difficulty, GroupRound[]> = {
  0: [
    { total: 4, num: 1, den: 2, targetCount: 2 },
    { total: 6, num: 1, den: 2, targetCount: 3 },
    { total: 8, num: 1, den: 4, targetCount: 2 },
    { total: 6, num: 1, den: 3, targetCount: 2 },
    { total: 8, num: 1, den: 2, targetCount: 4 },
  ],
  1: [
    { total: 9, num: 2, den: 3, targetCount: 6 },
    { total: 12, num: 1, den: 4, targetCount: 3 },
    { total: 10, num: 2, den: 5, targetCount: 4 },
    { total: 12, num: 2, den: 3, targetCount: 8 },
    { total: 10, num: 3, den: 5, targetCount: 6 },
  ],
  2: [
    { total: 12, num: 3, den: 4, targetCount: 9 },
    { total: 12, num: 5, den: 6, targetCount: 10 },
    { total: 16, num: 3, den: 4, targetCount: 12 },
    { total: 15, num: 2, den: 3, targetCount: 10 },
    { total: 16, num: 3, den: 8, targetCount: 6 },
  ],
};

function pickGroupRound(diff: Difficulty, prevKey?: string): GroupRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.num}/${p.den}-${p.total}` !== prevKey);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function FractionsOfGroupGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui5 = MATH_GAMES_STAGE5_UI[locale] || MATH_GAMES_STAGE5_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<GroupRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("fractions-of-a-group", difficulty);

  useEffect(() => {
    setPuzzle(pickGroupRound(difficulty));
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
    setPuzzle(pickGroupRound(d));
  }, []);

  const toggleItem = (idx: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setSelected((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (selected.length === puzzle.targetCount) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui.correct} (${puzzle.num}/${puzzle.den} × ${puzzle.total} = ${puzzle.targetCount})`,
      });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle((prev) => pickGroupRound(difficulty, `${prev.num}/${prev.den}-${prev.total}`));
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
        text: `${ui.tryAgain} (${selected.length}/${puzzle.total})`,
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/80 px-5 py-3.5 dark:border-rose-900/60 dark:bg-rose-950/35">
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-rose-950 dark:text-rose-200">
          <span>{ui5.shadeGroupPrompt}</span>
          <span
            dir="ltr"
            className="inline-flex rounded-lg bg-rose-600 px-2.5 py-0.5 text-lg font-black tabular-nums text-white"
          >
            {puzzle.num}/{puzzle.den}
          </span>
          <span dir="ltr" className="tabular-nums text-slate-700 dark:text-slate-300">
            ({puzzle.total})
          </span>
        </div>
        <span className="text-xs font-bold tabular-nums text-rose-800 dark:text-rose-300">
          {ui5.selectedShort}: {selected.length} / {puzzle.total}
        </span>
      </div>

      {/* Interactive Group Tiles */}
      <div
        dir="ltr"
        className="mx-auto grid max-w-lg grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#08111a]/75"
      >
        {Array.from({ length: puzzle.total }).map((_, idx) => {
          const isPicked = selected.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleItem(idx)}
              disabled={locked}
              aria-pressed={isPicked}
              aria-label={`Item ${idx + 1}`}
              className={`flex h-16 items-center justify-center rounded-2xl border-2 transition-transform active:scale-90 ${
                isPicked
                  ? locked
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-rose-500 bg-rose-500 text-white shadow-sm"
                  : "border-slate-300 bg-white text-slate-400 hover:border-rose-300 hover:bg-rose-50/50 dark:border-slate-700 dark:bg-[#0d1924]"
              }`}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" fill="currentColor" opacity={isPicked ? "1" : "0.35"} />
              </svg>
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
