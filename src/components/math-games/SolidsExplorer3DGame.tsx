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

type SolidId = "cube" | "cylinder" | "cone" | "pyramid";

const SOLIDS: SolidId[] = ["cube", "cylinder", "cone", "pyramid"];

function NetSvg({ solid, variant }: { solid: SolidId; variant: number }) {
  if (solid === "cube") {
    return (
      <svg viewBox="0 0 220 170" className="mx-auto h-40 w-52" aria-hidden="true">
        <g fill="#38bdf8" fillOpacity="0.28" stroke="#0284c7" strokeWidth="2.5">
          {variant % 2 === 0 ? (
            <>
              <rect x="65" y="15" width="40" height="40" rx="4" />
              <rect x="25" y="55" width="40" height="40" rx="4" />
              <rect x="65" y="55" width="40" height="40" rx="4" fill="#fbbf24" fillOpacity="0.4" />
              <rect x="105" y="55" width="40" height="40" rx="4" />
              <rect x="145" y="55" width="40" height="40" rx="4" />
              <rect x="65" y="95" width="40" height="40" rx="4" />
            </>
          ) : (
            <>
              <rect x="25" y="15" width="40" height="40" rx="4" />
              <rect x="25" y="55" width="40" height="40" rx="4" />
              <rect x="65" y="55" width="40" height="40" rx="4" fill="#fbbf24" fillOpacity="0.4" />
              <rect x="105" y="55" width="40" height="40" rx="4" />
              <rect x="145" y="55" width="40" height="40" rx="4" />
              <rect x="145" y="95" width="40" height="40" rx="4" />
            </>
          )}
        </g>
      </svg>
    );
  }
  if (solid === "cylinder") {
    return (
      <svg viewBox="0 0 220 170" className="mx-auto h-40 w-52" aria-hidden="true">
        <g stroke="#059669" strokeWidth="2.5">
          <rect x="40" y="60" width="140" height="50" rx="4" fill="#34d399" fillOpacity="0.3" />
          <circle cx="110" cy="36" r="24" fill="#6ee7b7" fillOpacity="0.45" />
          <circle cx="110" cy="134" r="24" fill="#6ee7b7" fillOpacity="0.45" />
        </g>
      </svg>
    );
  }
  if (solid === "cone") {
    return (
      <svg viewBox="0 0 220 170" className="mx-auto h-40 w-52" aria-hidden="true">
        <g stroke="#d97706" strokeWidth="2.5">
          <path d="M110 22 L46 106 A82 82 0 0 0 174 106 Z" fill="#fbbf24" fillOpacity="0.35" strokeLinejoin="round" />
          <circle cx="110" cy="136" r="22" fill="#fde68a" fillOpacity="0.6" />
        </g>
      </svg>
    );
  }
  // Square pyramid
  return (
    <svg viewBox="0 0 220 170" className="mx-auto h-40 w-52" aria-hidden="true">
      <g stroke="#7c3aed" strokeWidth="2.5" strokeLinejoin="round">
        <rect x="85" y="60" width="50" height="50" fill="#c084fc" fillOpacity="0.42" />
        <polygon points="85,60 135,60 110,16" fill="#a855f7" fillOpacity="0.28" />
        <polygon points="85,110 135,110 110,154" fill="#a855f7" fillOpacity="0.28" />
        <polygon points="85,60 85,110 41,85" fill="#a855f7" fillOpacity="0.28" />
        <polygon points="135,60 135,110 179,85" fill="#a855f7" fillOpacity="0.28" />
      </g>
    </svg>
  );
}

function SolidMiniIcon({ solid }: { solid: SolidId }) {
  if (solid === "cube") {
    return (
      <svg viewBox="0 0 64 64" className="mx-auto h-12 w-12" aria-hidden="true">
        <polygon points="32,8 54,20 32,32 10,20" fill="#7dd3fc" stroke="#0f172a" strokeWidth="2" />
        <polygon points="10,20 32,32 32,56 10,44" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
        <polygon points="54,20 32,32 32,56 54,44" fill="#0369a1" stroke="#0f172a" strokeWidth="2" />
      </svg>
    );
  }
  if (solid === "cylinder") {
    return (
      <svg viewBox="0 0 64 64" className="mx-auto h-12 w-12" aria-hidden="true">
        <path d="M14 18 L14 48 A18 7 0 0 0 50 48 L50 18 Z" fill="#10b981" stroke="#064e3b" strokeWidth="2" />
        <ellipse cx="32" cy="18" rx="18" ry="7" fill="#6ee7b7" stroke="#064e3b" strokeWidth="2" />
      </svg>
    );
  }
  if (solid === "cone") {
    return (
      <svg viewBox="0 0 64 64" className="mx-auto h-12 w-12" aria-hidden="true">
        <polygon points="32,8 12,50 52,50" fill="#f59e0b" stroke="#78350f" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="32" cy="50" rx="20" ry="6" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="mx-auto h-12 w-12" aria-hidden="true">
      <polygon points="32,8 10,46 32,54" fill="#a855f7" stroke="#3b0764" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="32,8 54,46 32,54" fill="#7e22ce" stroke="#3b0764" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function pickSolid(diff: Difficulty, prev?: SolidId): { solid: SolidId; variant: number } {
  const pool: SolidId[] = diff === 0 ? ["cube", "cylinder", "cone"] : SOLIDS;
  const filtered = pool.filter((s) => s !== prev);
  const solid = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
  return { solid, variant: diff === 2 ? Math.floor(Math.random() * 2) : 0 };
}

export function SolidsExplorer3DGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui7 = MATH_GAMES_STAGE7_UI[locale] || MATH_GAMES_STAGE7_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<{ solid: SolidId; variant: number }>({ solid: "cube", variant: 0 });
  const [selected, setSelected] = useState<SolidId | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("solids-explorer-3d", difficulty);

  useEffect(() => {
    setPuzzle(pickSolid(difficulty));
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
    setPuzzle(pickSolid(d));
  }, []);

  const handlePick = (solid: SolidId) => {
    if (locked || completed) return;
    setSelected(solid);
    if (solid === puzzle.solid) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${ui7.solids[puzzle.solid]})` });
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
          setPuzzle(pickSolid(difficulty, puzzle.solid));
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
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui7.solidPrompt}</p>
      </div>

      {/* Unfolded Net Showcase */}
      <div className="mx-auto max-w-sm rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-900/60 dark:bg-[#0d142c]">
        <NetSvg solid={puzzle.solid} variant={puzzle.variant} />
      </div>

      {/* 4 Solid Options */}
      <div className="mx-auto grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
        {SOLIDS.map((solid) => {
          const isPicked = selected === solid;
          const isCorrect = locked && solid === puzzle.solid;
          return (
            <button
              key={solid}
              type="button"
              onClick={() => handlePick(solid)}
              disabled={locked}
              className={`flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-3 text-xs font-bold transition-all ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-md dark:bg-emerald-950/60 dark:text-emerald-200"
                  : isPicked && !locked
                    ? "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:border-amber-400"
              }`}
            >
              <SolidMiniIcon solid={solid} />
              <span>{ui7.solids[solid]}</span>
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
