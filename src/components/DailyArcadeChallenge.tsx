"use client";

import React, { useEffect, useMemo, useState } from "react";
import { normalizePuzzleDigits } from "@/lib/games-and-puzzles";
import type { LocaleCode } from "@/i18n/translations";
import { DAILY_UI, type DailyUiCopy } from "@/i18n/ui-extra";

interface DailyProfile {
  name: string;
  points: number;
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  completedDates: string[];
}

const PLAYERS_KEY = "fx-daily-players";
const ACTIVE_PLAYER_KEY = "fx-daily-active-player";

interface DailyMathProblem {
  prompt: string;
  answer: number;
  explanation: string;
}

function getDailyDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function seededInt(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getDailyMathChallenge(dateKey: string, ui: DailyUiCopy): DailyMathProblem {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 33 + dateKey.charCodeAt(i)) >>> 0;
  }
  const opIdx = hash % 4;
  const r1 = Math.floor(seededInt(hash + 1) * 45) + 12;
  const r2 = Math.floor(seededInt(hash + 2) * 18) + 4;

  if (opIdx === 0) {
    const ans = r1 * r2;
    return {
      prompt: `${r1} × ${r2} = ?`,
      answer: ans,
      explanation: `${r1} × ${r2} = ${ans}`,
    };
  }
  if (opIdx === 1) {
    const pct = [10, 15, 20, 25, 30, 40][hash % 6];
    const base = (Math.floor(seededInt(hash + 3) * 14) + 2) * 100;
    const ans = (pct * base) / 100;
    return {
      prompt: ui.pctPrompt(pct, base),
      answer: ans,
      explanation: `(${pct} / 100) × ${base} = ${ans}`,
    };
  }
  if (opIdx === 2) {
    const divisor = (hash % 7) + 3;
    const quotient = Math.floor(seededInt(hash + 5) * 35) + 11;
    const dividend = divisor * quotient;
    return {
      prompt: `${dividend} ÷ ${divisor} = ?`,
      answer: quotient,
      explanation: `${dividend} ÷ ${divisor} = ${quotient}`,
    };
  }
  const a = r1 + 120;
  const b = r2 * 3;
  const ans = a + b;
  return {
    prompt: `${a} + ${b} = ?`,
    answer: ans,
    explanation: `${a} + ${b} = ${ans}`,
  };
}

export function DailyArcadeChallenge({ locale }: { locale: LocaleCode }) {
  const ui = DAILY_UI[locale];
  const dateKey = useMemo(() => getDailyDateKey(), []);
  const challenge = useMemo(() => getDailyMathChallenge(dateKey, ui), [dateKey, ui]);
  const dailyRiddle = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < dateKey.length; i++) sum += dateKey.charCodeAt(i);
    return ui.riddles[sum % ui.riddles.length];
  }, [dateKey, ui]);

  const [profiles, setProfiles] = useState<DailyProfile[]>([]);
  const [activeName, setActiveName] = useState(ui.defaultPlayer);
  const [newProfileName, setNewProfileName] = useState("");
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [roundState, setRoundState] = useState<"playing" | "won" | "lost">("playing");
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false);

  useEffect(() => {
    try {
      const savedProfiles = JSON.parse(localStorage.getItem(PLAYERS_KEY) || "[]");
      const savedActive = localStorage.getItem(ACTIVE_PLAYER_KEY);
      if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
        setProfiles(savedProfiles);
        const found = savedActive && savedProfiles.some((p: DailyProfile) => p.name === savedActive);
        setActiveName(found ? savedActive! : savedProfiles[0].name);
      } else {
        const defaultName = ui.defaultPlayer;
        const initial: DailyProfile[] = [
          { name: defaultName, points: 0, streak: 0, bestStreak: 0, lastCompletedDate: null, completedDates: [] },
        ];
        setProfiles(initial);
        setActiveName(defaultName);
      }
    } catch {
      // ignore storage failure
    }
  }, [ui.defaultPlayer]);

  const activeProfile = useMemo(
    () =>
      profiles.find((p) => p.name === activeName) || {
        name: activeName,
        points: 0,
        streak: 0,
        bestStreak: 0,
        lastCompletedDate: null,
        completedDates: [],
      },
    [profiles, activeName]
  );

  const alreadySolvedToday = activeProfile.completedDates.includes(dateKey);

  useEffect(() => {
    setRoundState(alreadySolvedToday ? "won" : "playing");
    setAttempts(0);
    setGuess("");
  }, [activeName, alreadySolvedToday]);

  const persistProfiles = (next: DailyProfile[], nextActive?: string) => {
    setProfiles(next);
    try {
      localStorage.setItem(PLAYERS_KEY, JSON.stringify(next));
      if (nextActive) localStorage.setItem(ACTIVE_PLAYER_KEY, nextActive);
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roundState !== "playing" || alreadySolvedToday) return;
    const cleaned = Number(normalizePuzzleDigits(guess).replace(/,/g, "").trim());
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (Number.isFinite(cleaned) && Math.abs(cleaned - challenge.answer) < 1e-6) {
      setRoundState("won");
      const prevDay = getPreviousDateKey(dateKey);
      const nextStreak = activeProfile.lastCompletedDate === prevDay ? activeProfile.streak + 1 : 1;
      const updated = profiles.map((p) =>
        p.name === activeProfile.name
          ? {
              ...p,
              points: p.points + 10,
              streak: nextStreak,
              bestStreak: Math.max(p.bestStreak, nextStreak),
              lastCompletedDate: dateKey,
              completedDates: [...p.completedDates, dateKey],
            }
          : p
      );
      persistProfiles(updated, activeProfile.name);
    } else if (nextAttempts >= 3) {
      setRoundState("lost");
    }
  };

  const handleAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newProfileName.trim();
    if (!clean) return;
    if (profiles.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
      setActiveName(clean);
      setNewProfileName("");
      return;
    }
    const created: DailyProfile = {
      name: clean,
      points: 0,
      streak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      completedDates: [],
    };
    const next = [...profiles, created];
    setActiveName(clean);
    setNewProfileName("");
    persistProfiles(next, clean);
  };

  const sortedLeaders = useMemo(
    () =>
      [...profiles].sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        return b.bestStreak - a.bestStreak;
      }),
    [profiles]
  );

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Daily Math Challenge + Streak */}
      <div className="rounded-xl border border-amber-500/45 bg-white p-5 dark:border-amber-400/35 dark:bg-[#0d1924] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div>
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {ui.title}
            </div>
            <h3 className="mt-0.5 text-lg font-bold text-slate-950 dark:text-white tabular-nums">
              {dateKey}
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
            <span className="text-slate-700 dark:text-slate-200">
              {ui.points}{" "}
              <strong className="font-mono text-amber-700 dark:text-amber-400">{activeProfile.points}</strong>
            </span>
            <span className="text-slate-700 dark:text-slate-200">
              {ui.streak}{" "}
              <strong className="font-mono text-emerald-700 dark:text-emerald-400">{activeProfile.streak}{ui.daySuffix}</strong>
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <div dir="ltr" className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-lg font-bold text-slate-950 dark:border-slate-800 dark:bg-[#08111a] dark:text-amber-300">
            {challenge.prompt}
          </div>

          {roundState === "playing" && (
            <form onSubmit={handleSubmit} className="flex flex-wrap gap-2.5">
              <input
                type="text"
                dir="ltr"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder={ui.enterResult}
                className="min-w-[160px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 tabular-nums"
              >
                {ui.submitLabel(3 - attempts)}
              </button>
            </form>
          )}

          {roundState === "won" && (
            <div className="rounded-lg bg-emerald-500/10 p-3 text-xs font-medium text-emerald-800 dark:text-emerald-200">
              {ui.solvedPrefix(challenge.explanation)}
            </div>
          )}

          {roundState === "lost" && (
            <div className="rounded-lg bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300">
              {ui.lostPrefix(challenge.explanation)}
            </div>
          )}

          {/* Local Player Profile & Leaderboard */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400">{ui.player}</span>
              <select
                value={activeName}
                onChange={(e) => {
                  setActiveName(e.target.value);
                  try {
                    localStorage.setItem(ACTIVE_PLAYER_KEY, e.target.value);
                  } catch {
                    // ignore
                  }
                }}
                className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                {profiles.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name} ({p.points})
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddProfile} className="flex items-center gap-1.5">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder={ui.addPlayer}
                className="w-28 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              />
              <button
                type="submit"
                className="rounded-lg border border-slate-300 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                +
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Question of the Day & Device Leaderboard */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924] lg:col-span-5">
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {ui.questionOfDay}
          </div>
          <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
            {dailyRiddle.q}
          </p>
          <button
            type="button"
            onClick={() => setShowRiddleAnswer((v) => !v)}
            className="text-xs font-semibold text-amber-700 hover:underline dark:text-amber-400"
          >
            {showRiddleAnswer ? ui.hideAnswer : ui.revealAnswer}
          </button>
          {showRiddleAnswer && (
            <p className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 dark:bg-[#08111a] dark:text-slate-300">
              {dailyRiddle.a}
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {ui.leaderboard}
          </div>
          <div className="space-y-1 text-xs tabular-nums">
            {sortedLeaders.slice(0, 3).map((leader, idx) => (
              <div key={leader.name} className="flex items-center justify-between">
                <span className="text-slate-700 dark:text-slate-200">
                  {idx + 1}. {leader.name}
                </span>
                <span className="font-mono text-slate-600 dark:text-amber-300">
                  {leader.points} {ui.ptsUnit} · {leader.bestStreak}{ui.daySuffix}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
