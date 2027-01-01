"use client";

import React from "react";
import { renderRtlBidi } from "@/lib/bidi";
import type { EcommerceInsight, InsightSeverity } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";

function formatTemplate(
  template: string,
  params: Record<string, string | number>
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key: string) =>
    key in params ? String(params[key]) : `{${key}}`
  );
}

const SEVERITY_STYLES: Record<InsightSeverity, string> = {
  critical:
    "border-rose-300 bg-rose-50/80 text-rose-950 dark:border-rose-500/40 dark:bg-rose-950/25 dark:text-rose-100",
  warn:
    "border-amber-300 bg-amber-50/80 text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/25 dark:text-amber-100",
  positive:
    "border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-950/25 dark:text-emerald-100",
  info:
    "border-sky-300 bg-sky-50/80 text-sky-950 dark:border-sky-500/40 dark:bg-sky-950/25 dark:text-sky-100",
};

export function InsightsPanel({
  insights,
  copy,
}: {
  insights: EcommerceInsight[];
  copy: EcommerceLocaleBundle;
}) {
  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
        {renderRtlBidi(copy.insightsHeading)}
      </h2>

      {insights.length === 0 ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/20 dark:text-emerald-200">
          {renderRtlBidi(copy.insightsEmpty)}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights.map((ins, i) => {
            const tpl = copy.insightTemplates[ins.id];
            const body = formatTemplate(tpl.body, ins.params);
            return (
              <div
                key={`${ins.id}-${i}`}
                className={`space-y-1 rounded-xl border p-3.5 ${SEVERITY_STYLES[ins.severity]}`}
              >
                <div className="text-xs font-extrabold">{renderRtlBidi(tpl.title)}</div>
                <p className="text-xs leading-relaxed opacity-90">{renderRtlBidi(body)}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
