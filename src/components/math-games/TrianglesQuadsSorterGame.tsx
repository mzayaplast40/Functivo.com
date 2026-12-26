"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE7_UI, type MathGamesStage7Ui } from "@/i18n/math-games-stage7-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

type ClassKey = keyof MathGamesStage7Ui["classes"];

interface PolyRound {
  target: ClassKey;
  options: ClassKey[];
}

const POOLS: Record<Difficulty, PolyRound[]> = {
  0: [
    { target: "rightTri", options: ["rightTri", "acuteTri", "obtuseTri", "squareQuad"] },
    { target: "squareQuad", options: ["squareQuad", "rectQuad", "trapezoidQuad", "rhombusQuad"] },
    { target: "rectQuad", options: ["squareQuad", "rectQuad", "parallelogramQuad", "trapezoidQuad"] },
    { target: "acuteTri", options: ["rightTri", "acuteTri", "obtuseTri", "rectQuad"] },
  ],
  1: [
    { target: "obtuseTri", options: ["rightTri", "acuteTri", "obtuseTri", "equilateralTri"] },
    { target: "rhombusQuad", options: ["squareQuad", "rectQuad", "rhombusQuad", "trapezoidQuad"] },
    { target: "trapezoidQuad", options: ["rectQuad", "rhombusQuad", "trapezoidQuad", "parallelogramQuad"] },
    { target: "parallelogramQuad", options: ["squareQuad", "trapezoidQuad", "parallelogramQuad", "rhombusQuad"] },
  ],
  2: [
    { target: "equilateralTri", options: ["equilateralTri", "isoscelesTri", "scaleneTri", "rightTri"] },
    { target: "isoscelesTri", options: ["equilateralTri", "isoscelesTri", "scaleneTri", "obtuseTri"] },
    { target: "scaleneTri", options: ["equilateralTri", "isoscelesTri", "scaleneTri", "rightTri"] },
    { target: "rhombusQuad", options: ["squareQuad", "rectQuad", "rhombusQuad", "parallelogramQuad"] },
  ],
};

function PolygonSvg({ kind }: { kind: ClassKey }) {
  return (
    <svg viewBox="0 0 260 165" className="mx-auto h-40 w-64" aria-hidden="true">
      {kind === "rightTri" && (
        <g>
          <polygon points="50,140 50,30 210,140" fill="#10b981" fillOpacity="0.28" stroke="#059669" strokeWidth="4" strokeLinejoin="round" />
          <path d="M50 118 L72 118 L72 140" fill="none" stroke="#f59e0b" strokeWidth="3.5" />
        </g>
      )}
      {kind === "acuteTri" && (
        <polygon points="130,24 52,140 208,140" fill="#38bdf8" fillOpacity="0.28" stroke="#0284c7" strokeWidth="4" strokeLinejoin="round" />
      )}
      {kind === "obtuseTri" && (
        <g>
          <polygon points="36,136 96,136 226,48" fill="#f97316" fillOpacity="0.28" stroke="#ea580c" strokeWidth="4" strokeLinejoin="round" />
          <path d="M76 136 A 22 22 0 0 1 112 122" fill="none" stroke="#fbbf24" strokeWidth="3" />
        </g>
      )}
      {kind === "equilateralTri" && (
        <g>
          <polygon points="130,22 64,136 196,136" fill="#a855f7" fillOpacity="0.26" stroke="#7c3aed" strokeWidth="4" strokeLinejoin="round" />
          <line x1="90" y1="74" x2="104" y2="82" stroke="#fbbf24" strokeWidth="3.5" />
          <line x1="156" y1="82" x2="170" y2="74" stroke="#fbbf24" strokeWidth="3.5" />
          <line x1="130" y1="128" x2="130" y2="144" stroke="#fbbf24" strokeWidth="3.5" />
        </g>
      )}
      {kind === "isoscelesTri" && (
        <g>
          <polygon points="130,20 84,142 176,142" fill="#ec4899" fillOpacity="0.26" stroke="#db2777" strokeWidth="4" strokeLinejoin="round" />
          <line x1="100" y1="78" x2="114" y2="83" stroke="#fbbf24" strokeWidth="3.5" />
          <line x1="146" y1="83" x2="160" y2="78" stroke="#fbbf24" strokeWidth="3.5" />
        </g>
      )}
      {kind === "scaleneTri" && (
        <polygon points="44,138 96,34 222,118" fill="#14b8a6" fillOpacity="0.26" stroke="#0d9488" strokeWidth="4" strokeLinejoin="round" />
      )}
      {kind === "squareQuad" && (
        <g>
          <rect x="78" y="30" width="104" height="104" fill="#38bdf8" fillOpacity="0.28" stroke="#0284c7" strokeWidth="4" />
          <path d="M78 118 L94 118 L94 134" fill="none" stroke="#f59e0b" strokeWidth="3" />
          <line x1="130" y1="22" x2="130" y2="38" stroke="#fbbf24" strokeWidth="3" />
          <line x1="130" y1="126" x2="130" y2="142" stroke="#fbbf24" strokeWidth="3" />
        </g>
      )}
      {kind === "rectQuad" && (
        <g>
          <rect x="42" y="42" width="176" height="82" fill="#2dd4bf" fillOpacity="0.28" stroke="#0d9488" strokeWidth="4" />
          <path d="M42 108 L58 108 L58 124" fill="none" stroke="#f59e0b" strokeWidth="3" />
        </g>
      )}
      {kind === "rhombusQuad" && (
        <g>
          <polygon points="130,22 204,82 130,142 56,82" fill="#fbbf24" fillOpacity="0.28" stroke="#d97706" strokeWidth="4" strokeLinejoin="round" />
          <line x1="163" y1="44" x2="173" y2="56" stroke="#0284c7" strokeWidth="3" />
          <line x1="87" y1="56" x2="97" y2="44" stroke="#0284c7" strokeWidth="3" />
        </g>
      )}
      {kind === "trapezoidQuad" && (
        <polygon points="82,38 178,38 220,132 40,132" fill="#f59e0b" fillOpacity="0.26" stroke="#d97706" strokeWidth="4" strokeLinejoin="round" />
      )}
      {kind === "parallelogramQuad" && (
        <polygon points="74,40 218,40 186,128 42,128" fill="#818cf8" fillOpacity="0.28" stroke="#4f46e5" strokeWidth="4" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function pickPoly(diff: Difficulty, prev?: ClassKey): PolyRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.target !== prev);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function TrianglesQuadsSorterGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui7 = MATH_GAMES_STAGE7_UI[locale] || MATH_GAMES_STAGE7_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<PolyRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<ClassKey | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("triangles-quadrilaterals-sorter", difficulty);

  useEffect(() => {
    setPuzzle(pickPoly(difficulty));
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
    setPuzzle(pickPoly(d));
  }, []);

  const handlePick = (opt: ClassKey) => {
    if (locked || completed) return;
    setSelected(opt);
    if (opt === puzzle.target) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${ui7.classes[puzzle.target]})` });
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
          setPuzzle(pickPoly(difficulty, puzzle.target));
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
          {ui7.classifyPrompt}
        </p>
      </div>

      <div className="mx-auto max-w-sm rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-[#0a1e21]">
        <PolygonSvg kind={puzzle.target} />
      </div>

      <div className="mx-auto grid max-w-xl grid-cols-2 gap-3">
        {puzzle.options.map((opt) => {
          const isPicked = selected === opt;
          const isCorrect = locked && opt === puzzle.target;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(opt)}
              disabled={locked}
              className={`min-h-[54px] rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md scale-[1.03]"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-emerald-400 hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
              }`}
            >
              {ui7.classes[opt]}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
