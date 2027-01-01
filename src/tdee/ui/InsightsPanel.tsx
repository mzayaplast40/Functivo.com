"use client";

import React from "react";
import { renderRtlBidi } from "@/lib/bidi";
import type { TdeeInsight } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";

function interpolate(template: string, metrics: Record<string, string | number>): string {
  let out = template;
  for (const [k, v] of Object.entries(metrics)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

export function InsightsPanel({
  insights,
  copy,
}: {
  insights: TdeeInsight[];
  copy: TdeeLocaleBundle;
}) {
  const styles = {
    danger:
      "border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700/60 dark:bg-rose-950/40 dark:text-rose-100",
    warn: "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-600/60 dark:bg-amber-950/40 dark:text-amber-100",
    success:
      "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-100",
    info: "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-700/60 dark:bg-sky-950/40 dark:text-sky-100",
  };
  const icons = {
    danger: "⚠",
    warn: "▲",
    success: "✓",
    info: "ℹ",
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
        {renderRtlBidi(copy.insightsHeading)}
      </h2>

      {insights.length === 0 ? (
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {renderRtlBidi(copy.insightsEmpty)}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights.map((item) => {
            const tpl = copy.insightTemplates[item.id];
            if (!tpl) return null;
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 text-xs ${styles[item.severity]}`}
              >
                <div className="flex items-center gap-2 font-bold">
                  <span aria-hidden="true">{icons[item.severity]}</span>
                  <span>{renderRtlBidi(tpl.title)}</span>
                </div>
                <p className="mt-1 leading-relaxed opacity-90">
                  {renderRtlBidi(interpolate(tpl.body, item.metrics))}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
