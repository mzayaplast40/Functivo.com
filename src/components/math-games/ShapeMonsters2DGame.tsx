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

type ShapeId =
  | "triangle"
  | "square"
  | "rectangle"
  | "pentagon"
  | "hexagon"
  | "heptagon"
  | "octagon"
  | "circle";

const SHAPE_SIDES: Record<ShapeId, number> = {
  circle: 0,
  triangle: 3,
  square: 4,
  rectangle: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
};

const SHAPE_COLORS: Record<ShapeId, string> = {
  triangle: "#f97316",
  square: "#38bdf8",
  rectangle: "#2dd4bf",
  pentagon: "#ec4899",
  hexagon: "#a855f7",
  heptagon: "#eab308",
  octagon: "#f43f5e",
  circle: "#34d399",
};

interface ShapeRound {
  target: ShapeId;
  choices: ShapeId[];
  askBySides: boolean;
}

const POOLS: Record<Difficulty, ShapeRound[]> = {
  0: [
    { target: "triangle", choices: ["triangle", "square", "circle", "pentagon"], askBySides: true },
    { target: "square", choices: ["circle", "triangle", "square", "hexagon"], askBySides: false },
    { target: "circle", choices: ["triangle", "square", "circle", "rectangle"], askBySides: true },
    { target: "rectangle", choices: ["rectangle", "triangle", "circle", "pentagon"], askBySides: false },
    { target: "triangle", choices: ["circle", "rectangle", "triangle", "hexagon"], askBySides: false },
  ],
  1: [
    { target: "pentagon", choices: ["triangle", "square", "pentagon", "hexagon"], askBySides: true },
    { target: "hexagon", choices: ["square", "pentagon", "hexagon", "octagon"], askBySides: true },
    { target: "pentagon", choices: ["square", "rectangle", "pentagon", "hexagon"], askBySides: false },
    { target: "hexagon", choices: ["triangle", "pentagon", "hexagon", "circle"], askBySides: false },
    { target: "triangle", choices: ["triangle", "pentagon", "hexagon", "octagon"], askBySides: true },
  ],
  2: [
    { target: "heptagon", choices: ["pentagon", "hexagon", "heptagon", "octagon"], askBySides: true },
    { target: "octagon", choices: ["pentagon", "hexagon", "heptagon", "octagon"], askBySides: true },
    { target: "heptagon", choices: ["square", "hexagon", "heptagon", "octagon"], askBySides: false },
    { target: "octagon", choices: ["pentagon", "hexagon", "heptagon", "octagon"], askBySides: false },
    { target: "hexagon", choices: ["pentagon", "hexagon", "heptagon", "octagon"], askBySides: true },
  ],
};

function polygonPoints(sides: number, cx = 60, cy = 60, r = 44): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function MonsterGraphic({ shape }: { shape: ShapeId }) {
  const color = SHAPE_COLORS[shape];
  return (
    <svg viewBox="0 0 120 120" className="mx-auto h-24 w-24" aria-hidden="true">
      {shape === "circle" ? (
        <circle cx="60" cy="60" r="42" fill={color} stroke="#0f172a" strokeWidth="3" />
      ) : shape === "square" ? (
        <rect x="20" y="20" width="80" height="80" rx="8" fill={color} stroke="#0f172a" strokeWidth="3" />
      ) : shape === "rectangle" ? (
        <rect x="10" y="30" width="100" height="60" rx="8" fill={color} stroke="#0f172a" strokeWidth="3" />
      ) : (
        <polygon
          points={polygonPoints(SHAPE_SIDES[shape])}
          fill={color}
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {/* Friendly Monster Eyes & Smile */}
      <circle cx="48" cy="54" r="9" fill="#ffffff" />
      <circle cx="72" cy="54" r="9" fill="#ffffff" />
      <circle cx="49" cy="55" r="4" fill="#0f172a" />
      <circle cx="73" cy="55" r="4" fill="#0f172a" />
      <path d="M46 72 Q60 82 74 72" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

function pickRound(diff: Difficulty, prevTarget?: ShapeId): ShapeRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.target !== prevTarget);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function ShapeMonsters2DGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui7 = MATH_GAMES_STAGE7_UI[locale] || MATH_GAMES_STAGE7_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<ShapeRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<ShapeId | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("shape-monsters-2d", difficulty);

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

  const handlePick = (choice: ShapeId) => {
    if (locked || completed) return;
    setSelected(choice);
    if (choice === puzzle.target) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui.correct} (${ui7.shapes[puzzle.target]} = ${SHAPE_SIDES[puzzle.target]})`,
      });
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
          setPuzzle(pickRound(difficulty, puzzle.target));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const targetText = puzzle.askBySides
    ? `${SHAPE_SIDES[puzzle.target]} ${ui7.sidesWord}`
    : ui7.shapes[puzzle.target];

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
          {ui7.shapePromptSides}
        </p>
        <div className="mt-1 inline-flex items-center rounded-xl border border-teal-200 bg-teal-50 px-5 py-2 text-2xl font-extrabold text-teal-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300">
          {targetText}
        </div>
      </div>

      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
        {puzzle.choices.map((shape) => {
          const isPicked = selected === shape;
          const isCorrect = locked && shape === puzzle.target;
          return (
            <button
              key={shape}
              type="button"
              onClick={() => handlePick(shape)}
              disabled={locked}
              className={`flex min-h-[140px] flex-col items-center justify-center rounded-2xl border-2 p-4 transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-50 shadow-md scale-[1.04] dark:bg-emerald-950/50"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 dark:bg-rose-950/50"
                    : "border-slate-200 bg-white hover:border-teal-400 hover:bg-teal-50/40 dark:border-slate-700 dark:bg-[#08111a] dark:hover:border-amber-400"
              }`}
            >
              <MonsterGraphic shape={shape} />
              <span className="mt-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                {puzzle.askBySides ? ui7.shapes[shape] : ""}
              </span>
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
