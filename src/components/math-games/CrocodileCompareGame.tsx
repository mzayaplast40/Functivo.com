"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import type { LocaleCode } from "@/i18n/translations";
import {
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
  type Difficulty,
} from "./MathGameShell";

type Sign = "<" | "=" | ">";

interface CmpRound {
  left: number;
  right: number;
  answer: Sign;
}

function makeCmpRound(diff: Difficulty): CmpRound {
  const max = diff === 0 ? 10 : diff === 1 ? 20 : 100;
  let left = Math.floor(Math.random() * max) + 1;
  let right = Math.floor(Math.random() * max) + 1;
  // Make equal ~20% of the time so '=' is practiced genuinely
  if (Math.random() < 0.22) right = left;
  const answer: Sign = left > right ? ">" : left < right ? "<" : "=";
  return { left, right, answer };
}

function NumberBlocks({ n, isHard }: { n: number; isHard: boolean }) {
  if (!isHard) {
    return (
      <div className="mt-2 flex max-w-[132px] flex-wrap justify-center gap-1">
        {Array.from({ length: Math.min(n, 20) }, (_, i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full bg-amber-500 dark:bg-amber-400"
          />
        ))}
      </div>
    );
  }
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return (
    <div className="mt-2 flex flex-wrap items-end justify-center gap-1">
      {Array.from({ length: tens }, (_, i) => (
        <span
          key={`t-${i}`}
          className="h-6 w-2 rounded-sm bg-sky-600 dark:bg-sky-400"
          title="10"
        />
      ))}
      {Array.from({ length: ones }, (_, i) => (
        <span
          key={`o-${i}`}
          className="h-2.5 w-2.5 rounded-sm bg-amber-500 dark:bg-amber-400"
          title="1"
        />
      ))}
    </div>
  );
}

function CrocMouthSvg({ symbol }: { symbol: Sign | null }) {
  if (!symbol) {
    return (
      <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-dashed border-emerald-500/70 bg-emerald-50/70 text-4xl font-extrabold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
        ?
      </div>
    );
  }
  if (symbol === "=") {
    return (
      <svg width="96" height="96" viewBox="0 0 96 96" aria-label="equals">
        <rect x="10" y="18" width="76" height="60" rx="18" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
        <rect x="24" y="34" width="48" height="10" rx="5" fill="#fff" />
        <rect x="24" y="54" width="48" height="10" rx="5" fill="#fff" />
      </svg>
    );
  }
  const flip = symbol === "<" ? "scale(-1, 1) translate(-96, 0)" : "";
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-label={symbol}>
      <g transform={flip}>
        <path d="M16 14 L82 48 L16 82 L30 48 Z" fill="#16a34a" stroke="#14532d" strokeWidth="4" strokeLinejoin="round" />
        <path d="M24 28 L64 48 L24 68 L36 48 Z" fill="#dc2626" />
        <polygon points="30,30 38,40 44,36" fill="#fff" />
        <polygon points="30,66 38,56 44,60" fill="#fff" />
        <circle cx="52" cy="24" r="9" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
        <circle cx="52" cy="24" r="5" fill="#fff" />
        <circle cx="50" cy="24" r="2.5" fill="#0f172a" />
      </g>
    </svg>
  );
}

export function CrocodileCompareGame({ locale }: { locale: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [soundOn, setSoundOn] = useState(true);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [problem, setProblem] = useState<CmpRound>(() => ({ left: 8, right: 3, answer: ">" }));
  const [picked, setPicked] = useState<Sign | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const { best, record } = useBestStars("number-crocodile-compare", difficulty);

  const startNew = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setRound(0);
    setScore(0);
    setCompleted(false);
    setPicked(null);
    setFeedback(null);
    setProblem(makeCmpRound(diff));
  }, []);

  useEffect(() => {
    setProblem(makeCmpRound(0));
  }, []);

  const submitSign = (sign: Sign) => {
    if (feedback?.type === "ok") return;
    setPicked(sign);
    if (sign === problem.answer) {
      playGameTone("success", soundOn);
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback({ type: "ok", text: `${ui.correct} (${problem.left} ${sign} ${problem.right})` });
      setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          record(stars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setPicked(null);
          setFeedback(null);
          setProblem(makeCmpRound(difficulty));
        }
      }, 950);
    } else {
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : 1;

  return (
    <MathGameShell
      ui={ui}
      difficulty={difficulty}
      onDifficultyChange={startNew}
      round={round}
      score={score}
      bestStars={best}
      soundOn={soundOn}
      onToggleSound={() => setSoundOn((v) => !v)}
      onReset={() => startNew(difficulty)}
      completed={completed}
      earnedStars={earnedStars}
      feedback={feedback}
    >
      <p className="text-center text-sm font-medium text-slate-700 dark:text-slate-300">
        {ui.comparePrompt}
      </p>

      {/* Lagoon Comparison Stage */}
      <div
        className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50 to-cyan-100/70 p-6 sm:gap-8 dark:border-teal-900 dark:from-[#082626] dark:to-[#071f2a]"
        dir="ltr"
      >
        {/* Left crate */}
        <div className="flex min-h-[144px] w-36 flex-col items-center justify-center rounded-2xl border-4 border-amber-400 bg-white p-3 shadow-sm dark:border-amber-500/70 dark:bg-[#0d1924]">
          <span className="text-5xl font-black tabular-nums text-slate-900 dark:text-white">
            {problem.left}
          </span>
          <NumberBlocks n={problem.left} isHard={difficulty === 2} />
        </div>

        {/* Center Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const raw = e.dataTransfer.getData("text/plain");
            if (raw === "<" || raw === "=" || raw === ">") submitSign(raw);
          }}
          className={`flex items-center justify-center rounded-2xl p-1 transition-transform duration-150 ${
            dragOver ? "scale-110 bg-amber-200/60" : ""
          }`}
        >
          <CrocMouthSvg symbol={picked} />
        </div>

        {/* Right crate */}
        <div className="flex min-h-[144px] w-36 flex-col items-center justify-center rounded-2xl border-4 border-sky-400 bg-white p-3 shadow-sm dark:border-sky-500/70 dark:bg-[#0d1924]">
          <span className="text-5xl font-black tabular-nums text-slate-900 dark:text-white">
            {problem.right}
          </span>
          <NumberBlocks n={problem.right} isHard={difficulty === 2} />
        </div>
      </div>

      {/* Draggable & Tappable Symbol Cards */}
      <div className="mx-auto grid max-w-md grid-cols-3 gap-4" dir="ltr">
        {(["<", "=", ">"] as const).map((sign) => (
          <button
            key={sign}
            type="button"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", sign)}
            onClick={() => submitSign(sign)}
            className={`min-h-[68px] cursor-grab rounded-2xl border-2 text-4xl font-black transition-transform duration-150 active:scale-95 ${
              picked === sign && feedback?.type === "ok"
                ? "border-emerald-600 bg-emerald-500 text-white"
                : "border-slate-300 bg-white text-emerald-700 hover:border-emerald-500 hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-emerald-400 dark:hover:border-emerald-400"
            }`}
          >
            {sign}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
