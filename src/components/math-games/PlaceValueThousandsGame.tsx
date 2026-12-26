"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE3_UI } from "@/i18n/math-games-stage3-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

const DEFAULT_TARGETS: Record<Difficulty, number> = { 0: 234, 1: 547, 2: 1425 };

function randomTarget(diff: Difficulty, prev?: number): number {
  const min = diff === 0 ? 105 : diff === 1 ? 201 : 1105;
  const max = diff === 0 ? 499 : diff === 1 ? 999 : 4999;
  for (let i = 0; i < 16; i++) {
    const val = min + Math.floor(Math.random() * (max - min + 1));
    if (val !== prev) return val;
  }
  return min;
}

export function PlaceValueThousandsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui3 = MATH_GAMES_STAGE3_UI[locale] || MATH_GAMES_STAGE3_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<number>(DEFAULT_TARGETS[0]);
  const [thousands, setThousands] = useState(0);
  const [hundreds, setHundreds] = useState(0);
  const [tens, setTens] = useState(0);
  const [ones, setOnes] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("place-value-hundreds-thousands", difficulty);

  useEffect(() => {
    setTarget(randomTarget(difficulty));
  }, [difficulty]);

  const showThousands = difficulty === 2;
  const currentVal = thousands * 1000 + hundreds * 100 + tens * 10 + ones;
  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setThousands(0);
    setHundreds(0);
    setTens(0);
    setOnes(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setTarget(randomTarget(d));
  }, []);

  const bump = (unit: "th" | "h" | "t" | "o", delta: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setFeedback(null);
    const maxTh = 4;
    if (unit === "th") setThousands((v) => Math.max(0, Math.min(maxTh, v + delta)));
    if (unit === "h") setHundreds((v) => Math.max(0, Math.min(9, v + delta)));
    if (unit === "t") setTens((v) => Math.max(0, Math.min(9, v + delta)));
    if (unit === "o") setOnes((v) => Math.max(0, Math.min(9, v + delta)));
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (currentVal === target) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: ui.correct });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setTarget((prev) => randomTarget(difficulty, prev));
          setThousands(0);
          setHundreds(0);
          setTens(0);
          setOnes(0);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: `${ui.tryAgain} (${currentVal.toLocaleString("en-US")})` });
    }
  };

  const cols: {
    key: "th" | "h" | "t" | "o";
    label: string;
    count: number;
    max: number;
    mult: number;
    borderCls: string;
    titleCls: string;
    btnCls: string;
  }[] = [
    ...(showThousands
      ? [
          {
            key: "th" as const,
            label: ui3.thousandsLabel,
            count: thousands,
            max: 4,
            mult: 1000,
            borderCls: "border-violet-200 bg-violet-50/60 dark:border-violet-900/60 dark:bg-violet-950/25",
            titleCls: "text-violet-700 dark:text-violet-300",
            btnCls: "bg-violet-600 text-white hover:bg-violet-500",
          },
        ]
      : []),
    {
      key: "h",
      label: ui3.hundredsLabel,
      count: hundreds,
      max: 9,
      mult: 100,
      borderCls: "border-teal-200 bg-teal-50/60 dark:border-teal-900/60 dark:bg-teal-950/25",
      titleCls: "text-teal-700 dark:text-teal-300",
      btnCls: "bg-teal-600 text-white hover:bg-teal-500",
    },
    {
      key: "t",
      label: ui3.tensLabel,
      count: tens,
      max: 9,
      mult: 10,
      borderCls: "border-sky-200 bg-sky-50/60 dark:border-sky-900/60 dark:bg-sky-950/25",
      titleCls: "text-sky-700 dark:text-sky-300",
      btnCls: "bg-sky-600 text-white hover:bg-sky-500",
    },
    {
      key: "o",
      label: ui3.onesLabel,
      count: ones,
      max: 9,
      mult: 1,
      borderCls: "border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/25",
      titleCls: "text-amber-700 dark:text-amber-300",
      btnCls: "bg-amber-500 text-slate-950 hover:bg-amber-400",
    },
  ];

  const renderBlock = (key: "th" | "h" | "t" | "o", idx: number) => {
    if (key === "th") {
      return (
        <svg key={idx} width="32" height="36" viewBox="0 0 32 36" aria-hidden="true">
          <polygon points="16,2 30,9 16,16 2,9" fill="#a78bfa" stroke="#ede9fe" strokeWidth="1" />
          <polygon points="2,9 16,16 16,34 2,27" fill="#7c3aed" stroke="#c4b5fd" strokeWidth="0.9" />
          <polygon points="30,9 16,16 16,34 30,27" fill="#5b21b6" stroke="#c4b5fd" strokeWidth="0.9" />
        </svg>
      );
    }
    if (key === "h") {
      return (
        <svg key={idx} width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <rect x="1" y="1" width="24" height="24" rx="3" fill="#0d9488" stroke="#99f6e4" strokeWidth="1.2" />
          <line x1="9" y1="2" x2="9" y2="24" stroke="#ccfbf1" strokeWidth="0.8" opacity="0.6" />
          <line x1="17" y1="2" x2="17" y2="24" stroke="#ccfbf1" strokeWidth="0.8" opacity="0.6" />
          <line x1="2" y1="9" x2="24" y2="9" stroke="#ccfbf1" strokeWidth="0.8" opacity="0.6" />
          <line x1="2" y1="17" x2="24" y2="17" stroke="#ccfbf1" strokeWidth="0.8" opacity="0.6" />
        </svg>
      );
    }
    if (key === "t") {
      return (
        <svg key={idx} width="10" height="34" viewBox="0 0 10 34" aria-hidden="true">
          <rect x="1" y="1" width="8" height="32" rx="2" fill="#0284c7" stroke="#bae6fd" strokeWidth="0.9" />
          <line x1="2" y1="11" x2="8" y2="11" stroke="#e0f2fe" strokeWidth="0.7" opacity="0.7" />
          <line x1="2" y1="22" x2="8" y2="22" stroke="#e0f2fe" strokeWidth="0.7" opacity="0.7" />
        </svg>
      );
    }
    return (
      <svg key={idx} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1" y="1" width="14" height="14" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
      </svg>
    );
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
      {/* Target Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-teal-200 bg-teal-50/80 px-5 py-3.5 dark:border-teal-900/60 dark:bg-teal-950/35">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {ui3.expandedBuildPrompt}
          </span>
          <span
            dir="ltr"
            className="inline-flex h-12 min-w-[82px] items-center justify-center rounded-xl bg-teal-700 px-3.5 text-2xl font-extrabold tabular-nums text-white shadow-sm dark:bg-amber-400 dark:text-slate-950"
          >
            {target.toLocaleString("en-US")}
          </span>
        </div>
        <div dir="ltr" className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-200">
          {showThousands ? `${thousands * 1000} + ` : ""}
          {hundreds * 100} + {tens * 10} + {ones} ={" "}
          <span className={currentVal === target ? "text-emerald-700 dark:text-emerald-400" : "text-slate-950 dark:text-amber-300"}>
            {currentVal.toLocaleString("en-US")}
          </span>
        </div>
      </div>

      {/* Place Value Columns */}
      <div className={`grid gap-3 ${showThousands ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-3"}`}>
        {cols.map((col) => (
          <div key={col.key} className={`flex flex-col rounded-xl border p-3.5 ${col.borderCls}`}>
            <div className="mb-2 flex items-center justify-between text-xs font-bold">
              <span className={col.titleCls}>{col.label}</span>
              <span dir="ltr" className="tabular-nums text-slate-600 dark:text-slate-300">
                {col.count} × {col.mult}
              </span>
            </div>
            <div className="mb-3 flex min-h-[104px] flex-wrap content-center items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300/80 bg-white/75 p-2.5 dark:border-slate-700 dark:bg-[#08111a]/65">
              {col.count === 0 ? (
                <span className="text-xs text-slate-400 dark:text-slate-500">0</span>
              ) : (
                Array.from({ length: col.count }).map((_, i) => renderBlock(col.key, i))
              )}
            </div>
            <div dir="ltr" className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => bump(col.key, -1)}
                disabled={locked || col.count <= 0}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-800 hover:bg-slate-100 active:scale-95 disabled:opacity-40 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100"
              >
                −{col.mult}
              </button>
              <button
                type="button"
                onClick={() => bump(col.key, 1)}
                disabled={locked || col.count >= col.max}
                className={`min-h-[44px] rounded-lg text-sm font-bold active:scale-95 disabled:opacity-40 ${col.btnCls}`}
              >
                +{col.mult}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleCheck}
          disabled={locked}
          className="min-h-[50px] min-w-[200px] rounded-xl bg-emerald-600 px-8 text-base font-bold text-white transition-transform hover:bg-emerald-500 active:scale-95 disabled:opacity-50"
        >
          {ui.check}
        </button>
      </div>
    </MathGameShell>
  );
}
