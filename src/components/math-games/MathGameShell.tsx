"use client";

import React, { useEffect, useState } from "react";
import type { MathGameUiStrings } from "@/i18n/math-games-stage1-copy";

export type Difficulty = 0 | 1 | 2;

export const TOTAL_ROUNDS = 5;

export function playGameTone(kind: "pop" | "success" | "wrong" | "win", enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const note = (freq: number, start: number, dur: number, type: OscillatorType = "sine", gainPeak = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.linearRampToValueAtTime(gainPeak, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    };

    if (kind === "pop") {
      note(520, 0, 0.09, "triangle", 0.07);
    } else if (kind === "success") {
      note(523.25, 0, 0.14, "sine", 0.08);
      note(659.25, 0.09, 0.18, "sine", 0.08);
      note(783.99, 0.18, 0.24, "sine", 0.08);
    } else if (kind === "wrong") {
      note(240, 0, 0.14, "sawtooth", 0.04);
      note(195, 0.1, 0.2, "sawtooth", 0.04);
    } else {
      note(523.25, 0, 0.14, "triangle", 0.09);
      note(659.25, 0.1, 0.14, "triangle", 0.09);
      note(783.99, 0.2, 0.16, "triangle", 0.09);
      note(1046.5, 0.32, 0.34, "triangle", 0.1);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // AudioContext blocked or unsupported
  }
}

export function useBestStars(slug: string, difficulty: Difficulty) {
  const key = `fx-mg-${slug}-d${difficulty}`;
  const [best, setBest] = useState(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(key) || "0");
      setBest(Number.isFinite(saved) && saved >= 0 ? Math.min(3, saved) : 0);
    } catch {
      setBest(0);
    }
  }, [key]);

  const record = (stars: number) => {
    const clamped = Math.max(0, Math.min(3, Math.round(stars)));
    setBest((prev) => {
      const next = Math.max(prev, clamped);
      try {
        localStorage.setItem(key, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return { best, record };
}

export function StarIcon({ filled, size = 20 }: { filled: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={
        filled
          ? "text-amber-400 transition-transform duration-200 scale-105"
          : "text-slate-300 dark:text-slate-700"
      }
    >
      <path
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        d="M12 2.8l2.8 5.7 6.3.9-4.5 4.4 1.1 6.3L12 17.1l-5.7 3 1.1-6.3L2.9 9.4l6.3-.9L12 2.8z"
      />
    </svg>
  );
}

interface MathGameShellProps {
  ui: MathGameUiStrings;
  difficulty: Difficulty;
  onDifficultyChange: (d: Difficulty) => void;
  round: number; // 0-indexed (0..TOTAL_ROUNDS)
  score: number;
  bestStars: number;
  soundOn: boolean;
  onToggleSound: () => void;
  onReset: () => void;
  completed: boolean;
  earnedStars: number;
  feedback?: { type: "ok" | "err"; text: string } | null;
  timerOnLabel?: string;
  timerOffLabel?: string;
  children: React.ReactNode;
}

export function MathGameShell({
  ui,
  difficulty,
  onDifficultyChange,
  round,
  score,
  bestStars,
  soundOn,
  onToggleSound,
  onReset,
  completed,
  earnedStars,
  feedback,
  timerOnLabel = "Timer On",
  timerOffLabel = "Timer",
  children,
}: MathGameShellProps) {
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!timerEnabled || completed) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, completed]);

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const handleToggleTimer = () => {
    setTimerEnabled((prev) => {
      if (prev) setElapsedSec(0);
      return !prev;
    });
  };

  const handleReset = () => {
    setElapsedSec(0);
    onReset();
  };

  const handleDifficultyChange = (d: Difficulty) => {
    setElapsedSec(0);
    onDifficultyChange(d);
  };

  const levels: { id: Difficulty; label: string }[] = [
    { id: 0, label: ui.easy },
    { id: 1, label: ui.medium },
    { id: 2, label: ui.hard },
  ];

  const progressPct = completed
    ? 100
    : Math.min(100, Math.round((round / TOTAL_ROUNDS) * 100));

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
        <div
          role="group"
          aria-label="Difficulty"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-200/80 p-1 dark:bg-slate-800/80"
        >
          {levels.map((lvl) => {
            const active = difficulty === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => handleDifficultyChange(lvl.id)}
                className={`min-h-[36px] whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-white text-slate-950 shadow-sm dark:bg-amber-400 dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums dark:text-slate-300">
          <span>
            {ui.round}: <strong className="text-slate-900 dark:text-white">{Math.min(round + 1, TOTAL_ROUNDS)}/{TOTAL_ROUNDS}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {ui.stars}: <strong className="text-slate-900 dark:text-white">{score}/{TOTAL_ROUNDS}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-0.5" title={ui.best}>
            {[1, 2, 3].map((n) => (
              <StarIcon key={n} filled={bestStars >= n} size={15} />
            ))}
          </span>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundOn ? ui.soundOn : ui.soundOff}
            title={soundOn ? ui.soundOn : ui.soundOff}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {soundOn ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleTimer}
            aria-pressed={timerEnabled}
            title={timerEnabled ? timerOnLabel : timerOffLabel}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
              timerEnabled
                ? "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/70 dark:bg-amber-950/40 dark:text-amber-200"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 1.5" />
              <path d="M9 2h6" />
            </svg>
            {timerEnabled ? (
              <span dir="ltr">{formatTime(elapsedSec)}</span>
            ) : (
              <span>{timerOffLabel}</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[36px] whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {ui.reset}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800/80" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full origin-left bg-emerald-500 transition-transform duration-300 dark:bg-amber-400"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>

      {/* Main Play Stage */}
      <div className="p-5 sm:p-6">
        {completed ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((n) => (
                <StarIcon key={n} filled={earnedStars >= n} size={46} />
              ))}
            </div>
            <h3 className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">
              {ui.completedTitle}
            </h3>
            <p className="mt-2 text-sm text-slate-600 tabular-nums dark:text-slate-300">
              {ui.greatJob} <strong className="text-slate-950 dark:text-amber-300">{earnedStars} / 3</strong> ({score}/{TOTAL_ROUNDS})
              {timerEnabled && (
                <span className="ms-2 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200" dir="ltr">
                  {formatTime(elapsedSec)}
                </span>
              )}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] whitespace-nowrap rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {ui.playAgain}
              </button>
              {difficulty < 2 && (
                <button
                  type="button"
                  onClick={() => handleDifficultyChange((difficulty + 1) as Difficulty)}
                  className="min-h-[44px] whitespace-nowrap rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
                >
                  {ui.nextLevel}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {children}
            {feedback && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 text-center text-sm font-semibold ${
                  feedback.type === "ok"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                    : "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700/60 dark:bg-rose-950/50 dark:text-rose-300"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true">{feedback.type === "ok" ? "✓" : "↺"}</span>
                  <span>{feedback.text}</span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
