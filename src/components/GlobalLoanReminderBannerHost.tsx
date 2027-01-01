"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { LocaleCode } from "@/i18n/translations";

const STORAGE_KEY = "functivo.loanPlans.v1";
const CHANGE_EVENT = "functivo:loan-plans-change";

const LazyLoanReminderBanner = dynamic(
  () => import("@/loan/reminders/banner").then((m) => m.LoanReminderBanner),
  { ssr: false }
);

function hasStoredPlans(): boolean {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw.length < 10) return false;
    const parsed = JSON.parse(raw) as { plans?: unknown };
    return Array.isArray(parsed?.plans) && parsed.plans.length > 0;
  } catch {
    return false;
  }
}

/**
 * Zero-overhead, zero-layout-shift host mounted in the shared SiteHeader shell.
 * Only imports the LoanReminderBanner chunk when saved plans actually exist in localStorage.
 */
export function GlobalLoanReminderBannerHost({ locale }: { locale: LocaleCode }) {
  const pathname = usePathname() || "";
  const [shouldMount, setShouldMount] = useState(false);

  // Skip on the loan simulator page itself, which already renders LoanReminderBanner directly with onOpenPlan
  const isOnLoanPage = pathname.includes("/calculators/enterprise-loan-amortization-apr-simulator");

  useEffect(() => {
    const sync = () => setShouldMount(!isOnLoanPage && hasStoredPlans());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, [isOnLoanPage]);

  if (!shouldMount || isOnLoanPage) return null;
  return <LazyLoanReminderBanner locale={locale} />;
}
