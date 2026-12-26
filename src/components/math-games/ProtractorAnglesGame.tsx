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

const POOLS: Record<Difficulty, number[]> = {
  0: [30, 45, 60, 90, 120, 180],
  1: [20, 40, 70, 100, 130, 150],
  2: [15, 35, 65, 85, 115, 145, 165],
};

function pickAngle(diff: Difficulty, prev?: number): number {
  const pool = POOLS[diff];
  const filtered = pool.filter((a) => a !== prev);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function ProtractorAnglesGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui7 = MATH_GAMES_STAGE7_UI[locale] || MATH_GAMES_STAGE7_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<number>(60);
  const [angle, setAngle] = useState<number>(90);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("interactive-protractor-angles", difficulty);

  useEffect(() => {
    setTarget(pickAngle(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setAngle(90);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setTarget(pickAngle(d));
  }, []);

  const stepAngle = (delta: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setAngle((prev) => Math.max(0, Math.min(180, prev + delta)));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (angle === target) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${target}°)` });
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
          setTarget(pickAngle(difficulty, target));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const rad = (angle * Math.PI) / 180;
  const rx = 148 * Math.cos(rad);
  const ry = -148 * Math.sin(rad);
  const sx = 98 * Math.cos(rad);
  const sy = -98 * Math.sin(rad);

  const angleKind =
    angle === 90
      ? ui7.rightLabel
      : angle === 180
        ? ui7.straightLabel
        : angle < 90
          ? ui7.acuteLabel
          : ui7.obtuseLabel;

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
          {ui7.anglePrompt}
        </p>
        <div className="mt-1 inline-flex items-center gap-3">
          <span dir="ltr" className="font-mono text-4xl font-black text-sky-700 tabular-nums dark:text-amber-300">
            {target}°
          </span>
        </div>
      </div>

      {/* SVG Semicircular Protractor */}
      <div dir="ltr" className="mx-auto max-w-lg rounded-2xl border border-sky-200 bg-slate-900 p-4 dark:border-sky-900/60">
        <svg viewBox="-190 -185 380 210" className="mx-auto h-52 w-full max-w-[400px]" aria-hidden="true">
          <path
            d="M -160 0 A 160 160 0 0 1 160 0 Z"
            fill="#38bdf8"
            fillOpacity="0.14"
            stroke="#7dd3fc"
            strokeWidth="3"
          />
          <path
            d="M -100 0 A 100 100 0 0 1 100 0 Z"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.5"
          />
          {/* Ticks every 15° */}
          {Array.from({ length: 13 }).map((_, i) => {
            const deg = i * 15;
            const r = (deg * Math.PI) / 180;
            const inner = deg % 30 === 0 ? 140 : 149;
            return (
              <line
                key={deg}
                x1={inner * Math.cos(r)}
                y1={-inner * Math.sin(r)}
                x2={159 * Math.cos(r)}
                y2={-159 * Math.sin(r)}
                stroke={deg % 90 === 0 ? "#fde047" : "#bae6fd"}
                strokeWidth={deg % 30 === 0 ? 2.5 : 1.5}
              />
            );
          })}
          {/* Shaded Angle Sector */}
          {angle > 0 && (
            <path
              d={`M 0 0 L 98 0 A 98 98 0 0 0 ${sx.toFixed(2)} ${sy.toFixed(2)} Z`}
              fill="#fbbf24"
              fillOpacity="0.32"
            />
          )}
          {/* Baseline Ray */}
          <line x1="0" y1="0" x2="156" y2="0" stroke="#34d399" strokeWidth="4.5" strokeLinecap="round" />
          {/* Movable Ray */}
          <line
            x1="0"
            y1="0"
            x2={rx.toFixed(2)}
            y2={ry.toFixed(2)}
            stroke="#fbbf24"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="8" fill="#fde047" stroke="#0f172a" strokeWidth="2.5" />
          <text x="0" y="-167" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="700" fontFamily="monospace">
            90°
          </text>
          <text x="172" y="4" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="700" fontFamily="monospace">
            0°
          </text>
          <text x="-172" y="4" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="700" fontFamily="monospace">
            180°
          </text>
        </svg>

        <div className="mt-1 flex items-center justify-center gap-3">
          <span className="font-mono text-xl font-black text-amber-300 tabular-nums">{angle}°</span>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-sky-200">
            {angleKind}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="mx-auto max-w-md space-y-4">
        <div dir="ltr" className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => stepAngle(-5)}
            disabled={locked}
            className="min-h-[44px] min-w-[54px] rounded-xl border border-slate-300 bg-white font-mono text-sm font-bold text-slate-900 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100"
          >
            −5°
          </button>
          <input
            type="range"
            min={0}
            max={180}
            step={5}
            value={angle}
            onChange={(e) => {
              if (!locked) {
                setAngle(Number(e.target.value));
                setFeedback(null);
              }
            }}
            aria-label="Angle degrees"
            className="h-3 flex-1 cursor-pointer accent-amber-400"
          />
          <button
            type="button"
            onClick={() => stepAngle(5)}
            disabled={locked}
            className="min-h-[44px] min-w-[54px] rounded-xl border border-slate-300 bg-white font-mono text-sm font-bold text-slate-900 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100"
          >
            +5°
          </button>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={handleCheck}
            disabled={locked}
            className="min-h-[46px] rounded-xl bg-sky-600 px-8 py-2.5 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
          >
            {ui7.checkLabel}
          </button>
        </div>
      </div>
    </MathGameShell>
  );
}
