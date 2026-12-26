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

interface GridRound {
  hundredths: number;
  roundedTenth: string;
  roundChoices: string[];
  askRound: boolean;
}

const POOLS: Record<Difficulty, GridRound[]> = {
  0: [
    { hundredths: 20, roundedTenth: "0.2", roundChoices: ["0.1", "0.2", "0.3"], askRound: false },
    { hundredths: 40, roundedTenth: "0.4", roundChoices: ["0.3", "0.4", "0.5"], askRound: false },
    { hundredths: 50, roundedTenth: "0.5", roundChoices: ["0.4", "0.5", "0.6"], askRound: false },
    { hundredths: 70, roundedTenth: "0.7", roundChoices: ["0.6", "0.7", "0.8"], askRound: false },
    { hundredths: 80, roundedTenth: "0.8", roundChoices: ["0.7", "0.8", "0.9"], askRound: false },
    { hundredths: 30, roundedTenth: "0.3", roundChoices: ["0.2", "0.3", "0.4"], askRound: false },
  ],
  1: [
    { hundredths: 25, roundedTenth: "0.3", roundChoices: ["0.2", "0.3", "0.4"], askRound: false },
    { hundredths: 34, roundedTenth: "0.3", roundChoices: ["0.2", "0.3", "0.4"], askRound: false },
    { hundredths: 48, roundedTenth: "0.5", roundChoices: ["0.4", "0.5", "0.6"], askRound: false },
    { hundredths: 62, roundedTenth: "0.6", roundChoices: ["0.5", "0.6", "0.7"], askRound: false },
    { hundredths: 75, roundedTenth: "0.8", roundChoices: ["0.7", "0.8", "0.9"], askRound: false },
    { hundredths: 16, roundedTenth: "0.2", roundChoices: ["0.1", "0.2", "0.3"], askRound: false },
  ],
  2: [
    { hundredths: 45, roundedTenth: "0.5", roundChoices: ["0.4", "0.5", "0.6"], askRound: true },
    { hundredths: 32, roundedTenth: "0.3", roundChoices: ["0.2", "0.3", "0.4"], askRound: true },
    { hundredths: 67, roundedTenth: "0.7", roundChoices: ["0.6", "0.7", "0.8"], askRound: true },
    { hundredths: 24, roundedTenth: "0.2", roundChoices: ["0.2", "0.3", "0.4"], askRound: true },
    { hundredths: 86, roundedTenth: "0.9", roundChoices: ["0.8", "0.9", "1.0"], askRound: true },
    { hundredths: 58, roundedTenth: "0.6", roundChoices: ["0.5", "0.6", "0.7"], askRound: true },
  ],
};

function fmtDec(hundredths: number): string {
  return (hundredths / 100).toFixed(2).replace(/0$/, "");
}

function pickRound(diff: Difficulty, prevH?: number): GridRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.hundredths !== prevH);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function DecimalsGridGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui6 = MATH_GAMES_STAGE6_UI[locale] || MATH_GAMES_STAGE6_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<GridRound>(POOLS[0][0]);
  const [filledCount, setFilledCount] = useState(0);
  const [chosenRound, setChosenRound] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("decimals-grid-rounding", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setFilledCount(0);
    setChosenRound(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const adjust = (delta: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setFilledCount((prev) => Math.max(0, Math.min(100, prev + delta)));
    setFeedback(null);
  };

  const handleCellClick = (col: number, row: number) => {
    if (locked || completed) return;
    const cellNumber = col * 10 + row + 1;
    playGameTone("pop", soundOn);
    setFilledCount((prev) => (prev === cellNumber ? cellNumber - 1 : cellNumber));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    const gridOk = filledCount === puzzle.hundredths;
    const roundOk = !puzzle.askRound || chosenRound === puzzle.roundedTenth;

    if (gridOk && roundOk) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      const summary = puzzle.askRound
        ? `${fmtDec(puzzle.hundredths)} ≈ ${puzzle.roundedTenth}`
        : `${fmtDec(puzzle.hundredths)} = ${puzzle.hundredths}/100`;
      setFeedback({ type: "ok", text: `${ui.correct} (${summary})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setFilledCount(0);
          setChosenRound(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle.hundredths));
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
      <div className="text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {puzzle.askRound ? ui6.gridRoundPrompt : ui6.gridPrompt}
        </p>
        <div dir="ltr" className="mt-1 inline-flex items-baseline gap-2 font-mono text-3xl font-extrabold text-sky-700 tabular-nums dark:text-amber-300">
          <span>{(puzzle.hundredths / 100).toFixed(2)}</span>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            ({puzzle.hundredths}/100)
          </span>
        </div>
      </div>

      {/* 10x10 interactive grid filled column by column (each column = 0.1) */}
      <div className="flex flex-col items-center gap-4">
        <div
          dir="ltr"
          className="grid grid-cols-10 gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-[#08111a]"
        >
          {Array.from({ length: 10 }).map((_, col) => (
            <div key={col} className="flex flex-col gap-1">
              {Array.from({ length: 10 }).map((__, row) => {
                const idx = col * 10 + row + 1;
                const active = idx <= filledCount;
                const isFullTenth = col < Math.floor(filledCount / 10);
                return (
                  <button
                    key={row}
                    type="button"
                    aria-label={`${idx}/100`}
                    onClick={() => handleCellClick(col, row)}
                    className={`h-6 w-6 rounded-[4px] border transition-all sm:h-7 sm:w-7 ${
                      active
                        ? isFullTenth
                          ? "border-amber-500 bg-amber-400 dark:border-amber-300 dark:bg-amber-400"
                          : "border-emerald-500 bg-emerald-400 dark:border-emerald-300 dark:bg-emerald-400"
                        : "border-slate-300 bg-white hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Live decimal counter & quick step buttons */}
        <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => adjust(-10)}
            disabled={locked}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:bg-slate-800"
          >
            −0.10
          </button>
          <button
            type="button"
            onClick={() => adjust(-1)}
            disabled={locked}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:bg-slate-800"
          >
            −0.01
          </button>
          <div className="min-w-[116px] rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-center font-mono text-base font-extrabold text-sky-900 tabular-nums dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200">
            {(filledCount / 100).toFixed(2)}
          </div>
          <button
            type="button"
            onClick={() => adjust(1)}
            disabled={locked}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:bg-slate-800"
          >
            +0.01
          </button>
          <button
            type="button"
            onClick={() => adjust(10)}
            disabled={locked}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:bg-slate-800"
          >
            +0.10
          </button>
        </div>

        {/* Optional rounding selector for Hard mode */}
        {puzzle.askRound && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {ui6.roundTenthLabel}:
            </span>
            {puzzle.roundChoices.map((opt) => (
              <button
                key={opt}
                type="button"
                dir="ltr"
                onClick={() => {
                  if (locked) return;
                  playGameTone("pop", soundOn);
                  setChosenRound(opt);
                }}
                className={`min-h-[44px] min-w-[68px] rounded-xl border font-mono text-sm font-bold tabular-nums transition-colors ${
                  chosenRound === opt
                    ? "border-amber-500 bg-amber-400 text-slate-950"
                    : "border-slate-300 bg-white text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFilledCount(0);
              setChosenRound(null);
              setFeedback(null);
            }}
            disabled={locked}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {ui6.clearLabel}
          </button>
          <button
            type="button"
            onClick={handleCheck}
            disabled={locked || (puzzle.askRound && !chosenRound)}
            className="min-h-[44px] rounded-xl bg-sky-600 px-8 py-2 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
          >
            {ui6.checkLabel}
          </button>
        </div>
      </div>
    </MathGameShell>
  );
}
