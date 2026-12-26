"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ADS_CONFIG,
  getAdDisclosureLabel,
  getAdSlotId,
  isAdsActive,
  type AdSlotName,
} from "@/config/adsConfig";
import { LOCALES, type LocaleCode } from "@/i18n/translations";

export type AdSlotFormat = "horizontal" | "rectangle" | "in-article" | "auto";

interface AdSlotProps {
  slotName: AdSlotName;
  format?: AdSlotFormat;
  locale: LocaleCode;
  className?: string;
}

const MIN_HEIGHT_CLASSES: Record<AdSlotFormat, string> = {
  horizontal: "min-h-[90px]",
  rectangle: "min-h-[250px]",
  "in-article": "min-h-[120px]",
  auto: "min-h-[100px]",
};

const ADSENSE_FORMAT: Record<AdSlotFormat, string> = {
  horizontal: "horizontal",
  rectangle: "rectangle",
  "in-article": "fluid",
  auto: "auto",
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Smart CLS-safe AdSlot component.
 * Returns null immediately (zero DOM, zero whitespace, zero CLS) when:
 * - ADS_CONFIG.ADS_ENABLED is false
 * - PUBLISHER_ID or slot ID is empty/invalid
 * - Current page is in embed mode (?embed=1)
 * Automatically hidden in print (@media print) via `fx-no-print`.
 */
export function AdSlot({
  slotName,
  format = "auto",
  locale,
  className = "",
}: AdSlotProps) {
  const active = isAdsActive();
  const slotId = getAdSlotId(slotName);
  const [isEmbed, setIsEmbed] = useState(false);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!active || !slotId) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("embed") === "1") {
        setIsEmbed(true);
        return;
      }
    } catch {
      // ignore
    }

    if (pushedRef.current) return;
    pushedRef.current = true;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // AdSense script blocked or not yet ready
    }
  }, [active, slotId]);

  if (!active || !slotId || isEmbed) {
    return null;
  }

  const label = getAdDisclosureLabel(locale);
  const dir = LOCALES[locale]?.dir || "ltr";

  return (
    <aside
      dir={dir}
      aria-label={label}
      data-ad-slot={slotName}
      className={`fx-no-print my-6 w-full rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 text-center dark:border-slate-800/80 dark:bg-[#0b1520]/70 ${className}`}
    >
      <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {label}
      </div>
      <div className={`w-full overflow-hidden ${MIN_HEIGHT_CLASSES[format]}`}>
        <ins
          className="adsbygoogle block w-full"
          data-ad-client={ADS_CONFIG.PUBLISHER_ID.trim()}
          data-ad-slot={slotId}
          data-ad-format={ADSENSE_FORMAT[format]}
          data-ad-layout={format === "in-article" ? "in-article" : undefined}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
