"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_CODES, type LocaleCode } from "@/i18n/translations";
import { getPwaUiStrings } from "@/i18n/pwa-ui";

function detectLocale(pathname: string | null): LocaleCode {
  if (!pathname) return "en";
  const seg = pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  if (seg && (LOCALE_CODES as readonly string[]).includes(seg)) {
    return seg as LocaleCode;
  }
  return "en";
}

export function PwaRuntime() {
  const pathname = usePathname();
  const locale = useMemo(() => detectLocale(pathname), [pathname]);
  const ui = useMemo(() => getPwaUiStrings(locale), [locale]);
  const meta = LOCALES[locale];
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateStatus = () => setIsOffline(!navigator.onLine);
    updateStatus();
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {
          // Service worker registration optional on unsupported/restricted origins
        });
    }

    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      dir={meta.dir}
      role="status"
      aria-live="polite"
      className="fx-no-print fixed bottom-5 start-5 z-50 flex items-center gap-2 rounded-full border border-amber-500/40 bg-slate-900/95 px-3.5 py-1.5 text-[11px] font-medium text-amber-300 shadow-lg backdrop-blur-sm dark:border-amber-400/50"
    >
      <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
      <span>{ui.offlineBanner}</span>
    </div>
  );
}
