"use client";

import React, { useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getPhase3UiStrings } from "@/i18n/phase3-ui";

interface EmbedCustomizerModalProps {
  calcSlug: string;
  calcTitle: string;
  locale: LocaleCode;
  onClose: () => void;
  onCopied?: (message: string) => void;
}

const ACCENT_PRESETS = [
  { label: "Amber", hex: "#F59E0B" },
  { label: "Emerald", hex: "#10B981" },
  { label: "Sky", hex: "#0EA5E9" },
  { label: "Indigo", hex: "#6366F1" },
  { label: "Rose", hex: "#F43F5E" },
  { label: "Slate", hex: "#334155" },
];

export function EmbedCustomizerModal({
  calcSlug,
  calcTitle,
  locale,
  onClose,
  onCopied,
}: EmbedCustomizerModalProps) {
  const ui = useMemo(() => getPhase3UiStrings(locale), [locale]);
  const meta = LOCALES[locale];

  const [theme, setTheme] = useState<"auto" | "light" | "dark">("auto");
  const [accent, setAccent] = useState("#F59E0B");
  const [showDesc, setShowDesc] = useState(true);
  const [height, setHeight] = useState(680);
  const [copied, setCopied] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://functivo.app";

  const embedPath = useMemo(() => {
    const params = new URLSearchParams();
    params.set("embed", "1");
    params.set("theme", theme);
    if (/^#[0-9a-fA-F]{6}$/.test(accent)) {
      params.set("accent", accent.toUpperCase());
    }
    params.set("showDesc", showDesc ? "1" : "0");
    return `/${locale}/calculators/${calcSlug}?${params.toString()}`;
  }, [locale, calcSlug, theme, accent, showDesc]);

  const fullEmbedUrl = `${origin}${embedPath}`;
  const fullCanonicalUrl = `${origin}/${locale}/calculators/${calcSlug}`;

  const safeTitle = calcTitle.replace(/["<>]/g, "");
  const iframeSnippet = `<iframe src="${fullEmbedUrl}" title="${safeTitle}" width="100%" height="${height}" style="border:0;border-radius:14px;overflow:hidden;" loading="lazy"></iframe>\n<p style="margin:6px 0 0;font-size:12px;text-align:center;">Powered by <a href="${fullCanonicalUrl}" target="_blank" rel="noopener noreferrer" style="color:${accent};font-weight:600;text-decoration:none;">Functivo</a></p>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(iframeSnippet);
      setCopied(true);
      onCopied?.(ui.embedCopiedToast);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      dir={meta.dir}
      role="dialog"
      aria-modal="true"
      aria-label={ui.embedModalTitle}
      onClick={onClose}
      className="fx-no-print fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0d1924]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{ui.embedModalTitle}</h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{ui.embedModalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.embedClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {ui.embedThemeLabel}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "auto", label: ui.embedThemeAuto },
                    { id: "light", label: ui.embedThemeLight },
                    { id: "dark", label: ui.embedThemeDark },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      theme === opt.id
                        ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {ui.embedAccentLabel}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    title={preset.label}
                    aria-label={preset.label}
                    onClick={() => setAccent(preset.hex)}
                    className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-105 ${
                      accent.toUpperCase() === preset.hex
                        ? "border-slate-900 ring-2 ring-amber-400/50 dark:border-white"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                ))}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-mono text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200">
                  <input
                    type="color"
                    value={accent}
                    onChange={(e) => setAccent(e.target.value)}
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span dir="ltr">{accent.toUpperCase()}</span>
                </label>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                <label htmlFor="fx-embed-height">{ui.embedHeightLabel}</label>
                <span dir="ltr" className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
                  {height}px
                </span>
              </div>
              <input
                id="fx-embed-height"
                type="range"
                min={520}
                max={960}
                step={20}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-800 dark:border-slate-700/80 dark:bg-[#08111a] dark:text-slate-200">
              <input
                type="checkbox"
                checked={showDesc}
                onChange={(e) => setShowDesc(e.target.checked)}
                className="h-4 w-4 rounded accent-amber-500"
              />
              <span>{ui.embedShowDescLabel}</span>
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {ui.embedCodeLabel}
              </label>
              <textarea
                dir="ltr"
                readOnly
                rows={4}
                value={iframeSnippet}
                onClick={(e) => e.currentTarget.select()}
                className="w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-amber-200"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {copied ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
                <span>{copied ? ui.embedCopiedToast : ui.embedCopyBtn}</span>
              </button>
            </div>
          </div>

          {/* Live Preview */}
          <div className="flex flex-col lg:col-span-7">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>{ui.embedPreviewLabel}</span>
              <span dir="ltr" className="font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
                theme={theme} · accent={accent.toUpperCase()}
              </span>
            </div>
            <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-[#08111a]">
              <iframe
                key={embedPath}
                src={embedPath}
                title={safeTitle}
                loading="lazy"
                className="h-[360px] w-full border-0 lg:h-[420px]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
