"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE9_UI } from "@/i18n/math-games-stage9-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface ElapsedRound {
  startMin: number; // minutes from midnight
  diffMin: number;
  choices: number[];
}

const POOLS: Record<Difficulty, ElapsedRound[]> = {
  0: [
    { startMin: 8 * 60, diffMin: 60, choices: [30, 60, 90, 120] },
    { startMin: 9 * 60, diffMin: 90, choices: [60, 90, 120, 150] },
    { startMin: 10 * 60 + 30, diffMin: 60, choices: [45, 60, 90, 120] },
    { startMin: 13 * 60, diffMin: 120, choices: [90, 120, 150, 180] },
    { startMin: 7 * 60 + 30, diffMin: 30, choices: [30, 45, 60, 90] },
  ],
  1: [
    { startMin: 8 * 60 + 15, diffMin: 75, choices: [60, 75, 90, 105] },
    { startMin: 10 * 60 + 45, diffMin: 90, choices: [60, 75, 90, 120] },
    { startMin: 14 * 60 + 30, diffMin: 105, choices: [75, 90, 105, 135] },
    { startMin: 9 * 60 + 15, diffMin: 45, choices: [30, 45, 60, 75] },
    { startMin: 11 * 60 + 45, diffMin: 135, choices: [105, 120, 135, 150] },
  ],
  2: [
    { startMin: 8 * 60 + 20, diffMin: 95, choices: [75, 85, 95, 115] },
    { startMin: 10 * 60 + 35, diffMin: 110, choices: [90, 100, 110, 125] },
    { startMin: 13 * 60 + 50, diffMin: 85, choices: [70, 85, 95, 105] },
    { startMin: 15 * 60 + 25, diffMin: 140, choices: [115, 125, 140, 155] },
    { startMin: 7 * 60 + 40, diffMin: 105, choices: [85, 95, 105, 115] },
  ],
};

function fmtClock(totalMin: number): string {
  const h = Math.floor(totalMin / 60) % 24;
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function fmtDur(mins: number, hUnit: string, mUnit: string): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}${mUnit}`;
  if (m === 0) return `${h}${hUnit}`;
  return `${h}${hUnit} ${m}${mUnit}`;
}

function pickRound(diff: Difficulty, prev?: ElapsedRound): ElapsedRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.startMin !== prev?.startMin || p.diffMin !== prev?.diffMin);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function ElapsedTimeJourneyGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui9 = MATH_GAMES_STAGE9_UI[locale] || MATH_GAMES_STAGE9_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<ElapsedRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("elapsed-time-journey", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const handlePick = (choice: number) => {
    if (locked || completed) return;
    if (choice === puzzle.diffMin) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui9.correctMsg} (${fmtDur(puzzle.diffMin, ui9.elapsedHoursUnit, ui9.elapsedMinsUnit)})`,
      });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui9.tryAgainMsg });
    }
  };

  const endMin = puzzle.startMin + puzzle.diffMin;
  const fullHours = Math.floor(puzzle.diffMin / 60);
  const midMin = puzzle.startMin + fullHours * 60;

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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui9.elapsedPrompt}</p>

      <div dir="ltr" className="mx-auto max-w-xl rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-teal-50 p-4 dark:border-indigo-900/50 dark:from-[#0f1730] dark:to-[#082026]">
        <svg viewBox="0 0 500 170" className="h-auto w-full" role="img" aria-label="Elapsed time timeline">
          {/* Dashed jump arcs */}
          <path d="M 80 86 Q 165 24 250 86" stroke="#f59e0b" strokeWidth="4" strokeDasharray="7 5" fill="none" />
          <path d="M 250 86 Q 335 30 420 86" stroke="#14b8a6" strokeWidth="4" strokeDasharray="7 5" fill="none" />
          <text x="165" y="42" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300" fontSize="14" fontWeight="800" fontFamily="system-ui,sans-serif">
            +? {ui9.elapsedHoursUnit}
          </text>
          <text x="335" y="46" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300" fontSize="14" fontWeight="800" fontFamily="system-ui,sans-serif">
            +? {ui9.elapsedMinsUnit}
          </text>
          <line x1="55" y1="88" x2="445" y2="88" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />

          {/* Start */}
          <circle cx="80" cy="88" r="13" fill="#f59e0b" stroke="#fff" strokeWidth="3" />
          <rect x="30" y="112" width="100" height="40" rx="10" fill="#0f172a" />
          <text x="80" y="138" textAnchor="middle" fill="#fde68a" fontSize="18" fontWeight="900" fontFamily="ui-monospace,monospace">
            {fmtClock(puzzle.startMin)}
          </text>

          {/* Midpoint helper */}
          <circle cx="250" cy="88" r="9" fill="#818cf8" stroke="#fff" strokeWidth="2.5" />
          <text x="250" y="134" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontSize="13" fontWeight="700" fontFamily="ui-monospace,monospace">
            {locked ? fmtClock(midMin) : "••:••"}
          </text>

          {/* End */}
          <circle cx="420" cy="88" r="13" fill="#14b8a6" stroke="#fff" strokeWidth="3" />
          <rect x="370" y="112" width="100" height="40" rx="10" fill="#0f172a" />
          <text x="420" y="138" textAnchor="middle" fill="#99f6e4" fontSize="18" fontWeight="900" fontFamily="ui-monospace,monospace">
            {fmtClock(endMin)}
          </text>
        </svg>
        <div className="mt-1 flex justify-between px-4 text-xs font-bold text-slate-600 dark:text-slate-300">
          <span>{ui9.elapsedStart}: {fmtClock(puzzle.startMin)}</span>
          <span>{ui9.elapsedEnd}: {fmtClock(endMin)}</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
        {puzzle.choices.map((c) => (
          <button
            key={c}
            type="button"
            disabled={locked}
            onClick={() => handlePick(c)}
            dir="ltr"
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-lg font-extrabold text-slate-900 tabular-nums transition-colors hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400 dark:hover:bg-slate-800"
          >
            {fmtDur(c, ui9.elapsedHoursUnit, ui9.elapsedMinsUnit)}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
