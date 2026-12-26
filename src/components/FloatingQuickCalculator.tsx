"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_CODES, type LocaleCode } from "@/i18n/translations";
import { getProductivityUiStrings } from "@/i18n/productivity-ui";
import { evaluateSafeMath, formatQuickResult, type AngleMode } from "@/lib/safe-math";

interface HistoryEntry {
  expr: string;
  result: string;
}

function detectLocaleFromPath(pathname: string | null): LocaleCode {
  if (!pathname) return "en";
  const seg = pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  if (seg && (LOCALE_CODES as readonly string[]).includes(seg)) {
    return seg as LocaleCode;
  }
  return "en";
}

export function FloatingQuickCalculator() {
  const pathname = usePathname();
  const locale = useMemo(() => detectLocaleFromPath(pathname), [pathname]);
  const meta = LOCALES[locale];
  const ui = useMemo(() => getProductivityUiStrings(locale), [locale]);
  const isRtl = meta.dir === "rtl";

  const [open, setOpen] = useState(false);
  const [expr, setExpr] = useState("");
  const [displayResult, setDisplayResult] = useState<string>("0");
  const [hasError, setHasError] = useState(false);
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Live preview when expression is valid
  const livePreview = useMemo(() => {
    if (!expr.trim()) return null;
    const val = evaluateSafeMath(expr, angleMode);
    return val === null ? null : formatQuickResult(val);
  }, [expr, angleMode]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const appendToken = (token: string) => {
    setHasError(false);
    setExpr((prev) => prev + token);
    inputRef.current?.focus();
  };

  const handleBackspace = () => {
    setHasError(false);
    setExpr((prev) => {
      const fnMatch = prev.match(/(sin|cos|tan|log|ln|sqrt)\($/);
      if (fnMatch) return prev.slice(0, -fnMatch[0].length);
      return prev.slice(0, -1);
    });
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setExpr("");
    setDisplayResult("0");
    setHasError(false);
    inputRef.current?.focus();
  };

  const handleEvaluate = () => {
    const trimmed = expr.trim();
    if (!trimmed) return;
    const val = evaluateSafeMath(trimmed, angleMode);
    if (val === null) {
      setHasError(true);
      setDisplayResult(ui.quickCalcError);
      return;
    }
    const formatted = formatQuickResult(val);
    setHasError(false);
    setDisplayResult(formatted);
    setHistory((prev) => [{ expr: trimmed, result: formatted }, ...prev].slice(0, 3));
    setExpr(String(val));
  };

  const handleCopyResult = async () => {
    const valueToCopy = hasError ? "" : livePreview ?? displayResult;
    if (!valueToCopy) return;
    try {
      await navigator.clipboard.writeText(valueToCopy.replace(/,/g, ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const sciKeys: { label: string; token: string }[] = [
    { label: "sin", token: "sin(" },
    { label: "cos", token: "cos(" },
    { label: "tan", token: "tan(" },
    { label: "√", token: "sqrt(" },
    { label: "log", token: "log(" },
    { label: "ln", token: "ln(" },
    { label: "x^y", token: "^" },
    { label: "π", token: "π" },
    { label: "e", token: "e" },
    { label: "(", token: "(" },
    { label: ")", token: ")" },
    { label: "%", token: "%" },
  ];

  const mainKeys: { label: string; action: () => void; style: string }[] = [
    { label: "7", action: () => appendToken("7"), style: "num" },
    { label: "8", action: () => appendToken("8"), style: "num" },
    { label: "9", action: () => appendToken("9"), style: "num" },
    { label: "÷", action: () => appendToken("÷"), style: "op" },
    { label: "4", action: () => appendToken("4"), style: "num" },
    { label: "5", action: () => appendToken("5"), style: "num" },
    { label: "6", action: () => appendToken("6"), style: "num" },
    { label: "×", action: () => appendToken("×"), style: "op" },
    { label: "1", action: () => appendToken("1"), style: "num" },
    { label: "2", action: () => appendToken("2"), style: "num" },
    { label: "3", action: () => appendToken("3"), style: "num" },
    { label: "−", action: () => appendToken("-"), style: "op" },
    { label: "0", action: () => appendToken("0"), style: "num" },
    { label: ".", action: () => appendToken("."), style: "num" },
    { label: "⌫", action: handleBackspace, style: "util" },
    { label: "+", action: () => appendToken("+"), style: "op" },
  ];

  const posClass = isRtl ? "bottom-5 left-5" : "bottom-5 right-5";

  return (
    <div dir={meta.dir} className={`fx-no-print fixed ${posClass} z-50 flex flex-col ${isRtl ? "items-start" : "items-end"} gap-3`}>
      {open && (
        <div
          role="dialog"
          aria-label={ui.quickCalcTitle}
          className="w-[292px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-[#0d1924]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#08111a]">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 text-amber-400 dark:bg-amber-500 dark:text-slate-950">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="2" width="16" height="20" rx="2.5" />
                  <path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h4M16 18h.01" />
                </svg>
              </span>
              <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                {ui.quickCalcTitle}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setAngleMode((m) => (m === "deg" ? "rad" : "deg"))}
                className="rounded-md border border-slate-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
              >
                {angleMode === "deg" ? ui.quickCalcDeg : ui.quickCalcRad}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={ui.quickCalcClose}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Display */}
          <div className="space-y-1.5 border-b border-slate-200 bg-slate-50/60 px-3.5 py-3 dark:border-slate-800 dark:bg-[#08111a]/70">
            <input
              ref={inputRef}
              type="text"
              dir="ltr"
              value={expr}
              onChange={(e) => {
                setHasError(false);
                setExpr(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleEvaluate();
                }
              }}
              placeholder="0"
              aria-label={ui.quickCalcTitle}
              className="w-full bg-transparent text-right font-mono text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none dark:text-slate-300 dark:placeholder:text-slate-500"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyResult}
                className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                  copied
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-slate-300 text-slate-600 hover:border-amber-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:border-amber-400 dark:hover:text-white"
                }`}
              >
                {copied ? ui.quickCalcCopied : ui.quickCalcCopy}
              </button>
              <div
                dir="ltr"
                className={`truncate font-mono text-xl font-bold tabular-nums ${
                  hasError ? "text-xs text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-amber-300"
                }`}
              >
                {hasError ? displayResult : livePreview ?? displayResult}
              </div>
            </div>
          </div>

          {/* Scientific keypad */}
          <div className="grid grid-cols-6 gap-1 border-b border-slate-100 bg-white px-2.5 pt-2.5 pb-2 dark:border-slate-800/70 dark:bg-[#0d1924]">
            {sciKeys.map((k) => (
              <button
                key={k.label}
                type="button"
                dir="ltr"
                onClick={() => appendToken(k.token)}
                className="rounded-md border border-slate-200 bg-slate-50 py-1.5 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-500/70 hover:bg-amber-50 hover:text-slate-900 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300 dark:hover:border-amber-400/60 dark:hover:bg-amber-500/10 dark:hover:text-amber-300"
              >
                {k.label}
              </button>
            ))}
          </div>

          {/* Main keypad */}
          <div className="grid grid-cols-4 gap-1.5 p-2.5" dir="ltr">
            {mainKeys.map((k) => {
              const cls =
                k.style === "op"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-800 hover:bg-amber-500/20 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
                  : k.style === "util"
                    ? "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
                    : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#08111a] dark:text-white dark:hover:bg-slate-800";
              return (
                <button
                  key={k.label}
                  type="button"
                  onClick={k.action}
                  className={`h-9 rounded-lg border font-mono text-sm font-semibold transition-colors active:scale-95 ${cls}`}
                >
                  {k.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleClear}
              className="col-span-2 h-9 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-500/20 active:scale-95 dark:text-rose-300"
            >
              {ui.quickCalcClear}
            </button>
            <button
              type="button"
              onClick={handleEvaluate}
              className="col-span-2 h-9 rounded-lg bg-slate-900 font-mono text-base font-bold text-white transition-colors hover:bg-slate-800 active:scale-95 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              =
            </button>
          </div>

          {/* Mini history */}
          {history.length > 0 ? (
            <div className="border-t border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]/70">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {ui.quickCalcHistory}
              </div>
              <div className="space-y-1">
                {history.map((item, idx) => (
                  <button
                    key={`${item.expr}-${idx}`}
                    type="button"
                    dir="ltr"
                    onClick={() => setExpr(item.result.replace(/,/g, ""))}
                    className="flex w-full items-center justify-between gap-2 rounded px-1 py-0.5 text-left font-mono text-[11px] hover:bg-slate-200/70 dark:hover:bg-slate-800/70"
                  >
                    <span className="truncate text-slate-500 dark:text-slate-400">{item.expr}</span>
                    <span className="shrink-0 font-semibold text-slate-900 dark:text-amber-300">
                      = {item.result}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="border-t border-slate-100 px-3 py-1.5 text-center text-[10px] text-slate-400 dark:border-slate-800/70 dark:text-slate-500">
              {ui.quickCalcHint}
            </div>
          )}
        </div>
      )}

      {/* Fixed corner trigger button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? ui.quickCalcClose : ui.quickCalcOpen}
        title={ui.quickCalcTitle}
        aria-expanded={open}
        className={`group flex h-12 w-12 items-center justify-center rounded-full border shadow-lg transition-all active:scale-95 ${
          open
            ? "border-amber-500 bg-slate-900 text-amber-400 dark:border-amber-400 dark:bg-amber-500 dark:text-slate-950"
            : "border-slate-300 bg-slate-900 text-amber-400 hover:scale-105 hover:bg-slate-800 dark:border-amber-400/50 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
        }`}
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="2.5" />
            <path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h4M16 18h.01" />
          </svg>
        )}
      </button>
    </div>
  );
}
