"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase9Bundle } from "@/i18n/viral/phase9";
import { CalculatorShell } from "./CalculatorShell";
import { ResultCard } from "./ResultCard";
import { NumberField } from "./NumberField";
import { SegmentedControl } from "./SegmentedControl";
import { DataTable, type DataTableColumn } from "./DataTable";
import { SimpleChart } from "./SimpleChart";
import { ShareButton } from "./ShareButton";
import { isCryptoAvailable, randomInt } from "@/lib/viral/cryptoRandom";
import {
  buildWheelSlices,
  computeWheelSpinRotation,
  decodeWheelListFromUrl,
  dedupeWheelEntries,
  encodeWheelListForUrl,
  flipCoins,
  formatWheelEntries,
  generateLotteryPreset,
  generateRandomNumbers,
  generateSecretSanta,
  MAX_WHEEL_ENTRIES,
  parseDiceNotation,
  parseWheelEntries,
  pickWeightedWinner,
  rollDiceNotation,
  shuffleWheelEntries,
  sortWheelEntries,
  splitIntoTeams,
  type DiceRollResult,
  type ExclusionPair,
  type RandomToolTab,
  type SecretSantaPair,
} from "@/lib/viral/randomPickerMath";

interface SavedWheelList {
  id: string;
  name: string;
  raw: string;
}

const SAVED_LISTS_KEY = "functivo_wheel_lists_v1";

function loadSavedLists(): SavedWheelList[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_LISTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is SavedWheelList =>
        Boolean(item && typeof item.id === "string" && typeof item.name === "string" && typeof item.raw === "string")
      )
      .slice(0, 20);
  } catch {
    return [];
  }
}

function persistSavedLists(lists: SavedWheelList[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_LISTS_KEY, JSON.stringify(lists.slice(0, 20)));
  } catch {
    // ignore storage quota errors
  }
}

function truncateLabel(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(1, maxLen - 1))}…`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const sweep = endDeg - startDeg;
  if (sweep >= 359.99) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  }
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

interface RandomPickerWheelDiceProps {
  locale: LocaleCode;
  defaultTab?: RandomToolTab;
}

export function RandomPickerWheelDice({
  locale,
  defaultTab = "wheel",
}: RandomPickerWheelDiceProps) {
  const copy = getViralPhase9Bundle(locale).random;
  const meta = LOCALES[locale];
  const isRtl = meta.dir === "rtl";

  const [tab, setTab] = useState<RandomToolTab>(defaultTab);
  const [cryptoOk, setCryptoOk] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Wheel state
  const [wheelRaw, setWheelRaw] = useState<string>("Pizza\nTacos\nSushi\nPasta\nSalad\nBurgers");
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [removeWinner, setRemoveWinner] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [multiCount, setMultiCount] = useState<string>("2");
  const [lastWinner, setLastWinner] = useState<string>("");
  const [multiWinners, setMultiWinners] = useState<string[]>([]);
  const [wheelHistory, setWheelHistory] = useState<{ id: string; label: string; at: string }[]>([]);
  const [savedLists, setSavedLists] = useState<SavedWheelList[]>([]);
  const [saveListName, setSaveListName] = useState<string>("");
  const [wheelError, setWheelError] = useState<string>("");

  const spinTimerRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Dice state
  const [diceInput, setDiceInput] = useState<string>("4d6kh3");
  const [diceCountField, setDiceCountField] = useState<string>("4");
  const [diceSidesField, setDiceSidesField] = useState<string>("6");
  const [diceResult, setDiceResult] = useState<DiceRollResult | null>(null);
  const [diceHistory, setDiceHistory] = useState<DiceRollResult[]>([]);
  const [diceError, setDiceError] = useState<string>("");
  const [diceAnimTick, setDiceAnimTick] = useState<number>(0);

  // Coin state
  const [coinCountField, setCoinCountField] = useState<string>("1");
  const [coinLastBatch, setCoinLastBatch] = useState<("heads" | "tails")[]>([]);
  const [coinTotalHeads, setCoinTotalHeads] = useState<number>(0);
  const [coinTotalTails, setCoinTotalTails] = useState<number>(0);
  const [coinLongestStreak, setCoinLongestStreak] = useState<number>(0);
  const [coinStreakSide, setCoinStreakSide] = useState<"heads" | "tails">("heads");

  // Numbers state
  const [numMin, setNumMin] = useState<string>("1");
  const [numMax, setNumMax] = useState<string>("100");
  const [numCount, setNumCount] = useState<string>("6");
  const [numDecimals, setNumDecimals] = useState<string>("0");
  const [numNoRepeat, setNumNoRepeat] = useState<boolean>(true);
  const [numSort, setNumSort] = useState<boolean>(true);
  const [numValues, setNumValues] = useState<number[]>([]);
  const [numBonus, setNumBonus] = useState<number | null>(null);
  const [numError, setNumError] = useState<string>("");
  const [numCopied, setNumCopied] = useState<boolean>(false);

  // Teams & Secret Santa state
  const [teamRaw, setTeamRaw] = useState<string>("Maya\nLiam\nNoah\nSofia\nOmar\nEmma");
  const [teamMode, setTeamMode] = useState<"byCount" | "bySize">("byCount");
  const [teamVal, setTeamVal] = useState<string>("2");
  const [teams, setTeams] = useState<string[][]>([]);
  const [santaExclusionsRaw, setSantaExclusionsRaw] = useState<string>("");
  const [santaPairs, setSantaPairs] = useState<SecretSantaPair[]>([]);
  const [santaRevealed, setSantaRevealed] = useState<Record<number, boolean>>({});
  const [santaError, setSantaError] = useState<string>("");

  // Mount setup: CSPRNG check, reduced-motion, saved lists, sanitized URL wheel list
  useEffect(() => {
    setCryptoOk(isCryptoAvailable());
    setSavedLists(loadSavedLists());

    if (typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener?.("change", onChange);

      const params = new URLSearchParams(window.location.search);
      const listParam = params.get("list");
      if (listParam) {
        const decoded = decodeWheelListFromUrl(listParam);
        if (decoded.length > 0) {
          setWheelRaw(formatWheelEntries(decoded));
        }
      }

      return () => {
        mq.removeEventListener?.("change", onChange);
      };
    }
    return undefined;
  }, []);

  // Cleanup timers and AudioContext on unmount
  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (tickIntervalRef.current !== null) window.clearInterval(tickIntervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const playTick = useCallback(() => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = 720;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    } catch {
      // ignore audio errors in restricted browsers
    }
  }, [soundEnabled]);

  const wheelEntries = useMemo(() => parseWheelEntries(wheelRaw), [wheelRaw]);
  const wheelSlices = useMemo(() => buildWheelSlices(wheelEntries), [wheelEntries]);

  const handleSpin = useCallback(() => {
    if (!cryptoOk || isSpinning) return;
    setWheelError("");
    setMultiWinners([]);
    if (wheelEntries.length === 0) {
      setWheelError(copy.wheelEmptyError);
      return;
    }

    const pick = pickWeightedWinner(wheelEntries);
    const finishPick = () => {
      setIsSpinning(false);
      setLastWinner(pick.winner.label);
      setWheelHistory((prev) => [
        {
          id: `${Date.now()}-${randomInt(1000000000)}`,
          label: pick.winner.label,
          at: new Date().toLocaleTimeString(locale),
        },
        ...prev.slice(0, 14),
      ]);
      if (removeWinner) {
        const remaining = wheelEntries.filter((_, idx) => idx !== pick.index);
        setWheelRaw(formatWheelEntries(remaining));
      }
    };

    if (reducedMotion || wheelEntries.length === 1) {
      const nextAngle = computeWheelSpinRotation(wheelRotation, pick.slice.centerDeg, 1);
      setWheelRotation(nextAngle);
      playTick();
      finishPick();
      return;
    }

    setIsSpinning(true);
    const nextAngle = computeWheelSpinRotation(wheelRotation, pick.slice.centerDeg, 5);
    setWheelRotation(nextAngle);

    if (soundEnabled) {
      let ticks = 0;
      tickIntervalRef.current = window.setInterval(() => {
        playTick();
        ticks += 1;
        if (ticks >= 18 && tickIntervalRef.current !== null) {
          window.clearInterval(tickIntervalRef.current);
          tickIntervalRef.current = null;
        }
      }, 190);
    }

    spinTimerRef.current = window.setTimeout(() => {
      if (tickIntervalRef.current !== null) {
        window.clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      spinTimerRef.current = null;
      finishPick();
    }, 3900);
  }, [cryptoOk, isSpinning, wheelEntries, copy.wheelEmptyError, locale, removeWinner, reducedMotion, wheelRotation, playTick, soundEnabled]);

  const handleMultiPick = () => {
    if (!cryptoOk) return;
    setWheelError("");
    if (wheelEntries.length === 0) {
      setWheelError(copy.wheelEmptyError);
      return;
    }
    const desired = Math.min(wheelEntries.length, Math.max(1, Math.floor(Number(multiCount) || 1)));
    const pool = [...wheelEntries];
    const winners: string[] = [];
    for (let i = 0; i < desired && pool.length > 0; i += 1) {
      const pick = pickWeightedWinner(pool);
      winners.push(pick.winner.label);
      pool.splice(pick.index, 1);
    }
    setMultiWinners(winners);
    if (winners[0]) setLastWinner(winners[0]);
    if (removeWinner) {
      setWheelRaw(formatWheelEntries(pool));
    }
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const parsed = parseWheelEntries(content);
      if (parsed.length > 0) setWheelRaw(formatWheelEntries(parsed));
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSaveList = () => {
    const name = saveListName.trim().slice(0, 40);
    if (!name || wheelEntries.length === 0) return;
    const next: SavedWheelList[] = [
      { id: `${Date.now()}`, name, raw: formatWheelEntries(wheelEntries) },
      ...savedLists.filter((l) => l.name !== name),
    ].slice(0, 20);
    setSavedLists(next);
    persistSavedLists(next);
    setSaveListName("");
  };

  const getWheelShareUrl = () => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    const encodedList = encodeWheelListForUrl(wheelEntries);
    if (encodedList) {
      url.searchParams.set("list", encodedList);
    } else {
      url.searchParams.delete("list");
    }
    return url.toString();
  };

  // Dice handlers
  const handleRollDice = (notationOverride?: string) => {
    if (!cryptoOk) return;
    setDiceError("");
    const raw = (notationOverride ?? diceInput).trim();
    const spec = parseDiceNotation(raw);
    if (!spec) {
      setDiceError(copy.diceInvalidError);
      return;
    }
    const result = rollDiceNotation(spec);
    setDiceInput(spec.raw);
    setDiceCountField(String(spec.count));
    setDiceSidesField(String(spec.sides));
    setDiceResult(result);
    setDiceAnimTick((t) => t + 1);
    setDiceHistory((prev) => [result, ...prev.slice(0, 19)]);
  };

  // Coin handlers
  const handleFlipCoins = () => {
    if (!cryptoOk) return;
    const count = Math.min(100, Math.max(1, Math.floor(Number(coinCountField) || 1)));
    const batch = flipCoins(count);
    setCoinLastBatch(batch.flips);
    setCoinTotalHeads((h) => h + batch.headsCount);
    setCoinTotalTails((t) => t + batch.tailsCount);
    if (batch.longestStreak > coinLongestStreak) {
      setCoinLongestStreak(batch.longestStreak);
      setCoinStreakSide(batch.longestSide);
    }
  };

  // Number handlers
  const handleGenerateNumbers = () => {
    if (!cryptoOk) return;
    setNumError("");
    setNumBonus(null);
    const res = generateRandomNumbers({
      min: Number(numMin),
      max: Number(numMax),
      count: Number(numCount),
      noRepeat: numNoRepeat,
      sort: numSort,
      decimals: Number(numDecimals),
    });
    if (res.ok === false) {
      setNumError(
        res.errorKey === "invalidRange"
          ? copy.numErrorInvalidRange
          : res.errorKey === "tooManyUnique"
            ? copy.numErrorTooManyUnique
            : copy.numErrorInvalidCount
      );
      return;
    }
    setNumValues(res.values);
  };

  const handleLotteryPreset = (preset: "lotto649" | "powerball") => {
    if (!cryptoOk) return;
    setNumError("");
    const res = generateLotteryPreset(preset);
    setNumValues(res.values);
    setNumBonus(res.bonus ?? null);
    if (preset === "lotto649") {
      setNumMin("1");
      setNumMax("49");
      setNumCount("6");
    } else {
      setNumMin("1");
      setNumMax("69");
      setNumCount("5");
    }
    setNumDecimals("0");
    setNumNoRepeat(true);
    setNumSort(true);
  };

  const handleCopyNumbers = async () => {
    if (numValues.length === 0) return;
    const text = numBonus !== null ? `${numValues.join(", ")} + ${numBonus}` : numValues.join(", ");
    try {
      await navigator.clipboard.writeText(text);
      setNumCopied(true);
      window.setTimeout(() => setNumCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportNumbersCsv = () => {
    if (numValues.length === 0) return;
    const rows = ["index,value", ...numValues.map((v, i) => `${i + 1},${v}`)];
    if (numBonus !== null) rows.push(`bonus,${numBonus}`);
    const blob = new Blob([`\uFEFF${rows.join("\r\n")}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "functivo-random-numbers.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Team & Secret Santa handlers
  const handleSplitTeams = () => {
    if (!cryptoOk) return;
    const names = teamRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    setTeams(splitIntoTeams(names, teamMode, Number(teamVal) || 2));
  };

  const handleSecretSanta = () => {
    if (!cryptoOk) return;
    setSantaError("");
    const names = teamRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const exclusions: ExclusionPair[] = santaExclusionsRaw
      .split(/\r?\n/)
      .map((line) => line.split(/[,،]/).map((s) => s.trim()))
      .filter((parts) => parts.length >= 2 && parts[0] && parts[1])
      .map((parts) => ({ a: parts[0]!, b: parts[1]! }));
    const res = generateSecretSanta(names, exclusions);
    if (res.ok === false) {
      setSantaError(res.errorKey === "needTwo" ? copy.santaErrorNeedTwo : copy.santaErrorImpossible);
      setSantaPairs([]);
      return;
    }
    setSantaPairs(res.pairs);
    setSantaRevealed({});
  };

  const diceHistoryColumns: readonly DataTableColumn<DiceRollResult>[] = [
    {
      key: "spec",
      header: copy.diceNotationLabel,
      csvValue: (r) => r.spec.raw,
      render: (r) => <bdi dir="ltr" className="font-mono font-semibold">{r.spec.raw}</bdi>,
    },
    {
      key: "rolls",
      header: copy.diceCountLabel,
      csvValue: (r) => r.rolls.map((d) => (d.kept ? d.value : `(${d.value})`)).join(" "),
      render: (r) => (
        <bdi dir="ltr" className="font-mono text-[11px]">
          {r.rolls.map((d) => (d.kept ? String(d.value) : `(${d.value})`)).join(", ")}
        </bdi>
      ),
    },
    {
      key: "total",
      header: copy.diceTotalLabel,
      align: "end",
      sortValue: (r) => r.total,
      csvValue: (r) => r.total,
      render: (r) => <bdi dir="ltr" className="font-bold text-amber-700 dark:text-amber-300">{r.total}</bdi>,
    },
    {
      key: "mean",
      header: copy.diceMeanLabel,
      align: "end",
      sortValue: (r) => r.mean,
      csvValue: (r) => r.mean.toFixed(2),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.mean.toFixed(2)}</bdi>,
    },
  ];

  const coinTotal = coinTotalHeads + coinTotalTails;
  const headsPct = coinTotal > 0 ? (coinTotalHeads / coinTotal) * 100 : 50;
  const tailsPct = coinTotal > 0 ? (coinTotalTails / coinTotal) * 100 : 50;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
        {copy.entertainmentDisclaimer}
      </div>

      {!cryptoOk && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-800 dark:text-rose-200">
          {copy.cryptoError}
        </div>
      )}

      <CalculatorShell
        dir={meta.dir}
        title={copy.title}
        subtitle={copy.subtitle}
        actions={
          tab === "wheel" ? (
            <ShareButton
              label={copy.wheelShareListBtn}
              copiedLabel={copy.wheelCopiedLabel}
              shareTitle={copy.title}
              getShareUrl={getWheelShareUrl}
            />
          ) : undefined
        }
        inputsPanel={
          <div className="space-y-4">
            <SegmentedControl<RandomToolTab>
              ariaLabel={copy.title}
              value={tab}
              onChange={setTab}
              options={[
                { value: "wheel", label: copy.tabWheel },
                { value: "dice", label: copy.tabDice },
                { value: "coin", label: copy.tabCoin },
                { value: "numbers", label: copy.tabNumbers },
                { value: "teams", label: copy.tabTeams },
              ]}
            />

            {tab === "wheel" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="wheel-entries" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {copy.wheelListLabel}
                  </label>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {copy.wheelEntryCountLabel}: <bdi dir="ltr">{wheelEntries.length} / {MAX_WHEEL_ENTRIES}</bdi>
                  </span>
                </div>
                <textarea
                  id="wheel-entries"
                  rows={7}
                  value={wheelRaw}
                  onChange={(e) => setWheelRaw(e.target.value)}
                  placeholder={copy.wheelListPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.wheelListHint}</p>

                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => setWheelRaw(formatWheelEntries(dedupeWheelEntries(wheelEntries)))} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
                    {copy.wheelDedupeBtn}
                  </button>
                  <button type="button" onClick={() => setWheelRaw(formatWheelEntries(shuffleWheelEntries(wheelEntries)))} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
                    {copy.wheelShuffleBtn}
                  </button>
                  <button type="button" onClick={() => setWheelRaw(formatWheelEntries(sortWheelEntries(wheelEntries)))} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
                    {copy.wheelSortBtn}
                  </button>
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
                    {copy.wheelImportCsvBtn}
                  </button>
                  <input ref={fileInputRef} type="file" accept=".csv,.txt" onChange={handleImportCsv} className="hidden" />
                  <button type="button" onClick={() => setWheelRaw("")} className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {copy.wheelClearBtn}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">{copy.wheelPresetLabel}</div>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => setWheelRaw("Yes\nNo\nMaybe")} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-amber-500/20 dark:bg-slate-800 dark:text-slate-200">
                      {copy.wheelPresetYesNo}
                    </button>
                    <button type="button" onClick={() => setWheelRaw("Pizza\nTacos\nSushi\nPasta\nRamen\nSalad")} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-amber-500/20 dark:bg-slate-800 dark:text-slate-200">
                      {copy.wheelPresetDecision}
                    </button>
                    <button type="button" onClick={() => setWheelRaw("1\n2\n3\n4\n5\n6\n7\n8\n9\n10")} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-amber-500/20 dark:bg-slate-800 dark:text-slate-200">
                      {copy.wheelPresetNumbers}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={removeWinner} onChange={(e) => setRemoveWinner(e.target.checked)} className="rounded border-slate-300 text-amber-500 focus:ring-amber-400" />
                    <span>{copy.wheelRemoveWinnerLabel}</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="rounded border-slate-300 text-amber-500 focus:ring-amber-400" />
                    <span>{copy.wheelSoundToggleLabel}</span>
                  </label>
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <NumberField id="wheel-multi-count" label={copy.wheelMultiCountLabel} value={multiCount} onChange={setMultiCount} min={1} max={50} step="1" />
                  </div>
                  <button type="button" onClick={handleMultiPick} disabled={!cryptoOk} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold hover:border-amber-500 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a]">
                    {copy.wheelPickMultiBtn}
                  </button>
                </div>

                {wheelError && <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">{wheelError}</p>}

                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{copy.wheelSavedListsTitle}</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={saveListName}
                      onChange={(e) => setSaveListName(e.target.value)}
                      placeholder={copy.wheelSaveNamePlaceholder}
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-[#0d1924]"
                    />
                    <button type="button" onClick={handleSaveList} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-amber-500 dark:text-slate-950">
                      {copy.wheelSaveListBtn}
                    </button>
                  </div>
                  {savedLists.length > 0 && (
                    <ul className="space-y-1.5">
                      {savedLists.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium">{item.name}</span>
                          <div className="flex shrink-0 gap-1.5">
                            <button type="button" onClick={() => setWheelRaw(item.raw)} className="text-sky-700 hover:underline dark:text-sky-400">{copy.wheelLoadLabel}</button>
                            <button
                              type="button"
                              onClick={() => {
                                const next = savedLists.filter((l) => l.id !== item.id);
                                setSavedLists(next);
                                persistSavedLists(next);
                              }}
                              className="text-rose-600 hover:underline dark:text-rose-400"
                            >
                              {copy.wheelDeleteLabel}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{copy.wheelPrivacyNote}</p>
                </div>
              </div>
            )}

            {tab === "dice" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="dice-notation" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {copy.diceNotationLabel}
                  </label>
                  <input
                    id="dice-notation"
                    type="text"
                    dir="ltr"
                    value={diceInput}
                    onChange={(e) => setDiceInput(e.target.value)}
                    placeholder={copy.diceNotationPlaceholder}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.diceNotationHelp}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <NumberField
                    id="dice-count"
                    label={copy.diceCountLabel}
                    value={diceCountField}
                    onChange={(v) => {
                      setDiceCountField(v);
                      setDiceInput(`${Math.min(10, Math.max(1, Number(v) || 1))}d${Math.min(1000, Math.max(2, Number(diceSidesField) || 6))}`);
                    }}
                    min={1}
                    max={10}
                    step="1"
                  />
                  <NumberField
                    id="dice-sides"
                    label={copy.diceSidesLabel}
                    value={diceSidesField}
                    onChange={(v) => {
                      setDiceSidesField(v);
                      setDiceInput(`${Math.min(10, Math.max(1, Number(diceCountField) || 1))}d${Math.min(1000, Math.max(2, Number(v) || 6))}`);
                    }}
                    min={2}
                    max={1000}
                    step="1"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["1d6", "2d6", "1d20", "4d6kh3", "2d20kl1", "3d8+4"].map((preset) => (
                    <button key={preset} type="button" onClick={() => handleRollDice(preset)} className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold hover:bg-amber-500/20 dark:bg-slate-800">
                      <bdi dir="ltr">{preset}</bdi>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => handleRollDice()} disabled={!cryptoOk} className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50">
                  {copy.diceRollBtn}
                </button>
                {diceError && <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">{diceError}</p>}
              </div>
            )}

            {tab === "coin" && (
              <div className="space-y-3">
                <NumberField id="coin-count" label={copy.coinCountLabel} value={coinCountField} onChange={setCoinCountField} min={1} max={100} step="1" />
                <div className="flex gap-2">
                  <button type="button" onClick={handleFlipCoins} disabled={!cryptoOk} className="flex-1 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50">
                    {copy.coinFlipBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoinLastBatch([]);
                      setCoinTotalHeads(0);
                      setCoinTotalTails(0);
                      setCoinLongestStreak(0);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]"
                  >
                    {copy.coinResetBtn}
                  </button>
                </div>
              </div>
            )}

            {tab === "numbers" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <NumberField id="num-min" label={copy.numMinLabel} value={numMin} onChange={setNumMin} />
                  <NumberField id="num-max" label={copy.numMaxLabel} value={numMax} onChange={setNumMax} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <NumberField id="num-count" label={copy.numCountLabel} value={numCount} onChange={setNumCount} min={1} max={200} step="1" />
                  <NumberField id="num-decimals" label={copy.numDecimalsLabel} value={numDecimals} onChange={setNumDecimals} min={0} max={6} step="1" />
                </div>
                <div className="flex flex-wrap gap-4 text-xs">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={numNoRepeat} onChange={(e) => setNumNoRepeat(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.numNoRepeatLabel}</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={numSort} onChange={(e) => setNumSort(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.numSortLabel}</span>
                  </label>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">{copy.numPresetLabel}</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleLotteryPreset("lotto649")} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold hover:bg-amber-500/20 dark:bg-slate-800">
                      <bdi dir="ltr">{copy.numPresetLotto649}</bdi>
                    </button>
                    <button type="button" onClick={() => handleLotteryPreset("powerball")} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold hover:bg-amber-500/20 dark:bg-slate-800">
                      <bdi dir="ltr">{copy.numPresetPowerball}</bdi>
                    </button>
                  </div>
                </div>
                <button type="button" onClick={handleGenerateNumbers} disabled={!cryptoOk} className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50">
                  {copy.numGenerateBtn}
                </button>
                {numError && <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">{numError}</p>}
              </div>
            )}

            {tab === "teams" && (
              <div className="space-y-3">
                <label htmlFor="team-names" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.teamNamesLabel}
                </label>
                <textarea
                  id="team-names"
                  rows={6}
                  value={teamRaw}
                  onChange={(e) => setTeamRaw(e.target.value)}
                  placeholder={copy.teamNamesPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-[#08111a]"
                />
                <SegmentedControl<"byCount" | "bySize">
                  compact
                  ariaLabel={copy.tabTeams}
                  value={teamMode}
                  onChange={setTeamMode}
                  options={[
                    { value: "byCount", label: copy.teamModeByCount },
                    { value: "bySize", label: copy.teamModeBySize },
                  ]}
                />
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <NumberField id="team-val" label={copy.teamValueLabel} value={teamVal} onChange={setTeamVal} min={1} max={50} step="1" />
                  </div>
                  <button type="button" onClick={handleSplitTeams} disabled={!cryptoOk} className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50">
                    {copy.teamSplitBtn}
                  </button>
                </div>

                <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{copy.santaTitle}</div>
                  <label htmlFor="santa-excl" className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.santaExclusionsLabel}
                  </label>
                  <textarea
                    id="santa-excl"
                    rows={2}
                    value={santaExclusionsRaw}
                    onChange={(e) => setSantaExclusionsRaw(e.target.value)}
                    placeholder={copy.santaExclusionPlaceholder}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs dark:border-slate-700 dark:bg-[#08111a]"
                  />
                  <button type="button" onClick={handleSecretSanta} disabled={!cryptoOk} className="w-full rounded-xl border border-amber-500 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-500/25 disabled:opacity-50 dark:text-amber-200">
                    {copy.santaGenerateBtn}
                  </button>
                  {santaError && <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">{santaError}</p>}
                </div>
              </div>
            )}
          </div>
        }
        resultsPanel={
          <div className="space-y-4">
            {tab === "wheel" && (
              <div className="flex flex-col items-center gap-4">
                <div className="relative flex w-full max-w-[340px] flex-col items-center">
                  {/* Top pointer */}
                  <div
                    aria-hidden="true"
                    className="z-10 -mb-2.5 h-0 w-0 border-x-[12px] border-t-[20px] border-x-transparent border-t-rose-600 drop-shadow"
                  />
                  <div
                    className="aspect-square w-full overflow-hidden rounded-full border-4 border-slate-900 shadow-lg dark:border-amber-400"
                    style={{
                      transform: `rotate(${wheelRotation}deg)`,
                      transition: reducedMotion || !isSpinning ? "none" : "transform 3.8s cubic-bezier(0.17, 0.67, 0.14, 0.99)",
                    }}
                  >
                    <svg viewBox="0 0 320 320" className="h-full w-full" role="img" aria-label={copy.tabWheel}>
                      {wheelSlices.length === 0 ? (
                        <circle cx="160" cy="160" r="158" fill="#cbd5e1" />
                      ) : (
                        wheelSlices.map((slice) => {
                          const midAngle = slice.centerDeg;
                          const labelPos = polarToCartesian(160, 160, 102, midAngle);
                          const showText = wheelSlices.length <= 40 && slice.sweepDeg >= 8;
                          const maxChars = wheelSlices.length > 20 ? 9 : 14;
                          const textRotation = isRtl
                            ? midAngle - 90
                            : midAngle > 180
                              ? midAngle + 90
                              : midAngle - 90;
                          return (
                            <g key={slice.entry.id}>
                              <path d={describeSlicePath(160, 160, 158, slice.startDeg, slice.endDeg)} fill={slice.color} stroke="#0f172a" strokeWidth="1">
                                <title>{`${slice.entry.label}${slice.entry.weight > 1 ? ` (×${slice.entry.weight})` : ""}`}</title>
                              </path>
                              {showText && (
                                <text
                                  x={labelPos.x}
                                  y={labelPos.y}
                                  fill={slice.textColor}
                                  fontSize={wheelSlices.length > 16 ? "10" : "12"}
                                  fontWeight="700"
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  transform={`rotate(${textRotation} ${labelPos.x} ${labelPos.y})`}
                                >
                                  {truncateLabel(slice.entry.label, maxChars)}
                                </text>
                              )}
                            </g>
                          );
                        })
                      )}
                      <circle cx="160" cy="160" r="20" fill="#0f172a" stroke="#f59e0b" strokeWidth="4" />
                    </svg>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={!cryptoOk || isSpinning || wheelEntries.length === 0}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      handleSpin();
                    }
                  }}
                  className="rounded-xl bg-amber-500 px-8 py-3 text-sm font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50"
                >
                  {isSpinning ? copy.wheelSpinningLabel : copy.wheelSpinBtn}
                </button>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.wheelReducedMotionHint}</p>

                {lastWinner && (
                  <div className="w-full">
                    <ResultCard highlight tone="emerald" ltrValue={false} label={copy.wheelWinnerLabel} value={lastWinner} />
                  </div>
                )}

                {multiWinners.length > 0 && (
                  <div className="w-full space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]">
                    <div className="text-xs font-bold">{copy.wheelMultiWinnersLabel}</div>
                    <div className="flex flex-wrap gap-2">
                      {multiWinners.map((w, i) => (
                        <span key={`${w}-${i}`} className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-900 dark:text-amber-200">
                          {i + 1}. {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {wheelHistory.length > 0 && (
                  <div className="w-full space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]">
                    <div className="text-xs font-bold">{copy.wheelHistoryTitle}</div>
                    <ul className="flex flex-wrap gap-1.5 text-[11px]">
                      {wheelHistory.map((h) => (
                        <li key={h.id} className="rounded-md border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#0d1924]">
                          {h.label} <span className="text-slate-400">({h.at})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {tab === "dice" && (
              <div className="space-y-4">
                {diceResult ? (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <ResultCard highlight label={copy.diceTotalLabel} value={String(diceResult.total)} />
                      <ResultCard label={copy.diceSubtotalLabel} value={String(diceResult.keptSubtotal)} />
                      <ResultCard label={copy.diceMeanLabel} value={diceResult.mean.toFixed(2)} />
                      <ResultCard label={copy.diceMinMaxLabel} value={`${diceResult.min} / ${diceResult.max}`} />
                    </div>
                    <div
                      key={diceAnimTick}
                      className="flex flex-wrap gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]"
                    >
                      {diceResult.rolls.map((die) => (
                        <div
                          key={die.index}
                          className={`flex h-14 w-14 flex-col items-center justify-center rounded-xl border-2 text-lg font-extrabold tabular-nums transition-transform motion-reduce:transition-none ${
                            die.kept
                              ? "border-amber-500 bg-white text-slate-950 shadow-sm dark:border-amber-400 dark:bg-[#0d1924] dark:text-amber-300"
                              : "border-dashed border-slate-300 bg-slate-100/70 text-slate-400 line-through dark:border-slate-700 dark:bg-slate-900/50"
                          }`}
                        >
                          <bdi dir="ltr">{die.value}</bdi>
                          <span className="text-[9px] font-semibold">
                            {die.kept ? copy.diceKeptLabel : copy.diceDroppedLabel}
                          </span>
                        </div>
                      ))}
                    </div>
                    {diceHistory.length > 0 && (
                      <DataTable
                        caption={copy.diceHistoryTitle}
                        columns={diceHistoryColumns}
                        rows={diceHistory}
                        rowKey={(r) => `${r.timestamp}-${r.total}-${r.spec.raw}`}
                        exportLabel={copy.numCsvBtn}
                        exportFilename="functivo-dice-history.csv"
                      />
                    )}
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    {copy.diceRollBtn}
                  </div>
                )}
              </div>
            )}

            {tab === "coin" && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <ResultCard highlight label={copy.coinHeadsLabel} value={`${coinTotalHeads} (${headsPct.toFixed(1)}%)`} />
                  <ResultCard label={copy.coinTailsLabel} value={`${coinTotalTails} (${tailsPct.toFixed(1)}%)`} />
                  <ResultCard
                    label={copy.coinStreakLabel}
                    value={coinLongestStreak > 0 ? `${coinLongestStreak} × ${coinStreakSide === "heads" ? copy.coinHeadsLabel : copy.coinTailsLabel}` : "0"}
                    ltrValue={false}
                  />
                </div>
                {coinTotal > 0 && (
                  <SimpleChart
                    ariaLabel={copy.coinDistributionLabel}
                    segments={[
                      { label: copy.coinHeadsLabel, value: coinTotalHeads, displayValue: `${headsPct.toFixed(1)}%`, color: "#f59e0b" },
                      { label: copy.coinTailsLabel, value: coinTotalTails, displayValue: `${tailsPct.toFixed(1)}%`, color: "#0284c7" },
                    ]}
                  />
                )}
                {coinLastBatch.length > 0 && (
                  <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                    {coinLastBatch.map((side, idx) => (
                      <span
                        key={idx}
                        className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full border-2 px-2 text-xs font-extrabold ${
                          side === "heads"
                            ? "border-amber-500 bg-amber-500/20 text-amber-900 dark:text-amber-200"
                            : "border-sky-500 bg-sky-500/20 text-sky-900 dark:text-sky-200"
                        }`}
                      >
                        {side === "heads" ? copy.coinHeadsLabel : copy.coinTailsLabel}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "numbers" && (
              <div className="space-y-4">
                {numValues.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                      {numValues.map((v, i) => (
                        <bdi
                          key={`${v}-${i}`}
                          dir="ltr"
                          className="inline-flex h-11 min-w-11 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 text-base font-extrabold text-slate-950 tabular-nums dark:text-amber-200"
                        >
                          {Number(numDecimals) > 0 ? v.toFixed(Math.min(6, Math.max(0, Number(numDecimals) || 0))) : v}
                        </bdi>
                      ))}
                      {numBonus !== null && (
                        <div className="inline-flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-500">+</span>
                          <bdi
                            dir="ltr"
                            className="inline-flex h-11 min-w-11 items-center justify-center rounded-full border-2 border-rose-500 bg-rose-500/20 px-3 text-base font-extrabold text-rose-800 tabular-nums dark:text-rose-200"
                            title={copy.numBonusLabel}
                          >
                            {numBonus}
                          </bdi>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={handleCopyNumbers} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
                        {numCopied ? copy.wheelCopiedLabel : copy.numCopyBtn}
                      </button>
                      <button type="button" onClick={handleExportNumbersCsv} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
                        {copy.numCsvBtn}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    {copy.numGenerateBtn}
                  </div>
                )}
              </div>
            )}

            {tab === "teams" && (
              <div className="space-y-4">
                {teams.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {teams.map((members, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]">
                        <div className="mb-2 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                          {copy.teamLabelPrefix} {idx + 1}
                        </div>
                        <ul className="space-y-1 text-xs">
                          {members.map((m, mi) => (
                            <li key={`${m}-${mi}`} className="font-medium">{m}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {santaPairs.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                    <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">{copy.santaTitle}</div>
                    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                      {santaPairs.map((pair, idx) => {
                        const revealed = Boolean(santaRevealed[idx]);
                        return (
                          <li key={`${pair.giver}-${idx}`} className="flex items-center justify-between gap-3 py-2 text-xs">
                            <span className="font-bold">{pair.giver} →</span>
                            <span className="font-semibold">
                              {revealed ? pair.receiver : "••••••"}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSantaRevealed((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-[#08111a]"
                            >
                              {revealed ? copy.santaHideBtn : copy.santaRevealBtn}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        }
      />
    </div>
  );
}
