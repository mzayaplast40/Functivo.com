"use client";

import React from "react";
import { renderRtlBidi } from "@/lib/bidi";
import type { ValidationIssue } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";

export function DisclaimerBanner({
  copy,
  issues,
}: {
  copy: EcommerceLocaleBundle;
  issues: ValidationIssue[];
}) {
  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0a141f] dark:text-slate-300">
        {renderRtlBidi(copy.disclaimer)}
      </div>

      {issues.length > 0 && (
        <div className="space-y-1.5">
          {issues.map((issue, idx) => {
            const msg = copy.validationLabels[issue.code] ?? issue.code;
            const isErr = issue.severity === "error";
            return (
              <div
                key={`${issue.code}-${idx}`}
                role="alert"
                className={
                  isErr
                    ? "rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200"
                    : "rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200"
                }
              >
                {renderRtlBidi(msg)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
