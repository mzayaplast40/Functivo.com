"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE10_UI } from "@/i18n/math-games-stage10-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface SubRound {
  start: number;
  move: number;
  labelMove: string;
  choices: number[];
}

const POOLS: Record<Difficulty, SubRound[]> = {
  0: [
    { start: 2, move: -5, labelMove: "−5", choices: [-4, -3, -2, 3] },
    { start: -2, move: -3, labelMove: "−3", choices: [-6, -5, -1, 1] },
    { start: -4, move: 6, labelMove: "+6", choices: [-2, 1, 2, 3] },
    { start: 0, move: -6, labelMove: "−6", choices: [-7, -6, -4, 6] },
    { start: -5, move: 5, labelMove: "+5", choices: [-1, 0, 1, 5] },
  ],
  1: [
    { start: -3, move: -5, labelMove: "−5", choices: [-8, -6, -2, 2] },
    { start: -7, move: 4, labelMove: "+4", choices: [-11, -3, -2, 3] },
    { start: 4, move: -9, labelMove: "−9", choices: [-6, -5, -4, 5] },
    { start: -6, move: 9, labelMove: "+9", choices: [-3, 2, 3, 4] },
    { start: 3, move: -7, labelMove: "−7", choices: [-5, -4, -3, 4] },
  ],
  2: [
    { start: -2, move: 4, labelMove: "− (−4)", choices: [-6, -2, 2, 6] },
    { start: -6, move: 3, labelMove: "− (−3)", choices: [-9, -3, 3, 9] },
    { start: 1, move: -8, labelMove: "+ (−8)", choices: [-9, -7, -6, 7] },
    { start: -5, move: -4, labelMove: "+ (−4)", choices: [-9, -1, 1, 9] },
    { start: -3, move: 8, labelMove: "− (−8)", choices: [-11, -5, 5, 11] },
  ],
};

function fmtSigned(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0";
}

function pickRound(diff: Difficulty, prev?: SubRound): SubRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.start !== prev?.start || p.labelMove !== prev?.labelMove);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function NegativeSubmarineGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui10 = MATH_GAMES_STAGE10_UI[locale] || MATH_GAMES_STAGE10_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<SubRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("negative-numbers-submarine", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;
  const answer = puzzle.start + puzzle.move;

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

  const handlePick = (val: number) => {
    if (locked || completed) return;
    if (val === answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui10.correctMsg} (${fmtSigned(answer)})` });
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
      setFeedback({ type: "err", text: ui10.tryAgainMsg });
    }
  };

  // Map -10..+6 to SVG y = 210..20
  const yOf = (v: number) => 210 - ((Math.max(-10, Math.min(6, v)) + 10) / 16) * 190;
  const subY = yOf(locked ? answer : puzzle.start);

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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui10.subPrompt}</p>

      <div dir="ltr" className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-6 rounded-2xl border border-sky-300 bg-gradient-to-b from-sky-200 via-sky-600 to-sky-950 p-4 shadow-sm dark:border-sky-800">
        <svg viewBox="0 0 260 230" className="h-52 w-auto" role="img" aria-label="Ocean vertical number line">
          <line x1="0" y1={yOf(0)} x2="260" y2={yOf(0)} stroke="#fde047" strokeWidth="3" strokeDasharray="6 4" />
          <line x1="58" y1="16" x2="58" y2="216" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
          {[-10, -8, -6, -4, -2, 0, 2, 4, 6].map((v) => {
            const y = yOf(v);
            return (
              <g key={v}>
                <line x1="48" y1={y} x2="68" y2={y} stroke={v === 0 ? "#fde047" : "#e0f2fe"} strokeWidth="3" />
                <text
                  x="42"
                  y={y + 4}
                  textAnchor="end"
                  fill={v === 0 ? "#fde047" : v > 0 ? "#0f172a" : "#e0f2fe"}
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="ui-monospace,monospace"
                >
                  {fmtSigned(v)}
                </text>
              </g>
            );
          })}
          {/* Submarine marker */}
          <g transform={`translate(160 ${subY})`} style={{ transition: "transform 450ms ease" }}>
            <ellipse cx="0" cy="0" rx="46" ry="18" fill="#facc15" stroke="#b45309" strokeWidth="3" />
            <rect x="-14" y="-22" width="28" height="14" rx="5" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" />
            <circle cx="-14" cy="0" r="6" fill="#e0f2fe" />
            <circle cx="8" cy="0" r="6" fill="#e0f2fe" />
            <text x="0" y="34" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="900" fontFamily="ui-monospace,monospace">
              {locked ? fmtSigned(answer) : fmtSigned(puzzle.start)}
            </text>
          </g>
        </svg>

        <div className="rounded-2xl bg-slate-950/75 px-5 py-4 text-center text-white backdrop-blur">
          <div className="text-xs font-bold uppercase text-sky-300">{ui10.subStart}</div>
          <div className="font-mono text-2xl font-black text-amber-300">{fmtSigned(puzzle.start)}</div>
          <div className="mt-3 text-xs font-bold uppercase text-sky-300">{ui10.subMove}</div>
          <div className="font-mono text-2xl font-black text-white">{puzzle.labelMove}</div>
          <div className="mt-3 border-t border-white/20 pt-2 text-[11px] font-semibold text-sky-200">
            0 = {ui10.subSeaLevel}
          </div>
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
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 tabular-nums transition-colors hover:border-sky-400 hover:bg-sky-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            {fmtSigned(c)}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
