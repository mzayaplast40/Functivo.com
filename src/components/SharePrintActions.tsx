"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";

interface SharePrintActionsProps {
  locale: LocaleCode;
  title: string;
  text?: string;
  sharePath?: string;
  getShareUrl?: () => string;
  printElementId?: string;
  shareLabel?: string;
  autoCopyOnOpen?: boolean;
  onCopied?: () => void;
  size?: "sm" | "md";
}

export function SharePrintActions({
  locale,
  title,
  text,
  sharePath,
  getShareUrl,
  printElementId,
  shareLabel,
  autoCopyOnOpen,
  onCopied,
  size = "md",
}: SharePrintActionsProps) {
  const [copied, setCopied] = useState(false);

  const resolveUrl = () => {
    if (getShareUrl) return getShareUrl();
    if (typeof window !== "undefined") {
      if (sharePath) return `${window.location.origin}${sharePath}`;
      return window.location.href;
    }
    return sharePath || "";
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShare = async () => {
    const url = resolveUrl();
    if (autoCopyOnOpen && url) {
      await copyLink(url);
    }
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: text || title, url });
        return;
      } catch {
        // user cancelled or unsupported — fall back to copy
      }
    }
    if (!autoCopyOnOpen && url) {
      await copyLink(url);
    }
  };

  const handlePrint = () => {
    if (typeof window === "undefined") return;
    if (printElementId) {
      const el = document.getElementById(printElementId);
      if (el) el.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    }
    window.print();
  };

  const padClass = size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs";
  const defaultShare = locale === "ar" ? "مشاركة" : locale === "ur" ? "شیئر کریں" : locale === "it" ? "Condividi" : locale === "bn" ? "শেয়ার" : locale === "id" ? "Bagikan" : "Share";
  const copiedText = locale === "ar" ? "تم النسخ ✓" : locale === "ur" ? "کاپی ہو گیا ✓" : locale === "it" ? "Copiato ✓" : locale === "bn" ? "কপি হয়েছে ✓" : locale === "id" ? "Disalin ✓" : "Copied ✓";
  const printText = locale === "ar" ? "طباعة" : locale === "ur" ? "پرنٹ" : locale === "it" ? "Stampa" : locale === "bn" ? "প্রিন্ট" : locale === "id" ? "Cetak" : "Print";

  return (
    <div className="fx-no-print inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={handleShare}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white ${padClass}`}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
        </svg>
        <span>{copied ? copiedText : shareLabel || defaultShare}</span>
      </button>

      {printElementId !== undefined && (
        <button
          type="button"
          onClick={handlePrint}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white ${padClass}`}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          <span>{printText}</span>
        </button>
      )}
    </div>
  );
}
