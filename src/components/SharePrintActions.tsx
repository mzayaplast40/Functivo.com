"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { LocaleCode } from "@/i18n/translations";

interface SharePrintLabels {
  print: string;
  share: string;
  copyLink: string;
  copied: string;
  close: string;
  shareHeading: string;
}

const LABELS_BY_LOCALE: Record<LocaleCode, SharePrintLabels> = {
  en: { print: "Print result", share: "Share result", copyLink: "Copy link", copied: "Link copied", close: "Close", shareHeading: "Share on social media" },
  ar: { print: "طباعة النتيجة", share: "مشاركة النتيجة", copyLink: "نسخ الرابط", copied: "تم نسخ الرابط", close: "إغلاق", shareHeading: "مشاركة عبر التواصل الاجتماعي" },
  es: { print: "Imprimir", share: "Compartir", copyLink: "Copiar enlace", copied: "Enlace copiado", close: "Cerrar", shareHeading: "Compartir en redes" },
  fr: { print: "Imprimer", share: "Partager", copyLink: "Copier le lien", copied: "Lien copié", close: "Fermer", shareHeading: "Partager sur les réseaux" },
  de: { print: "Drucken", share: "Teilen", copyLink: "Link kopieren", copied: "Link kopiert", close: "Schließen", shareHeading: "In sozialen Medien teilen" },
  pt: { print: "Imprimir", share: "Compartilhar", copyLink: "Copiar link", copied: "Link copiado", close: "Fechar", shareHeading: "Compartilhar nas redes" },
  "pt-pt": { print: "Imprimir", share: "Partilhar", copyLink: "Copiar ligação", copied: "Ligação copiada", close: "Fechar", shareHeading: "Partilhar nas redes" },
  tr: { print: "Yazdır", share: "Paylaş", copyLink: "Bağlantıyı kopyala", copied: "Kopyalandı", close: "Kapat", shareHeading: "Sosyal medyada paylaş" },
  zh: { print: "打印结果", share: "分享结果", copyLink: "复制链接", copied: "已复制链接", close: "关闭", shareHeading: "分享至社交媒体" },
  ru: { print: "Печать", share: "Поделиться", copyLink: "Копировать ссылку", copied: "Скопировано", close: "Закрыть", shareHeading: "Поделиться в соцсетях" },
  hi: { print: "प्रिंट करें", share: "शेयर करें", copyLink: "लिंक कॉपी करें", copied: "लिंक कॉपी हुआ", close: "बंद करें", shareHeading: "सोशल मीडिया पर शेयर करें" },
  ja: { print: "印刷する", share: "共有する", copyLink: "リンクをコピー", copied: "コピーしました", close: "閉じる", shareHeading: "SNSで共有" },
};

export interface SharePrintActionsProps {
  locale: LocaleCode;
  title: string;
  text?: string;
  /** Optional relative path (e.g. `/ar/puzzles/xyz`) or full URL resolver */
  sharePath?: string;
  getShareUrl?: () => string;
  /** Optional selector/element ref id to isolate when printing a card from a grid */
  printElementId?: string;
  size?: "sm" | "md";
  /** Optional text label to display on the unified Share button */
  shareLabel?: string;
  /** Copy the direct share URL automatically as soon as the unified Share button is clicked */
  autoCopyOnOpen?: boolean;
  /** Callback invoked when the share URL is copied */
  onCopied?: () => void;
}

function buildAbsoluteUrl(sharePath?: string, getShareUrl?: () => string): string {
  if (typeof window === "undefined") return sharePath || "";
  if (getShareUrl) {
    try {
      return getShareUrl();
    } catch {
      return window.location.href;
    }
  }
  if (sharePath) {
    if (/^https?:\/\//.test(sharePath)) return sharePath;
    return `${window.location.origin}${sharePath.startsWith("/") ? sharePath : `/${sharePath}`}`;
  }
  return window.location.href;
}

export function triggerScopedPrint(elementId?: string) {
  if (typeof window === "undefined") return;
  if (!elementId) {
    window.print();
    return;
  }
  const el = document.getElementById(elementId);
  if (!el) {
    window.print();
    return;
  }

  const cleanup = () => {
    el.removeAttribute("data-print-target");
    document.body.classList.remove("fx-printing-card");
  };

  // Clear any stale target markers first
  document.querySelectorAll("[data-print-target='true']").forEach((node) => {
    node.removeAttribute("data-print-target");
  });
  el.setAttribute("data-print-target", "true");
  document.body.classList.add("fx-printing-card");

  const onAfterPrint = () => {
    cleanup();
    window.removeEventListener("afterprint", onAfterPrint);
  };
  window.addEventListener("afterprint", onAfterPrint);

  requestAnimationFrame(() => {
    window.print();
    setTimeout(() => {
      cleanup();
      window.removeEventListener("afterprint", onAfterPrint);
    }, 1200);
  });
}

export function SharePrintActions({
  locale,
  title,
  text,
  sharePath,
  getShareUrl,
  printElementId,
  size = "md",
  shareLabel,
  autoCopyOnOpen = false,
  onCopied,
}: SharePrintActionsProps) {
  const labels = LABELS_BY_LOCALE[locale] || LABELS_BY_LOCALE.en;
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleOpenShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = buildAbsoluteUrl(sharePath, getShareUrl);
    setShareUrl(url);
    setCopied(false);
    setOpen(true);
    if (autoCopyOnOpen && url) {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        onCopied?.();
      } catch {
        // ignore clipboard denial
      }
    }
  };

  const handlePrint = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    triggerScopedPrint(printElementId);
  };

  const handleCopy = async () => {
    const targetUrl = shareUrl || buildAbsoluteUrl(sharePath, getShareUrl);
    try {
      await navigator.clipboard.writeText(
        autoCopyOnOpen ? targetUrl : text ? `${title} — ${text}\n${targetUrl}` : targetUrl
      );
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const combinedText = text ? `${title} — ${text}` : title;
  const encUrl = encodeURIComponent(shareUrl);
  const encText = encodeURIComponent(combinedText);
  const encFull = encodeURIComponent(`${combinedText}\n${shareUrl}`);
  const encTitle = encodeURIComponent(title);

  const socials = [
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: `https://wa.me/?text=${encFull}`,
      bg: "bg-[#25D366] text-white hover:bg-[#1fb857]",
      angleDeg: -90,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 11.7a8.5 8.5 0 01-12.6 7.4L3.5 20.5l1.4-4.2a8.5 8.5 0 1115.6-4.6z" />
          <path d="M9.5 8.8c.2-.4.5-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.4.5c-.1.1-.1.3 0 .5.4.7 1.2 1.5 2 1.9.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.2.1.4.3.4.5s-.1.9-.5 1.3c-.4.4-1.2.6-2 .3-1.4-.4-3.1-1.5-4.3-2.9-1-1.2-1.7-2.6-1.8-3.6 0-.5.2-1 .5-1.3z" />
        </svg>
      ),
    },
    {
      id: "x",
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`,
      bg: "bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
      angleDeg: -30,
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      id: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`,
      bg: "bg-[#1877F2] text-white hover:bg-[#1466d1]",
      angleDeg: 30,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
          <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V21h3.4z" />
        </svg>
      ),
    },
    {
      id: "telegram",
      label: "Telegram",
      href: `https://t.me/share/url?url=${encUrl}&text=${encText}`,
      bg: "bg-[#229ED9] text-white hover:bg-[#1a8bc1]",
      angleDeg: 90,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 4L3.5 10.8c-.7.3-.7 1.3 0 1.6l4.6 1.5 1.8 5.4c.2.7 1.1.9 1.6.3l2.6-2.8 4.4 3.2c.6.4 1.5.1 1.7-.6L22 5.2c.2-.9-.5-1.5-1-1.2z" />
          <path d="M8.1 13.9L19.5 6.8" />
        </svg>
      ),
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`,
      bg: "bg-[#0A66C2] text-white hover:bg-[#0854a0]",
      angleDeg: 150,
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M6.94 8.5H3.56V19h3.38V8.5zM5.25 3.5a1.96 1.96 0 100 3.92 1.96 1.96 0 000-3.92zM20.44 12.88c0-3.13-1.67-4.59-3.9-4.59-1.8 0-2.6.99-3.05 1.68V8.5h-3.38c.04.96 0 10.5 0 10.5h3.38v-5.86c0-.31.02-.63.12-.85.25-.63.82-1.28 1.78-1.28 1.26 0 1.76.96 1.76 2.36V19h3.38l-.09-6.12z" />
        </svg>
      ),
    },
    {
      id: "email",
      label: "Email",
      href: `mailto:?subject=${encTitle}&body=${encFull}`,
      bg: "bg-amber-600 text-white hover:bg-amber-500",
      angleDeg: 210,
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5.5" width="18" height="13" rx="2.2" />
          <path d="M3.5 6.8L12 13l8.5-6.2" />
        </svg>
      ),
    },
  ];

  const btnSize = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const iconSize = size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]";
  const radiusPx = 98;

  return (
    <div className="fx-no-print inline-flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={handlePrint}
        title={labels.print}
        aria-label={labels.print}
        className={`inline-flex ${btnSize} items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition-all hover:border-slate-900 hover:bg-slate-900 hover:text-white active:scale-95 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-500 dark:hover:text-slate-950`}
      >
        <svg
          viewBox="0 0 24 24"
          className={iconSize}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9V3.8a.8.8 0 01.8-.8h10.4a.8.8 0 01.8.8V9" />
          <path d="M6 17H4.8A1.8 1.8 0 013 15.2v-4.4A1.8 1.8 0 014.8 9h14.4A1.8 1.8 0 0121 10.8v4.4a1.8 1.8 0 01-1.8 1.8H18" />
          <rect x="6" y="13.5" width="12" height="7.5" rx="1" />
        </svg>
      </button>

      <button
        type="button"
        onClick={handleOpenShare}
        title={shareLabel || labels.share}
        aria-label={shareLabel || labels.share}
        aria-expanded={open}
        className={
          shareLabel
            ? "inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 active:scale-95 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
            : `inline-flex ${btnSize} items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition-all hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 active:scale-95 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950`
        }
      >
        <svg
          viewBox="0 0 24 24"
          className={shareLabel ? "h-4 w-4 shrink-0" : iconSize}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="18" cy="5.5" r="2.8" />
          <circle cx="6" cy="12" r="2.8" />
          <circle cx="18" cy="18.5" r="2.8" />
          <path d="M8.5 10.6l7-3.7M8.5 13.4l7 3.7" />
        </svg>
        {shareLabel && <span>{shareLabel}</span>}
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={labels.shareHeading}
            className="fx-no-print fx-radial-backdrop fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <div
              className="flex flex-col items-center gap-5"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Circular Radial Orbit Ring */}
              <div className="fx-radial-ring relative flex h-[268px] w-[268px] items-center justify-center rounded-full border border-white/25 bg-white/95 shadow-2xl dark:border-slate-700/80 dark:bg-[#0d1924]/95">
                {/* Subtle orbital guide ring */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute h-[196px] w-[196px] rounded-full border border-dashed border-slate-300/80 dark:border-slate-700/80"
                />

                {/* Central Hub: Copy Link */}
                <button
                  type="button"
                  onClick={handleCopy}
                  title={labels.copyLink}
                  aria-label={labels.copyLink}
                  className={`relative z-10 flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-full border-2 shadow-lg transition-all active:scale-95 ${
                    copied
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-amber-500 bg-slate-900 text-amber-400 hover:scale-105 dark:bg-amber-500 dark:text-slate-950"
                  }`}
                >
                  {copied ? (
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 13a4.5 4.5 0 006.4 0l2.4-2.4a4.5 4.5 0 00-6.4-6.4L11 5.6" />
                      <path d="M14 11a4.5 4.5 0 00-6.4 0L5.2 13.4a4.5 4.5 0 006.4 6.4L13 18.4" />
                    </svg>
                  )}
                  <span className="text-[9px] font-bold leading-none">
                    {copied ? "OK" : "URL"}
                  </span>
                </button>

                {/* 6 Social Media Icons Orbiting in a Smooth Circle */}
                {socials.map((item, idx) => {
                  const rad = (item.angleDeg * Math.PI) / 180;
                  const x = Math.round(Math.cos(rad) * radiusPx);
                  const y = Math.round(Math.sin(rad) * radiusPx);
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={item.label}
                      aria-label={item.label}
                      style={{
                        transform: `translate(${x}px, ${y}px)`,
                        animationDelay: `${idx * 40}ms`,
                      }}
                      className={`fx-radial-item absolute flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-transform duration-150 hover:scale-115 active:scale-95 ${item.bg}`}
                    >
                      {item.icon}
                    </a>
                  );
                })}
              </div>

              {/* Caption + Status + Close */}
              <div className="flex max-w-xs flex-col items-center gap-2 rounded-2xl border border-white/20 bg-white/95 px-4 py-3 text-center shadow-xl dark:border-slate-700/80 dark:bg-[#0d1924]/95">
                <div className="line-clamp-1 text-xs font-semibold text-slate-900 dark:text-white">
                  {title}
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`font-semibold hover:underline ${
                      copied ? "text-emerald-600 dark:text-emerald-400" : "text-sky-700 dark:text-amber-400"
                    }`}
                  >
                    {copied ? labels.copied : labels.copyLink}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    {labels.close}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
