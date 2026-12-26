"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE8_UI } from "@/i18n/math-games-stage8-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

const GRID = 6;

interface PaRound {
  targetArea: number;
  targetPerimeter: number | null;
}

const POOLS: Record<Difficulty, PaRound[]> = {
  0: [
    { targetArea: 4, targetPerimeter: null },
    { targetArea: 6, targetPerimeter: null },
    { targetArea: 8, targetPerimeter: null },
    { targetArea: 9, targetPerimeter: null },
    { targetArea: 12, targetPerimeter: null },
  ],
  1: [
    { targetArea: 4, targetPerimeter: 8 },
    { targetArea: 6, targetPerimeter: 10 },
    { targetArea: 8, targetPerimeter: 12 },
    { targetArea: 9, targetPerimeter: 12 },
    { targetArea: 6, targetPerimeter: 14 },
  ],
  2: [
    { targetArea: 5, targetPerimeter: 12 },
    { targetArea: 8, targetPerimeter: 14 },
    { targetArea: 12, targetPerimeter: 14 },
    { targetArea: 10, targetPerimeter: 14 },
    { targetArea: 12, targetPerimeter: 16 },
  ],
};

function computePerimeter(cells: Set<string>): number {
  let p = 0;
  for (const key of cells) {
    const [r, c] = key.split(",").map(Number);
    if (!cells.has(`${r - 1},${c}`)) p++;
    if (!cells.has(`${r + 1},${c}`)) p++;
    if (!cells.has(`${r},${c - 1}`)) p++;
    if (!cells.has(`${r},${c + 1}`)) p++;
  }
  return p;
}

function pickRound(diff: Difficulty, prev?: PaRound): PaRound {
  const pool = POOLS[diff];
  const filtered = pool.filter(
    (p) => `${p.targetArea}-${p.targetPerimeter}` !== `${prev?.targetArea}-${prev?.targetPerimeter}`
  );
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function PerimeterAreaGridGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui8 = MATH_GAMES_STAGE8_UI[locale] || MATH_GAMES_STAGE8_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<PaRound>(POOLS[0][0]);
  const [cells, setCells] = useState<string[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("perimeter-area-grid-builder", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setCells([]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const cellSet = new Set(cells);
  const liveArea = cells.length;
  const livePerimeter = computePerimeter(cellSet);

  const toggleCell = (key: string) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setCells((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    const areaOk = liveArea === puzzle.targetArea;
    const perimOk = puzzle.targetPerimeter === null || livePerimeter === puzzle.targetPerimeter;

    if (areaOk && perimOk) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (A=${liveArea}, P=${livePerimeter})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setCells([]);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle));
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
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui8.paPrompt}</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <span className="rounded-xl border border-teal-300 bg-teal-50 px-4 py-1.5 text-sm font-bold text-teal-900 tabular-nums dark:border-teal-700/60 dark:bg-teal-950/50 dark:text-teal-200">
            {ui8.areaLabel}: <strong className="text-lg">{puzzle.targetArea}</strong>
          </span>
          {puzzle.targetPerimeter !== null && (
            <span className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-1.5 text-sm font-bold text-amber-900 tabular-nums dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
              {ui8.perimeterLabel}: <strong className="text-lg">{puzzle.targetPerimeter}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Live readout + interactive 6x6 grid */}
      <div className="flex flex-col items-center gap-4">
        <div
          dir="ltr"
          className="grid grid-cols-6 gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-[#08111a]"
        >
          {Array.from({ length: GRID }).map((_, r) =>
            Array.from({ length: GRID }).map((__, c) => {
              const key = `${r},${c}`;
              const active = cellSet.has(key);
              const borderClasses = active
                ? [
                    !cellSet.has(`${r - 1},${c}`) ? "border-t-4 border-t-amber-400" : "",
                    !cellSet.has(`${r + 1},${c}`) ? "border-b-4 border-b-amber-400" : "",
                    !cellSet.has(`${r},${c - 1}`) ? "border-l-4 border-l-amber-400" : "",
                    !cellSet.has(`${r},${c + 1}`) ? "border-r-4 border-r-amber-400" : "",
                  ].join(" ")
                : "";
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`${r},${c}`}
                  onClick={() => toggleCell(key)}
                  disabled={locked}
                  className={`h-11 w-11 rounded-md border transition-colors sm:h-12 sm:w-12 ${
                    active
                      ? `border-teal-500 bg-teal-400/90 dark:bg-teal-500 ${borderClasses}`
                      : "border-slate-300 bg-white hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  }`}
                />
              );
            })
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-bold text-slate-700 tabular-nums dark:text-slate-300">
          <span>
            {ui8.areaLabel}: <strong className="text-teal-700 dark:text-teal-300">{liveArea}</strong>
          </span>
          <span>·</span>
          <span>
            {ui8.perimeterLabel}: <strong className="text-amber-700 dark:text-amber-300">{livePerimeter}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCells([]);
              setFeedback(null);
            }}
            disabled={locked}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {ui8.clearLabel}
          </button>
          <button
            type="button"
            onClick={handleCheck}
            disabled={locked || liveArea === 0}
            className="min-h-[44px] rounded-xl bg-sky-600 px-8 py-2 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
          >
            {ui8.checkLabel}
          </button>
        </div>
      </div>
    </MathGameShell>
  );
}
