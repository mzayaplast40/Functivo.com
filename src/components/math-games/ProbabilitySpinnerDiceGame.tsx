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

interface ProbRound {
  kind: "spinner" | "dice";
  slices?: { color: string; label: string }[];
  question: string;
  answer: string;
  choices: string[];
  matchFn: (val: string | number) => boolean;
}

const R = "#f43f5e";
const B = "#38bdf8";
const G = "#10b981";
const Y = "#fbbf24";

const POOLS: Record<Difficulty, ProbRound[]> = {
  0: [
    { kind: "spinner", slices: [{ color: R, label: "R" }, { color: B, label: "B" }, { color: G, label: "G" }, { color: Y, label: "Y" }], question: "P(Red)", answer: "1/4", choices: ["1/4", "1/2", "1/3", "3/4"], matchFn: (v) => v === "R" },
    { kind: "spinner", slices: [{ color: R, label: "R" }, { color: R, label: "R" }, { color: B, label: "B" }, { color: G, label: "G" }], question: "P(Red)", answer: "1/2", choices: ["1/4", "1/2", "2/3", "1/3"], matchFn: (v) => v === "R" },
    { kind: "dice", question: "P(Even)", answer: "1/2", choices: ["1/6", "1/3", "1/2", "2/3"], matchFn: (v) => Number(v) % 2 === 0 },
    { kind: "dice", question: "P(6)", answer: "1/6", choices: ["1/6", "1/3", "1/2", "5/6"], matchFn: (v) => Number(v) === 6 },
    { kind: "spinner", slices: [{ color: B, label: "B" }, { color: B, label: "B" }, { color: B, label: "B" }, { color: Y, label: "Y" }], question: "P(Blue)", answer: "3/4", choices: ["1/4", "1/2", "2/3", "3/4"], matchFn: (v) => v === "B" },
  ],
  1: [
    { kind: "spinner", slices: [{ color: R, label: "R" }, { color: R, label: "R" }, { color: B, label: "B" }, { color: G, label: "G" }, { color: Y, label: "Y" }, { color: R, label: "R" }], question: "P(Red)", answer: "1/2", choices: ["1/3", "1/2", "2/3", "1/6"], matchFn: (v) => v === "R" },
    { kind: "spinner", slices: [{ color: G, label: "G" }, { color: B, label: "B" }, { color: R, label: "R" }, { color: G, label: "G" }, { color: Y, label: "Y" }, { color: B, label: "B" }], question: "P(Green)", answer: "1/3", choices: ["1/6", "1/3", "1/2", "2/3"], matchFn: (v) => v === "G" },
    { kind: "dice", question: "P(≥ 5)", answer: "1/3", choices: ["1/6", "1/3", "1/2", "2/3"], matchFn: (v) => Number(v) >= 5 },
    { kind: "dice", question: "P(≤ 4)", answer: "2/3", choices: ["1/3", "1/2", "2/3", "5/6"], matchFn: (v) => Number(v) <= 4 },
    { kind: "spinner", slices: [{ color: R, label: "R" }, { color: R, label: "R" }, { color: R, label: "R" }, { color: B, label: "B" }, { color: B, label: "B" }, { color: G, label: "G" }, { color: Y, label: "Y" }, { color: R, label: "R" }], question: "P(Blue)", answer: "1/4", choices: ["1/8", "1/4", "3/8", "1/2"], matchFn: (v) => v === "B" },
  ],
  2: [
    { kind: "spinner", slices: [{ color: R, label: "R" }, { color: R, label: "R" }, { color: R, label: "R" }, { color: B, label: "B" }, { color: B, label: "B" }, { color: G, label: "G" }, { color: Y, label: "Y" }, { color: G, label: "G" }], question: "P(Red or Green)", answer: "5/8", choices: ["3/8", "1/2", "5/8", "3/4"], matchFn: (v) => v === "R" || v === "G" },
    { kind: "dice", question: "P(Prime: 2,3,5)", answer: "1/2", choices: ["1/3", "1/2", "2/3", "1/6"], matchFn: (v) => [2, 3, 5].includes(Number(v)) },
    { kind: "spinner", slices: [{ color: B, label: "B" }, { color: R, label: "R" }, { color: G, label: "G" }, { color: B, label: "B" }, { color: B, label: "B" }, { color: Y, label: "Y" }, { color: R, label: "R" }, { color: G, label: "G" }], question: "P(Not Blue)", answer: "5/8", choices: ["3/8", "1/2", "5/8", "3/4"], matchFn: (v) => v !== "B" },
    { kind: "dice", question: "P(Multiple of 3)", answer: "1/3", choices: ["1/6", "1/3", "1/2", "2/3"], matchFn: (v) => Number(v) % 3 === 0 },
    { kind: "spinner", slices: [{ color: Y, label: "Y" }, { color: R, label: "R" }, { color: B, label: "B" }, { color: G, label: "G" }, { color: Y, label: "Y" }, { color: Y, label: "Y" }, { color: B, label: "B" }, { color: R, label: "R" }], question: "P(Yellow)", answer: "3/8", choices: ["1/4", "3/8", "1/2", "5/8"], matchFn: (v) => v === "Y" },
  ],
};

function slicePath(i: number, total: number, r: number): string {
  const a1 = (i / total) * Math.PI * 2 - Math.PI / 2;
  const a2 = ((i + 1) / total) * Math.PI * 2 - Math.PI / 2;
  const x1 = Math.cos(a1) * r;
  const y1 = Math.sin(a1) * r;
  const x2 = Math.cos(a2) * r;
  const y2 = Math.sin(a2) * r;
  const large = a2 - a1 > Math.PI ? 1 : 0;
  return `M0,0 L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large},1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
}

const DIE_PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

function pickRound(diff: Difficulty, prev?: ProbRound): ProbRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((r) => !(r.question === prev?.question && r.answer === prev?.answer));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function ProbabilitySpinnerDiceGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui12 = MATH_GAMES_STAGE12_UI[locale] || MATH_GAMES_STAGE12_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<ProbRound>(POOLS[0][0]);
  const [spinDeg, setSpinDeg] = useState(0);
  const [dieFace, setDieFace] = useState(5);
  const [trials, setTrials] = useState(0);
  const [hits, setHits] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("probability-spinner-dice", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setTrials(0);
    setHits(0);
    setSpinDeg(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const handleSimulate = () => {
    if (puzzle.kind === "spinner" && puzzle.slices) {
      const n = puzzle.slices.length;
      const idx = Math.floor(Math.random() * n);
      const targetSlice = puzzle.slices[idx];
      const sectorAngle = 360 / n;
      const centerAngle = (idx + 0.5) * sectorAngle;
      setSpinDeg((prev) => prev + 720 + (360 - ((prev % 360) + centerAngle) % 360));
      setTrials((t) => t + 1);
      if (puzzle.matchFn(targetSlice.label)) setHits((h) => h + 1);
    } else {
      const face = Math.floor(Math.random() * 6) + 1;
      setDieFace(face);
      setTrials((t) => t + 1);
      if (puzzle.matchFn(face)) setHits((h) => h + 1);
    }
    playGameTone("pop", soundOn);
  };

  const handlePick = (choice: string) => {
    if (locked || completed) return;
    if (choice === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui12.correctMsg} (${puzzle.question} = ${puzzle.answer})` });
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
          setTrials(0);
          setHits(0);
          setPuzzle(pickRound(difficulty, puzzle));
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
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui12.probPrompt}</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" dir="ltr">{puzzle.question} = ?</p>
        </div>

        <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900" dir="ltr">
          {puzzle.kind === "spinner" && puzzle.slices ? (
            <div className="relative h-52 w-52">
              <svg viewBox="-120 -132 240 252" className="h-full w-full">
                <g
                  style={{
                    transform: `rotate(${spinDeg}deg)`,
                    transformOrigin: "0px 0px",
                    transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <circle r={104} fill="#0f172a" stroke="#e2e8f0" strokeWidth={4} />
                  {puzzle.slices.map((sl, i) => {
                    const mid = ((i + 0.5) / puzzle.slices!.length) * Math.PI * 2 - Math.PI / 2;
                    return (
                      <g key={i}>
                        <path d={slicePath(i, puzzle.slices!.length, 100)} fill={sl.color} stroke="#0f172a" strokeWidth={2.5} />
                        <text
                          x={Math.cos(mid) * 64}
                          y={Math.sin(mid) * 64 + 5}
                          textAnchor="middle"
                          className="fill-slate-950 text-[15px] font-black"
                        >
                          {sl.label}
                        </text>
                      </g>
                    );
                  })}
                  <circle r={14} fill="#0f172a" stroke="#facc15" strokeWidth={3} />
                </g>
                <polygon points="0,-106 -11,-128 11,-128" fill="#facc15" stroke="#0f172a" strokeWidth={2} />
              </svg>
            </div>
          ) : (
            <svg viewBox="0 0 100 100" className="h-36 w-36 drop-shadow">
              <rect x={4} y={4} width={92} height={92} rx={18} className="fill-slate-100 stroke-slate-400 dark:fill-slate-200 dark:stroke-slate-500" strokeWidth={3} />
              {(DIE_PIPS[dieFace] || DIE_PIPS[1]).map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r={8.5} fill={dieFace === 1 ? "#e11d48" : "#0f172a"} />
              ))}
            </svg>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSimulate}
              className="min-h-[44px] rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow hover:bg-indigo-700"
            >
              {puzzle.kind === "spinner" ? ui12.probSpinBtn : ui12.probRollBtn}
            </button>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {ui12.probSimLabel}: {hits}/{trials}
              {trials > 0 ? ` (${Math.round((hits / trials) * 100)}%)` : ""}
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
          {puzzle.choices.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handlePick(c)}
              disabled={locked || completed}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-extrabold text-slate-900 shadow-sm transition hover:border-sky-500 hover:bg-sky-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-sky-400 dark:hover:bg-slate-700"
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </MathGameShell>
  );
}
