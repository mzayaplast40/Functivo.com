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

interface BarRound {
  mode: "build" | "read";
  labels: string[];
  values: number[];
  maxVal: number;
  question?: string;
  answer?: number;
  choices?: number[];
}

const BAR_COLORS = ["#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#a78bfa"];

const POOLS: Record<Difficulty, BarRound[]> = {
  0: [
    { mode: "build", labels: ["A", "B", "C", "D"], values: [3, 5, 2, 4], maxVal: 6 },
    { mode: "build", labels: ["A", "B", "C", "D"], values: [2, 6, 4, 3], maxVal: 6 },
    { mode: "read", labels: ["A", "B", "C", "D"], values: [4, 2, 5, 1], maxVal: 6, question: "A + C = ?", answer: 9, choices: [7, 8, 9, 10] },
    { mode: "read", labels: ["A", "B", "C", "D"], values: [6, 3, 2, 4], maxVal: 6, question: "max − min = ?", answer: 4, choices: [2, 3, 4, 5] },
    { mode: "build", labels: ["A", "B", "C", "D"], values: [1, 4, 6, 2], maxVal: 6 },
  ],
  1: [
    { mode: "build", labels: ["A", "B", "C", "D", "E"], values: [3, 7, 5, 2, 6], maxVal: 8 },
    { mode: "read", labels: ["A", "B", "C", "D", "E"], values: [2, 5, 8, 4, 6], maxVal: 8, question: "Total = ?", answer: 25, choices: [23, 24, 25, 27] },
    { mode: "build", labels: ["A", "B", "C", "D", "E"], values: [4, 2, 8, 6, 3], maxVal: 8 },
    { mode: "read", labels: ["A", "B", "C", "D", "E"], values: [7, 3, 6, 2, 5], maxVal: 8, question: "(A + C) − D = ?", answer: 11, choices: [9, 10, 11, 13] },
    { mode: "read", labels: ["A", "B", "C", "D", "E"], values: [4, 8, 3, 7, 2], maxVal: 8, question: "Range (max − min) = ?", answer: 6, choices: [4, 5, 6, 7] },
  ],
  2: [
    { mode: "build", labels: ["A", "B", "C", "D", "E"], values: [6, 9, 4, 10, 7], maxVal: 10 },
    { mode: "read", labels: ["A", "B", "C", "D", "E"], values: [5, 9, 3, 8, 10], maxVal: 10, question: "Total = ?", answer: 35, choices: [33, 35, 36, 38] },
    { mode: "read", labels: ["A", "B", "C", "D", "E"], values: [8, 4, 10, 6, 2], maxVal: 10, question: "Mean = ?", answer: 6, choices: [5, 6, 7, 8] },
    { mode: "build", labels: ["A", "B", "C", "D", "E"], values: [2, 8, 5, 10, 3], maxVal: 10 },
    { mode: "read", labels: ["A", "B", "C", "D", "E"], values: [9, 3, 7, 10, 6], maxVal: 10, question: "(B + D) − E = ?", answer: 7, choices: [5, 6, 7, 9] },
  ],
};

function pickRound(diff: Difficulty, prev?: BarRound): BarRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((r) => r.values.join(",") !== prev?.values.join(","));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function BarGraphsLinePlotsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui12 = MATH_GAMES_STAGE12_UI[locale] || MATH_GAMES_STAGE12_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<BarRound>(POOLS[0][0]);
  const [bars, setBars] = useState<number[]>(POOLS[0][0].labels.map(() => 0));
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("bar-graphs-line-plots-explorer", difficulty);

  const applyRound = useCallback((r: BarRound) => {
    setPuzzle(r);
    setBars(r.mode === "build" ? r.labels.map(() => 0) : [...r.values]);
  }, []);

  useEffect(() => {
    applyRound(pickRound(difficulty));
  }, [difficulty, applyRound]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    applyRound(pickRound(d));
  }, [applyRound]);

  const advanceWin = useCallback(() => {
    const gained = wrongAttempts === 0 ? 1 : 0;
    const nextScore = score + gained;
    setScore(nextScore);
    setLocked(true);
    playGameTone("success", soundOn);
    setFeedback({ type: "ok", text: ui12.correctMsg });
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
        applyRound(pickRound(difficulty, puzzle));
      }
    }, 950);
  }, [applyRound, difficulty, puzzle, record, round, score, soundOn, ui12.correctMsg, wrongAttempts]);

  const handleCheckBuild = () => {
    if (locked || completed) return;
    const match = bars.every((v, i) => v === puzzle.values[i]);
    if (match) {
      advanceWin();
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui12.tryAgainMsg });
    }
  };

  const handleReadChoice = (choice: number) => {
    if (locked || completed) return;
    if (choice === puzzle.answer) {
      advanceWin();
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui12.tryAgainMsg });
    }
  };

  const adjustBar = (idx: number, delta: number) => {
    if (locked || completed || puzzle.mode !== "build") return;
    setBars((prev) =>
      prev.map((v, i) => (i === idx ? Math.max(0, Math.min(puzzle.maxVal, v + delta)) : v))
    );
  };

  const svgW = 520;
  const svgH = 230;
  const padL = 48;
  const padB = 34;
  const plotW = svgW - padL - 20;
  const plotH = svgH - padB - 20;
  const stepX = plotW / puzzle.labels.length;
  const barW = Math.min(54, stepX * 0.56);

  const linePoints = bars
    .map((v, i) => {
      const cx = padL + stepX * i + stepX / 2;
      const cy = 20 + plotH - (v / puzzle.maxVal) * plotH;
      return `${cx},${cy}`;
    })
    .join(" ");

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
        <p className="text-center text-base font-semibold text-slate-800 dark:text-slate-100">
          {puzzle.mode === "build" ? ui12.barBuildPrompt : `${ui12.barReadPrompt} ${puzzle.question}`}
        </p>

        {puzzle.mode === "build" && (
          <div className="mx-auto flex max-w-md flex-wrap justify-center gap-2" dir="ltr">
            {puzzle.labels.map((lbl, i) => (
              <div
                key={lbl}
                className="flex min-w-[66px] flex-col items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800"
              >
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{lbl}</span>
                <span className="text-lg font-extrabold text-sky-600 dark:text-sky-300">{puzzle.values[i]}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900" dir="ltr">
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full">
            {Array.from({ length: puzzle.maxVal + 1 }, (_, tick) => {
              if (puzzle.maxVal > 6 && tick % 2 !== 0) return null;
              const y = 20 + plotH - (tick / puzzle.maxVal) * plotH;
              return (
                <g key={tick}>
                  <line x1={padL} y1={y} x2={svgW - 14} y2={y} className="stroke-slate-200 dark:stroke-slate-700" strokeDasharray="4 4" />
                  <text x={padL - 10} y={y + 4} textAnchor="end" className="fill-slate-500 text-[12px] font-bold dark:fill-slate-400">
                    {tick}
                  </text>
                </g>
              );
            })}
            <line x1={padL} y1={16} x2={padL} y2={20 + plotH} className="stroke-slate-400 dark:stroke-slate-500" strokeWidth={2} />
            <line x1={padL} y1={20 + plotH} x2={svgW - 12} y2={20 + plotH} className="stroke-slate-400 dark:stroke-slate-500" strokeWidth={2} />

            {bars.map((v, i) => {
              const x = padL + stepX * i + (stepX - barW) / 2;
              const h = (v / puzzle.maxVal) * plotH;
              const y = 20 + plotH - h;
              const cx = padL + stepX * i + stepX / 2;
              return (
                <g key={puzzle.labels[i]}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={Math.max(0, h)}
                    rx={8}
                    fill={BAR_COLORS[i % BAR_COLORS.length]}
                    className="transition-all duration-200"
                  />
                  <text x={cx} y={svgH - 12} textAnchor="middle" className="fill-slate-700 text-[13px] font-bold dark:fill-slate-200">
                    {puzzle.labels[i]}
                  </text>
                  <text x={cx} y={Math.max(15, y - 6)} textAnchor="middle" className="fill-slate-800 text-[12px] font-extrabold dark:fill-slate-100">
                    {v}
                  </text>
                </g>
              );
            })}

            <polyline points={linePoints} fill="none" stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            {bars.map((v, i) => {
              const cx = padL + stepX * i + stepX / 2;
              const cy = 20 + plotH - (v / puzzle.maxVal) * plotH;
              return <circle key={`dot-${i}`} cx={cx} cy={cy} r={5} fill="#0f172a" stroke="#fbbf24" strokeWidth={2.5} />;
            })}
          </svg>
        </div>

        {puzzle.mode === "build" ? (
          <div className="space-y-3">
            <div className="mx-auto flex max-w-xl flex-wrap justify-center gap-3" dir="ltr">
              {puzzle.labels.map((lbl, i) => (
                <div key={`ctrl-${lbl}`} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{lbl}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustBar(i, -1)}
                      disabled={locked || completed}
                      className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-200 text-lg font-bold text-slate-900 hover:bg-slate-300 disabled:opacity-50 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-base font-extrabold text-slate-900 dark:text-white">{bars[i]}</span>
                    <button
                      type="button"
                      onClick={() => adjustBar(i, 1)}
                      disabled={locked || completed}
                      className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-500 text-lg font-bold text-white hover:bg-sky-600 disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleCheckBuild}
                disabled={locked || completed}
                className="min-h-[44px] rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
              >
                {ui12.checkBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
            {(puzzle.choices || []).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleReadChoice(c)}
                disabled={locked || completed}
                className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-extrabold text-slate-900 shadow-sm transition hover:border-sky-500 hover:bg-sky-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-sky-400 dark:hover:bg-slate-700"
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>
    </MathGameShell>
  );
}
