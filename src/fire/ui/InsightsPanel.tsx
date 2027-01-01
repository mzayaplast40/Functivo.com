"use client";

import React from "react";
import type { GeneratedInsight } from "../engine/insights";
import type { FireLocaleBundle } from "../i18n/types";
import { formatFullCurrency } from "../charts/svg";

interface InsightsPanelProps {
  insights: readonly GeneratedInsight[];
  currency: string;
  intlTag: string;
  copy: FireLocaleBundle;
}

const TONE_CLASS: Record<GeneratedInsight["tone"], string> = {
  emerald: "border-emerald-400/40 bg-emerald-500/5 text-emerald-900 dark:text-emerald-200",
  amber: "border-amber-400/40 bg-amber-500/5 text-amber-900 dark:text-amber-200",
  sky: "border-sky-400/40 bg-sky-500/5 text-sky-900 dark:text-sky-200",
  rose: "border-rose-400/40 bg-rose-500/5 text-rose-900 dark:text-rose-200",
};

function interpolate(template: string, params: Record<string, string | number>, currency: string, intlTag: string): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const val = params[key];
    if (val === undefined) return "";
    if ((key === "diff" && typeof val === "number" && Math.abs(val) > 100) || key === "extra" || key === "p10" || key === "p90") {
      return formatFullCurrency(Number(val), currency, intlTag);
    }
    return String(val);
  });
}

export function InsightsPanel({ insights, currency, intlTag, copy }: InsightsPanelProps) {
  return (
    <div className="space-y-2.5">
      {insights.map((ins) => {
        const tmpl = copy.insights[ins.id] ?? ins.id;
        const text = interpolate(tmpl, ins.params, currency, intlTag);
        return (
          <div key={ins.id} className={`rounded-xl border p-3.5 text-xs leading-relaxed ${TONE_CLASS[ins.tone]}`}>
            {text}
          </div>
        );
      })}
    </div>
  );
}
