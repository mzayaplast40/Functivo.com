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

interface VolRound {
  kind: "prism" | "cylinder";
  l: number; // length or radius
  w: number; // width (ignored for cylinder)
  h: number;
  answer: number;
  options: number[];
}

const POOLS: Record<Difficulty, VolRound[]> = {
  0: [
    { kind: "prism", l: 2, w: 2, h: 2, answer: 8, options: [6, 8, 10, 12] },
    { kind: "prism", l: 3, w: 2, h: 2, answer: 12, options: [10, 12, 14, 16] },
    { kind: "prism", l: 3, w: 2, h: 3, answer: 18, options: [12, 16, 18, 24] },
    { kind: "prism", l: 4, w: 2, h: 2, answer: 16, options: [12, 14, 16, 20] },
  ],
  1: [
    { kind: "prism", l: 4, w: 3, h: 2, answer: 24, options: [18, 20, 24, 28] },
    { kind: "prism", l: 3, w: 3, h: 4, answer: 36, options: [27, 32, 36, 40] },
    { kind: "prism", l: 4, w: 3, h: 3, answer: 36, options: [24, 30, 36, 48] },
    { kind: "prism", l: 5, w: 2, h: 3, answer: 30, options: [20, 25, 30, 35] },
  ],
  2: [
    { kind: "cylinder", l: 2, w: 0, h: 5, answer: 62.8, options: [31.4, 50.2, 62.8, 75.4] },
    { kind: "cylinder", l: 2, w: 0, h: 4, answer: 50.24, options: [25.12, 40.2, 50.24, 62.8] },
    { kind: "prism", l: 4, w: 4, h: 3, answer: 48, options: [36, 42, 48, 64] },
    { kind: "cylinder", l: 3, w: 0, h: 2, answer: 56.52, options: [37.68, 48.2, 56.52, 62.8] },
  ],
};

function IsometricPrism({ l, w, h }: { l: number; w: number; h: number }) {
  const dx = 22;
  const dy = 11;
  const dz = 22;
  const originX = 150;
  const originY = 148;
  const cubes: React.ReactNode[] = [];

  for (let z = 0; z < h; z++) {
    for (let x = 0; x < l; x++) {
      for (let y = 0; y < w; y++) {
        const px = originX + (x - y) * dx;
        const py = originY + (x + y) * dy - z * dz;
        cubes.push(
          <g key={`${x}-${y}-${z}`}>
            <polygon points={`${px},${py - dz} ${px + dx},${py - dz + dy} ${px},${py - dz + 2 * dy} ${px - dx},${py - dz + dy}`} fill="#a5b4fc" stroke="#0f172a" strokeWidth="1.2" />
            <polygon points={`${px - dx},${py - dz + dy} ${px},${py - dz + 2 * dy} ${px},${py + 2 * dy} ${px - dx},${py + dy}`} fill="#6366f1" stroke="#0f172a" strokeWidth="1.2" />
            <polygon points={`${px + dx},${py - dz + dy} ${px},${py - dz + 2 * dy} ${px},${py + 2 * dy} ${px + dx},${py + dy}`} fill="#4338ca" stroke="#0f172a" strokeWidth="1.2" />
          </g>
        );
      }
    }
  }

  return (
    <svg viewBox="0 0 320 220" className="mx-auto h-48 w-full max-w-[320px]" aria-hidden="true">
      {cubes}
    </svg>
  );
}

function pickRound(diff: Difficulty, prev?: VolRound): VolRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => `${p.kind}-${p.l}-${p.w}-${p.h}` !== `${prev?.kind}-${prev?.l}-${prev?.w}-${prev?.h}`);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function VolumePacker3DGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui8 = MATH_GAMES_STAGE8_UI[locale] || MATH_GAMES_STAGE8_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<VolRound>(POOLS[0][0]);
  const [selected, setSelected] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("volume-packer-3d", difficulty);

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
      setFeedback({ type: "ok", text: `${ui.correct} (V = ${puzzle.answer} u³)` });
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
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui8.volPrompt}</p>
        <div dir="ltr" className="mt-1 font-mono text-base font-extrabold text-indigo-700 dark:text-amber-300">
          {puzzle.kind === "prism"
            ? `L = ${puzzle.l}, W = ${puzzle.w}, H = ${puzzle.h}`
            : `r = ${puzzle.l}, h = ${puzzle.h}  (π = 3.14)`}
        </div>
      </div>

      <div dir="ltr" className="mx-auto max-w-sm rounded-2xl border border-indigo-200 bg-slate-900 p-3 dark:border-indigo-900/60">
        {puzzle.kind === "prism" ? (
          <IsometricPrism l={puzzle.l} w={puzzle.w} h={puzzle.h} />
        ) : (
          <svg viewBox="0 0 260 190" className="mx-auto h-48 w-64" aria-hidden="true">
            <path d="M72 46 L72 140 A58 18 0 0 0 188 140 L188 46 Z" fill="#10b981" fillOpacity="0.45" stroke="#6ee7b7" strokeWidth="3" />
            <ellipse cx="130" cy="46" rx="58" ry="18" fill="#6ee7b7" fillOpacity="0.65" stroke="#a7f3d0" strokeWidth="3" />
            <line x1="130" y1="46" x2="188" y2="46" stroke="#fde047" strokeWidth="3.5" />
            <text x="159" y="38" textAnchor="middle" fill="#fde047" fontSize="15" fontWeight="800" fontFamily="monospace">
              r={puzzle.l}
            </text>
            <text x="206" y="100" textAnchor="start" fill="#bae6fd" fontSize="15" fontWeight="800" fontFamily="monospace">
              h={puzzle.h}
            </text>
          </svg>
        )}
      </div>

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
              className={`min-h-[56px] rounded-xl border-2 font-mono text-lg font-extrabold tabular-nums transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md scale-[1.04]"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
              }`}
            >
              {opt} u³
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
