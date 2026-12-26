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

type RelType = "altInterior" | "corresponding" | "supplementary";

interface TransRound {
  given: number;
  relation: RelType;
  answer: number;
  options: number[];
}

const POOLS: Record<Difficulty, TransRound[]> = {
  0: [
    { given: 65, relation: "corresponding", answer: 65, options: [55, 65, 115, 125] },
    { given: 70, relation: "altInterior", answer: 70, options: [70, 80, 110, 120] },
    { given: 120, relation: "corresponding", answer: 120, options: [60, 90, 110, 120] },
    { given: 50, relation: "altInterior", answer: 50, options: [40, 50, 130, 140] },
  ],
  1: [
    { given: 110, relation: "supplementary", answer: 70, options: [60, 70, 80, 110] },
    { given: 65, relation: "supplementary", answer: 115, options: [65, 105, 115, 125] },
    { given: 135, relation: "supplementary", answer: 45, options: [35, 45, 55, 135] },
    { given: 82, relation: "altInterior", answer: 82, options: [78, 82, 92, 98] },
  ],
  2: [
    { given: 128, relation: "supplementary", answer: 52, options: [48, 52, 62, 128] },
    { given: 47, relation: "supplementary", answer: 133, options: [47, 123, 133, 143] },
    { given: 114, relation: "supplementary", answer: 66, options: [56, 66, 76, 114] },
    { given: 73, relation: "corresponding", answer: 73, options: [73, 83, 107, 117] },
  ],
};

function pickRound(diff: Difficulty, prev?: TransRound): TransRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.given}-${p.relation}` !== `${prev?.given}-${prev?.relation}`);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function ParallelTransversalsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui8 = MATH_GAMES_STAGE8_UI[locale] || MATH_GAMES_STAGE8_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<TransRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("parallel-lines-transversals", difficulty);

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

  const handlePick = (opt: number) => {
    if (locked || completed) return;
    setSelected(opt);
    if (opt === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (x = ${puzzle.answer}°)` });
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
          setPuzzle(pickRound(difficulty, puzzle));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const relText =
    puzzle.relation === "altInterior"
      ? ui8.altInterior
      : puzzle.relation === "corresponding"
        ? ui8.corresponding
        : ui8.supplementary;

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
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui8.transPrompt}</p>
        <div className="mt-1 inline-flex items-center rounded-xl border border-sky-200 bg-sky-50 px-4 py-1 text-xs font-bold text-sky-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200">
          {relText}
        </div>
      </div>

      {/* SVG Parallel Lines + Transversal */}
      <div dir="ltr" className="mx-auto max-w-lg rounded-2xl border border-sky-200 bg-slate-900 p-4 dark:border-sky-900/60">
        <svg viewBox="0 0 420 200" className="mx-auto h-48 w-full max-w-[420px]" aria-hidden="true">
          <line x1="30" y1="62" x2="390" y2="62" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <line x1="30" y1="138" x2="390" y2="138" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <path d="M352 54 L364 62 L352 70" fill="none" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
          <path d="M352 130 L364 138 L352 146" fill="none" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
          {/* Transversal */}
          <line x1="140" y1="184" x2="280" y2="18" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />

          {/* Given angle badge (top intersection: ~242, 62) */}
          <circle cx="268" cy="48" r="22" fill="#10b981" fillOpacity="0.28" stroke="#6ee7b7" strokeWidth="2.5" />
          <text x="268" y="54" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="900" fontFamily="monospace">
            {puzzle.given}°
          </text>

          {/* Unknown angle x badge */}
          {puzzle.relation === "corresponding" && (
            <g>
              <circle cx="204" cy="124" r="22" fill="#f97316" fillOpacity="0.32" stroke="#fb923c" strokeWidth="2.5" />
              <text x="204" y="130" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900" fontFamily="monospace">
                {locked ? `${puzzle.answer}°` : "x°"}
              </text>
            </g>
          )}
          {puzzle.relation === "altInterior" && (
            <g>
              <circle cx="152" cy="154" r="22" fill="#f97316" fillOpacity="0.32" stroke="#fb923c" strokeWidth="2.5" />
              <text x="152" y="160" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900" fontFamily="monospace">
                {locked ? `${puzzle.answer}°` : "x°"}
              </text>
            </g>
          )}
          {puzzle.relation === "supplementary" && (
            <g>
              <circle cx="218" cy="44" r="22" fill="#f97316" fillOpacity="0.32" stroke="#fb923c" strokeWidth="2.5" />
              <text x="218" y="50" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900" fontFamily="monospace">
                {locked ? `${puzzle.answer}°` : "x°"}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div dir="ltr" className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = locked && opt === puzzle.answer;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(opt)}
              disabled={locked}
              className={`min-h-[54px] rounded-xl border-2 font-mono text-xl font-extrabold tabular-nums transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md scale-[1.04]"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-sky-400 hover:bg-sky-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
              }`}
            >
              {opt}°
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
