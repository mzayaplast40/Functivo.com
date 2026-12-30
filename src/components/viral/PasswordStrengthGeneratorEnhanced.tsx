"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase9Bundle, type ViralPasswordCopy } from "@/i18n/viral/phase9";
import { CalculatorShell } from "./CalculatorShell";
import { ResultCard } from "./ResultCard";
import { NumberField } from "./NumberField";
import { SegmentedControl } from "./SegmentedControl";
import { isCryptoAvailable } from "@/lib/viral/cryptoRandom";
import {
  analyzePasswordStrength,
  generatePassphrase,
  generatePasswordBatch,
  generatePin,
  generateToken,
  generateUuidToken,
  isTrivialPin,
  type PassphraseCapitalize,
  type PassphraseSeparator,
  type PasswordToolTab,
  type StrengthScore,
} from "@/lib/viral/passwordMath";

function formatCrackTime(seconds: number, copy: ViralPasswordCopy): string {
  if (!Number.isFinite(seconds) || seconds < 1) return copy.timeInstant;
  if (seconds < 60) return `${Math.round(seconds)} ${copy.timeSeconds}`;
  const mins = seconds / 60;
  if (mins < 60) return `${Math.round(mins)} ${copy.timeMinutes}`;
  const hrs = mins / 60;
  if (hrs < 24) return `${Math.round(hrs)} ${copy.timeHours}`;
  const days = hrs / 24;
  if (days < 365) return `${Math.round(days)} ${copy.timeDays}`;
  const yrs = days / 365.25;
  if (yrs < 100) return `${Math.round(yrs)} ${copy.timeYears}`;
  if (yrs < 1e6) return `${Math.round(yrs).toLocaleString()} ${copy.timeYears}`;
  return copy.timeCenturies;
}

const SCORE_COLORS: Record<StrengthScore, string> = {
  0: "bg-rose-600",
  1: "bg-orange-500",
  2: "bg-amber-500",
  3: "bg-lime-500",
  4: "bg-emerald-500",
};

interface PasswordStrengthGeneratorEnhancedProps {
  locale: LocaleCode;
  defaultTab?: PasswordToolTab;
}

export function PasswordStrengthGeneratorEnhanced({
  locale,
  defaultTab = "checker",
}: PasswordStrengthGeneratorEnhancedProps) {
  const copy = getViralPhase9Bundle(locale).password;
  const meta = LOCALES[locale];

  const [tab, setTab] = useState<PasswordToolTab>(defaultTab);
  const [cryptoOk, setCryptoOk] = useState<boolean>(true);

  // Lazy-loaded offline security data (blocklist + 2048-word neutral English list)
  const [blocklist, setBlocklist] = useState<ReadonlySet<string> | undefined>(undefined);
  const [wordlist, setWordlist] = useState<readonly string[] | null>(null);

  // Checker state (memory only, wiped on unmount)
  const [inputPw, setInputPw] = useState<string>("");
  const [showPw, setShowPw] = useState<boolean>(false);

  // Generator state (memory only, wiped on unmount)
  const [genLength, setGenLength] = useState<string>("16");
  const [genBatch, setGenBatch] = useState<string>("1");
  const [useLower, setUseLower] = useState<boolean>(true);
  const [useUpper, setUseUpper] = useState<boolean>(true);
  const [useDigits, setUseDigits] = useState<boolean>(true);
  const [useSymbols, setUseSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
  const [excludeCustom, setExcludeCustom] = useState<string>("");
  const [noRepeat, setNoRepeat] = useState<boolean>(false);
  const [genResults, setGenResults] = useState<string[]>([]);
  const [genMeta, setGenMeta] = useState<{ poolSize: number; entropyBits: number } | null>(null);
  const [genError, setGenError] = useState<string>("");

  // Passphrase state
  const [ppWords, setPpWords] = useState<string>("5");
  const [ppSep, setPpSep] = useState<PassphraseSeparator>("-");
  const [ppCap, setPpCap] = useState<PassphraseCapitalize>("title");
  const [ppAddNum, setPpAddNum] = useState<boolean>(true);
  const [ppAddSym, setPpAddSym] = useState<boolean>(false);
  const [ppResult, setPpResult] = useState<{ value: string; entropyBits: number } | null>(null);

  // PIN & Tokens state
  const [pinLen, setPinLen] = useState<string>("6");
  const [pinValue, setPinValue] = useState<string>("");
  const [tokenFmt, setTokenFmt] = useState<"hex" | "base64">("hex");
  const [tokenBytes, setTokenBytes] = useState<string>("32");
  const [tokenValue, setTokenValue] = useState<string>("");
  const [uuidValue, setUuidValue] = useState<string>("");

  // Clipboard auto-clear notice
  const [copiedId, setCopiedId] = useState<string>("");
  const clipTimerRef = useRef<number | null>(null);
  const lastCopiedRef = useRef<string>("");

  useEffect(() => {
    setCryptoOk(isCryptoAvailable());
    let active = true;
    import("@/lib/viral/passwordData")
      .then((mod) => {
        if (!active) return;
        setBlocklist(mod.COMMON_PASSWORDS_BLOCKLIST);
        setWordlist(mod.PASSPHRASE_WORDLIST_EN);
      })
      .catch(() => {
        // Keep checker functional even without blocklist chunk
      });

    return () => {
      active = false;
      if (clipTimerRef.current !== null) {
        window.clearTimeout(clipTimerRef.current);
        clipTimerRef.current = null;
      }
      // Explicitly wipe sensitive references on unmount
      lastCopiedRef.current = "";
      setInputPw("");
      setGenResults([]);
      setPpResult(null);
      setPinValue("");
      setTokenValue("");
      setUuidValue("");
    };
  }, []);

  const report = useMemo(() => analyzePasswordStrength(inputPw, blocklist), [inputPw, blocklist]);

  const secureCopy = async (value: string, id: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      lastCopiedRef.current = value;
      setCopiedId(id);
      if (clipTimerRef.current !== null) window.clearTimeout(clipTimerRef.current);
      clipTimerRef.current = window.setTimeout(async () => {
        // Best-effort clipboard clear after 30 s
        try {
          if (typeof navigator.clipboard?.readText === "function") {
            const current = await navigator.clipboard.readText();
            if (current === lastCopiedRef.current) {
              await navigator.clipboard.writeText("");
            }
          }
        } catch {
          // Browsers often deny readText; skip silently without overwriting user data
        } finally {
          lastCopiedRef.current = "";
          setCopiedId("");
        }
      }, 30000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleGeneratePasswords = () => {
    if (!cryptoOk) return;
    setGenError("");
    const res = generatePasswordBatch(
      {
        length: Number(genLength),
        lower: useLower,
        upper: useUpper,
        digits: useDigits,
        symbols: useSymbols,
        excludeAmbiguous,
        excludeCustom,
        noRepeat,
      },
      Number(genBatch)
    );
    if (res.ok === false) {
      setGenError(
        res.errorKey === "noClass"
          ? copy.genErrorNoClass
          : res.errorKey === "emptyPool"
            ? copy.genErrorEmptyPool
            : res.errorKey === "noRepeatOverflow"
              ? copy.genErrorNoRepeatOverflow
              : copy.genErrorInvalidLength
      );
      return;
    }
    setGenResults(res.values);
    setGenMeta({ poolSize: res.poolSize, entropyBits: res.entropyBits });
  };

  const handleDownloadTxt = () => {
    if (genResults.length === 0) return;
    const blob = new Blob([genResults.join("\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "functivo-passwords.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGeneratePassphrase = () => {
    if (!cryptoOk || !wordlist) return;
    const res = generatePassphrase(wordlist, {
      wordCount: Number(ppWords),
      separator: ppSep,
      capitalize: ppCap,
      addNumber: ppAddNum,
      addSymbol: ppAddSym,
    });
    setPpResult({ value: res.value, entropyBits: res.entropyBits });
  };

  const handleGeneratePin = () => {
    if (!cryptoOk) return;
    setPinValue(generatePin(Number(pinLen) || 6));
  };

  const handleGenerateToken = () => {
    if (!cryptoOk) return;
    setTokenValue(generateToken(tokenFmt, Number(tokenBytes) || 32));
  };

  const handleGenerateUuid = () => {
    if (!cryptoOk) return;
    setUuidValue(generateUuidToken());
  };

  return (
    <div className="space-y-4">
      {/* Prominent local-only privacy banner */}
      <div className="flex flex-wrap items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs">
        <span className="font-extrabold text-emerald-800 dark:text-emerald-300">
          {copy.privacyBannerTitle}:
        </span>
        <span className="text-slate-800 dark:text-slate-200">{copy.privacyBannerBody}</span>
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
        inputsPanel={
          <div className="space-y-4">
            <SegmentedControl<PasswordToolTab>
              ariaLabel={copy.title}
              value={tab}
              onChange={setTab}
              options={[
                { value: "checker", label: copy.tabChecker },
                { value: "generator", label: copy.tabGenerator },
                { value: "passphrase", label: copy.tabPassphrase },
                { value: "tokens", label: copy.tabTokens },
              ]}
            />

            {tab === "checker" && (
              <div className="space-y-3">
                <label htmlFor="pw-check-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.inputLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="pw-check-input"
                    type={showPw ? "text" : "password"}
                    dir="ltr"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={inputPw}
                    onChange={(e) => setInputPw(e.target.value)}
                    placeholder={copy.inputPlaceholder}
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="shrink-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]"
                  >
                    {showPw ? copy.hideBtn : copy.showBtn}
                  </button>
                </div>
                {inputPw && (
                  <button
                    type="button"
                    onClick={() => setInputPw("")}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-[11px] font-semibold hover:border-rose-400 dark:border-slate-700 dark:bg-[#08111a]"
                  >
                    {copy.clearBtn}
                  </button>
                )}
                <p className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300">
                  {copy.nistNote}
                </p>
              </div>
            )}

            {tab === "generator" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <input
                    type="range"
                    aria-label={copy.genLengthLabel}
                    min={8}
                    max={128}
                    value={Math.min(128, Math.max(8, Number(genLength) || 16))}
                    onChange={(e) => setGenLength(e.target.value)}
                    className="w-full accent-amber-500"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <NumberField id="pw-gen-len" label={copy.genLengthLabel} value={genLength} onChange={setGenLength} min={8} max={128} step="1" />
                    <NumberField id="pw-gen-batch" label={copy.genBatchLabel} value={genBatch} onChange={setGenBatch} min={1} max={20} step="1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.classLower}</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.classUpper}</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={useDigits} onChange={(e) => setUseDigits(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.classDigits}</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.classSymbols}</span>
                  </label>
                </div>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.genExcludeAmbiguousLabel}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={noRepeat} onChange={(e) => setNoRepeat(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.genNoRepeatLabel}</span>
                  </label>
                  <div className="space-y-1">
                    <label htmlFor="pw-excl-custom" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {copy.genExcludeCustomLabel}
                    </label>
                    <input
                      id="pw-excl-custom"
                      type="text"
                      dir="ltr"
                      autoComplete="off"
                      spellCheck={false}
                      value={excludeCustom}
                      onChange={(e) => setExcludeCustom(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-[#08111a]"
                    />
                  </div>
                </div>
                <button type="button" onClick={handleGeneratePasswords} disabled={!cryptoOk} className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50">
                  {copy.genBtn}
                </button>
                {genError && <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">{genError}</p>}
              </div>
            )}

            {tab === "passphrase" && (
              <div className="space-y-3">
                <NumberField id="pp-words" label={copy.ppWordsLabel} value={ppWords} onChange={setPpWords} min={3} max={10} step="1" />
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{copy.ppSeparatorLabel}</div>
                  <SegmentedControl<PassphraseSeparator>
                    compact
                    ariaLabel={copy.ppSeparatorLabel}
                    value={ppSep}
                    onChange={setPpSep}
                    options={[
                      { value: "-", label: copy.ppSepHyphen },
                      { value: " ", label: copy.ppSepSpace },
                      { value: ".", label: copy.ppSepDot },
                      { value: "_", label: copy.ppSepUnderscore },
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{copy.ppCapitalizeLabel}</div>
                  <SegmentedControl<PassphraseCapitalize>
                    compact
                    ariaLabel={copy.ppCapitalizeLabel}
                    value={ppCap}
                    onChange={setPpCap}
                    options={[
                      { value: "none", label: copy.ppCapNone },
                      { value: "title", label: copy.ppCapTitle },
                      { value: "upper", label: copy.ppCapUpper },
                      { value: "random", label: copy.ppCapRandom },
                    ]}
                  />
                </div>
                <div className="flex flex-wrap gap-4 text-xs">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={ppAddNum} onChange={(e) => setPpAddNum(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.ppAddNumberLabel}</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={ppAddSym} onChange={(e) => setPpAddSym(e.target.checked)} className="rounded border-slate-300 text-amber-500" />
                    <span>{copy.ppAddSymbolLabel}</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleGeneratePassphrase}
                  disabled={!cryptoOk || !wordlist}
                  className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                >
                  {wordlist ? copy.ppGenerateBtn : copy.loadingWordlist}
                </button>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.ppWordlistNote}</p>
              </div>
            )}

            {tab === "tokens" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <NumberField id="pin-len" label={copy.pinLengthLabel} value={pinLen} onChange={setPinLen} min={4} max={12} step="1" />
                  <button type="button" onClick={handleGeneratePin} disabled={!cryptoOk} className="w-full rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50">
                    {copy.pinGenerateBtn}
                  </button>
                </div>
                <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <SegmentedControl<"hex" | "base64">
                    compact
                    ariaLabel={copy.tokenFormatLabel}
                    value={tokenFmt}
                    onChange={setTokenFmt}
                    options={[
                      { value: "hex", label: "HEX" },
                      { value: "base64", label: "Base64" },
                    ]}
                  />
                  <NumberField id="tok-bytes" label={copy.tokenBytesLabel} value={tokenBytes} onChange={setTokenBytes} min={8} max={64} step="1" />
                  <button type="button" onClick={handleGenerateToken} disabled={!cryptoOk} className="w-full rounded-xl border border-amber-500 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-500/25 disabled:opacity-50 dark:text-amber-200">
                    {copy.tokenGenerateBtn}
                  </button>
                </div>
                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button type="button" onClick={handleGenerateUuid} disabled={!cryptoOk} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold hover:border-amber-500 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a]">
                    {copy.uuidGenerateBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        }
        resultsPanel={
          <div className="space-y-4">
            {tab === "checker" && (
              <>
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{copy.strengthLabel}</span>
                    <span>{copy.strengthLevels[report.level]}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${SCORE_COLORS[report.score]}`}
                      style={{ width: `${inputPw.length === 0 ? 0 : ((report.score + 1) / 5) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <ResultCard highlight label={copy.entropyEffectiveLabel} value={`${report.effectiveEntropyBits.toFixed(1)} bits`} />
                  <ResultCard label={copy.entropyRawLabel} value={`${report.rawEntropyBits.toFixed(1)} bits`} />
                  <ResultCard label={copy.poolSizeLabel} value={String(report.poolSize)} />
                  <ResultCard label={copy.lengthLabel} value={String(report.length)} />
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  {([
                    [report.hasLower, copy.classLower],
                    [report.hasUpper, copy.classUpper],
                    [report.hasDigits, copy.classDigits],
                    [report.hasSymbols, copy.classSymbols],
                  ] as const).map(([present, label]) => (
                    <span
                      key={label}
                      className={`rounded-lg border px-2.5 py-1 font-semibold ${
                        present
                          ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                          : "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900"
                      }`}
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">{copy.crackScenariosTitle}</h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <ResultCard
                      tone="emerald"
                      label={copy.scenarioOnlineTitle}
                      value={formatCrackTime(report.crackTimes.onlineThrottledSec, copy)}
                      subtext={copy.scenarioOnlineRate}
                    />
                    <ResultCard
                      tone="sky"
                      label={copy.scenarioOfflineSlowTitle}
                      value={formatCrackTime(report.crackTimes.offlineSlowHashSec, copy)}
                      subtext={copy.scenarioOfflineSlowRate}
                    />
                    <ResultCard
                      tone="rose"
                      label={copy.scenarioOfflineFastTitle}
                      value={formatCrackTime(report.crackTimes.offlineFastGpuSec, copy)}
                      subtext={copy.scenarioOfflineFastRate}
                    />
                  </div>
                </div>

                {report.patterns.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-rose-300/60 bg-rose-500/10 p-3.5 text-xs">
                    <div className="font-bold text-rose-800 dark:text-rose-300">{copy.patternsTitle}</div>
                    <ul className="list-disc space-y-1 ps-4 text-rose-900 dark:text-rose-200">
                      {report.patterns.map((p) => (
                        <li key={p}>{copy.patterns[p]}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.suggestions.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{copy.suggestionsTitle}</div>
                    <ul className="list-disc space-y-1 ps-4 text-slate-600 dark:text-slate-300">
                      {report.suggestions.map((s) => (
                        <li key={s}>{copy.suggestions[s]}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {tab === "generator" && (
              <div className="space-y-4">
                {genMeta && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ResultCard highlight label={copy.entropyRawLabel} value={`${genMeta.entropyBits.toFixed(1)} bits`} />
                    <ResultCard label={copy.poolSizeLabel} value={String(genMeta.poolSize)} />
                  </div>
                )}
                {genResults.length > 0 ? (
                  <div className="space-y-2.5">
                    <ul className="space-y-2">
                      {genResults.map((pw, idx) => (
                        <li key={`${idx}-${pw.length}`} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#08111a]">
                          <code dir="ltr" className="min-w-0 flex-1 break-all font-mono text-sm font-bold text-slate-950 dark:text-amber-200">
                            {pw}
                          </code>
                          <button
                            type="button"
                            onClick={() => secureCopy(pw, `pw-${idx}`)}
                            className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924]"
                          >
                            {copiedId === `pw-${idx}` ? copy.genCopiedHint : copy.genCopyBtn}
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]"
                    >
                      {copy.genDownloadBtn}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    {copy.genBtn}
                  </div>
                )}
              </div>
            )}

            {tab === "passphrase" && (
              <div className="space-y-4">
                {ppResult ? (
                  <>
                    <ResultCard highlight label={copy.entropyRawLabel} value={`${ppResult.entropyBits.toFixed(1)} bits`} />
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                      <code dir="ltr" className="min-w-0 flex-1 break-all font-mono text-base font-extrabold text-slate-950 dark:text-amber-200">
                        {ppResult.value}
                      </code>
                      <button
                        type="button"
                        onClick={() => secureCopy(ppResult.value, "pp")}
                        className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924]"
                      >
                        {copiedId === "pp" ? copy.genCopiedHint : copy.genCopyBtn}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    {wordlist ? copy.ppGenerateBtn : copy.loadingWordlist}
                  </div>
                )}
              </div>
            )}

            {tab === "tokens" && (
              <div className="space-y-3">
                {pinValue && (
                  <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                    <div className="flex items-center justify-between gap-2">
                      <code dir="ltr" className="font-mono text-xl font-extrabold tracking-widest text-slate-950 dark:text-amber-200">
                        {pinValue}
                      </code>
                      <button type="button" onClick={() => secureCopy(pinValue, "pin")} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-[#0d1924]">
                        {copiedId === "pin" ? copy.genCopiedHint : copy.genCopyBtn}
                      </button>
                    </div>
                    {isTrivialPin(pinValue) && (
                      <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        {copy.pinTrivialWarning}
                      </p>
                    )}
                  </div>
                )}

                {tokenValue && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                    <code dir="ltr" className="min-w-0 flex-1 break-all font-mono text-xs font-bold text-slate-950 dark:text-amber-200">
                      {tokenValue}
                    </code>
                    <button type="button" onClick={() => secureCopy(tokenValue, "tok")} className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-[#0d1924]">
                      {copiedId === "tok" ? copy.genCopiedHint : copy.genCopyBtn}
                    </button>
                  </div>
                )}

                {uuidValue && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                    <code dir="ltr" className="min-w-0 flex-1 break-all font-mono text-sm font-bold text-slate-950 dark:text-amber-200">
                      {uuidValue}
                    </code>
                    <button type="button" onClick={() => secureCopy(uuidValue, "uuid")} className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-[#0d1924]">
                      {copiedId === "uuid" ? copy.genCopiedHint : copy.genCopyBtn}
                    </button>
                  </div>
                )}

                {!pinValue && !tokenValue && !uuidValue && (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    {copy.tabTokens}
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
