"use client";

import React, { useState } from "react";

interface ShareButtonProps {
  label: string;
  copiedLabel: string;
  shareTitle: string;
  getShareUrl?: () => string;
  shareText?: string;
}

export function ShareButton({
  label,
  copiedLabel,
  shareTitle,
  getShareUrl,
  shareText,
}: ShareButtonProps) {
  const [status, setStatus] = useState<"idle" | "done">("idle");

  const handleShare = async () => {
    const url = getShareUrl ? getShareUrl() : window.location.href;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: shareTitle, text: shareText || shareTitle, url });
        setStatus("done");
      } else if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setStatus("done");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setStatus("done");
      } catch {
        // ignore cancelled shares
      }
    }
    window.setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
      </svg>
      <span>{status === "done" ? copiedLabel : label}</span>
    </button>
  );
}
