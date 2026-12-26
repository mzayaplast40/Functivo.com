"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { ADS_CONFIG, isAdsActive } from "@/config/adsConfig";

/**
 * Loads the official Google AdSense script ONLY when:
 * 1. ADS_CONFIG.ADS_ENABLED === true
 * 2. ADS_CONFIG.PUBLISHER_ID is a valid "ca-pub-..." identifier
 * 3. The current page is NOT running in embed mode (?embed=1)
 *
 * When disabled (default), renders null with zero network overhead.
 */
export function AdSenseScript() {
  const active = isAdsActive();
  const [isEmbed, setIsEmbed] = useState(false);

  useEffect(() => {
    if (!active) return;
    try {
      const params = new URLSearchParams(window.location.search);
      setIsEmbed(params.get("embed") === "1");
    } catch {
      setIsEmbed(false);
    }
  }, [active]);

  if (!active || isEmbed) {
    return null;
  }

  return (
    <Script
      id="functivo-adsense-script"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        ADS_CONFIG.PUBLISHER_ID.trim()
      )}`}
    />
  );
}
