"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE12_UI } from "@/i18n/math-games-stage12-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface TrigRound {
  angle: number;
  prompt: string;
  answer: string;
  choices: string[];
}

const PRESETS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 270, 360];

const POOLS: Record<Difficulty, TrigRound[]> = {
  0: [
    { angle: 0, prompt: "cos 0°", answer: "1", choices: ["0", "1", "−1", "1/2"] },
    { angle: 90, prompt: "sin 90°", answer: "1", choices: ["0", "1", "−1", "1/2"] },
    { angle: 30, prompt: "sin 30°", answer: "1/2", choices: ["1/2", "√2/2", "√3/2", "1"] },
    { angle: 60, prompt: "cos 60°", answer: "1/2", choices: ["0", "1/2", "√2/2", "√3/2"] },
    { angle: 45, prompt: "tan 45°", answer: "1", choices: ["0", "1/2", "1", "√3"] },
  ],
  1: [
    { angle: 45, prompt: "sin 45°", answer: "√2/2", choices: ["1/2", "√2/2", "√3/2", "1"] },
    { angle: 30, prompt: "cos 30°", answer: "√3/2", choices: ["1/2", "√2/2", "√3/2", "1"] },
    { angle: 180, prompt: "cos 180°", answer: "−1", choices: ["−1", "0", "1", "−1/2"] },
    { angle: 270, prompt: "sin 270°", answer: "−1", choices: ["−1", "0", "1", "√2/2"] },
    { angle: 60, prompt: "sin 60°", answer: "√3/2", choices: ["1/2", "√2/2", "√3/2", "1"] },
  ],
  2: [
    { angle: 120, prompt: "cos 120°", answer: "−1/2", choices: ["−1/2", "1/2", "−√3/2", "√3/2"] },
    { angle: 150, prompt: "sin 150°", answer: "1/2", choices: ["−1/2", "1/2", "√2/2", "√3/2"] },
    { angle: 135, prompt: "cos 135°", answer: "−√2/2", choices: ["−√2/2", "√2/2", "−1/2", "−√3/2"] },
    { angle: 90, prompt: "tan 90°", answer: "∞ (undef.)", choices: ["0", "1", "−1", "∞ (undef.)"] },
    { angle: 135, prompt: "tan 135°", answer: "−1", choices: ["−1", "0", "1", "√3"] },
  ],
};

function fmt(val: number): string {
  return Math.abs(val) < 0.001 ? "0" : val.toFixed(2);
}

function pickRound(diff: Difficulty, prev?: TrigRound): TrigRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((r) => r.prompt !== prev?.prompt);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function UnitCircleTrigGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui12 = MATH_GAMES_STAGE12_UI[locale] || MATH_GAMES_STAGE12_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<TrigRound>(POOLS[0][0]);
  const [angle, setAngle] = useState<number>(POOLS[0][0].angle);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("unit-circle-trigonometry-explorer", difficulty);

  useEffect(() => {
    const r = pickRound(difficulty);
    setPuzzle(r);
    setAngle(r.angle);
  }, [difficulty]);

  const rad = (angle * Math.PI) / 180;
  const cosV = Math.cos(rad);
  const sinV = Math.sin(rad);
  const tanStr = Math.abs(cosV) < 0.001 ? "undef." : fmt(sinV / cosV);

  const R = 98;
  const px = cosV * R;
  const py = -sinV * R;

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    const r = pickRound(d);
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPuzzle(r);
    setAngle(r.angle);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
  }, []);

  const handlePick = (choice: string) => {
    if (locked || completed) return;
    if (choice === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui12.correctMsg} (${puzzle.prompt} = ${puzzle.answer})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          const next = pickRound(difficulty, puzzle);
          setRound((r) => r + 1);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(next);
          setAngle(next.angle);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui12.tryAgainMsg });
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
      <div className="space-y-4">
        <div className="text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui12.unitPrompt}</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" dir="ltr">
            {puzzle.prompt} = ?
          </p>
        </div>

        <div className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900" dir="ltr">
          <svg viewBox="-145 -132 290 264" className="h-56 w-auto">
            {/* Axes */}
            <line x1={-130} y1={0} x2={130} y2={0} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth={2} />
            <line x1={0} y1={-120} x2={0} y2={120} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth={2} />
            {/* Circle */}
            <circle r={R} fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth={3} />
            {/* Shaded triangle */}
            <polygon points={`0,0 ${px.toFixed(1)},0 ${px.toFixed(1)},${py.toFixed(1)}`} fill="#14b8a6" fillOpacity={0.2} />
            {/* cos leg */}
            <line x1={0} y1={0} x2={px} y2={0} stroke="#0284c7" strokeWidth={5} strokeLinecap="round" />
            {/* sin leg */}
            <line x1={px} y1={0} x2={px} y2={py} stroke="#e11d48" strokeWidth={5} strokeLinecap="round" />
            {/* radius */}
            <line x1={0} y1={0} x2={px} y2={py} stroke="#f59e0b" strokeWidth={4} strokeLinecap="round" />
            {/* Point P */}
            <circle cx={px} cy={py} r={8} fill="#facc15" stroke="#0f172a" strokeWidth={2.5} />
            {/* Axis labels */}
            <text x={R + 8} y={4} className="fill-slate-500 text-[10px] font-bold dark:fill-slate-400">(1,0)</text>
            <text x={-R - 36} y={4} className="fill-slate-500 text-[10px] font-bold dark:fill-slate-400">(−1,0)</text>
            <text x={0} y={-R - 10} textAnchor="middle" className="fill-slate-500 text-[10px] font-bold dark:fill-slate-400">(0,1)</text>
            <text x={0} y={R + 18} textAnchor="middle" className="fill-slate-500 text-[10px] font-bold dark:fill-slate-400">(0,−1)</text>
          </svg>

          <div className="grid w-full max-w-md grid-cols-3 gap-2 text-center text-xs font-bold">
            <div className="rounded-lg bg-sky-50 py-1.5 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">cos {angle}° = {fmt(cosV)}</div>
            <div className="rounded-lg bg-rose-50 py-1.5 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">sin {angle}° = {fmt(sinV)}</div>
            <div className="rounded-lg bg-amber-50 py-1.5 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">tan {angle}° = {tanStr}</div>
          </div>

          <div className="w-full max-w-md space-y-2">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>{ui12.unitAngleLabel}: {angle}°</span>
              <span>{(rad / Math.PI).toFixed(2)}π rad</span>
            </label>
            <input
              type="range"
              min={0}
              max={360}
              step={15}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-sky-500"
            />
            <div className="flex flex-wrap justify-center gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAngle(p)}
                  className={`min-h-[36px] rounded-lg px-2.5 text-xs font-bold transition ${
                    angle === p
                      ? "bg-sky-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {p}°
                </button>
              ))}
            </div>
            <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">{ui12.unitDragHint}</p>
          </div>
        </div>

        <div className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
          {puzzle.choices.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handlePick(c)}
              disabled={locked || completed}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-3 py-3 text-base font-extrabold text-slate-900 shadow-sm transition hover:border-teal-500 hover:bg-teal-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-teal-400 dark:hover:bg-slate-700"
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </MathGameShell>
  );
}
