"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_CODES, type LocaleCode } from "@/i18n/translations";

const SCROLL_TOP_LABELS: Record<LocaleCode, string> = {
  en: "Back to top",
  ar: "العودة إلى أعلى الصفحة",
  es: "Volver arriba",
  fr: "Haut de page",
  de: "Nach oben",
  pt: "Voltar ao topo",
  "pt-pt": "Voltar ao topo",
  tr: "Yukarı çık",
  zh: "返回顶部",
  ru: "Наверх",
  hi: "ऊपर जाएं",
  ja: "トップへ戻る",
  ko: "맨 위로 이동",
  it: "Torna su",
  bn: "উপরে ফিরে যান",
  id: "Kembali ke atas",
};

function detectLocaleFromPath(pathname: string | null): LocaleCode {
  if (!pathname) return "en";
  const seg = pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  if (seg && (LOCALE_CODES as readonly string[]).includes(seg)) {
    return seg as LocaleCode;
  }
  return "en";
}

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ScrollToTopButton() {
  const pathname = usePathname();
  const locale = useMemo(() => detectLocaleFromPath(pathname), [pathname]);
  const isRtl = LOCALES[locale].dir === "rtl";
  const label = SCROLL_TOP_LABELS[locale];
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const scrollable =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;

      setVisible(scrollTop >= 300);
      setProgress(ratio);
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [pathname]);

  const handleScrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <button
      type="button"
      onClick={handleScrollToTop}
      aria-label={label}
      title={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-visible={visible ? "true" : "false"}
      className={`fx-scroll-top-btn fx-no-print fixed bottom-5 z-50 ${
        isRtl ? "right-5" : "left-5"
      }`}
    >
      <svg
        viewBox="0 0 44 44"
        width="44"
        height="44"
        aria-hidden="true"
        className="fx-scroll-top-ring"
      >
        <circle
          cx="22"
          cy="22"
          r={RING_RADIUS}
          fill="none"
          stroke="rgba(16, 185, 129, 0.22)"
          strokeWidth="2.4"
        />
        <circle
          cx="22"
          cy="22"
          r={RING_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="fx-scroll-top-progress"
        />
      </svg>

      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="fx-scroll-top-arrow"
      >
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
