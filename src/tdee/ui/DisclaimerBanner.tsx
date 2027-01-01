"use client";

import React from "react";
import { renderRtlBidi } from "@/lib/bidi";
import type { ValidationIssue } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";

export function DisclaimerBanner({
  copy,
  issues,
  isHardBlocked,
  medicalConditionActive,
}: {
  copy: TdeeLocaleBundle;
  issues: ValidationIssue[];
  isHardBlocked: boolean;
  medicalConditionActive: boolean;
}) {
  const blockIssues = issues.filter((i) => i.severity === "block");
  const softIssues = issues.filter((i) => i.severity !== "block");

  return (
    <div className="space-y-3">
      {/* Persistent localized educational disclaimer */}
      <div
        role="note"
        className="rounded-xl border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/25 dark:text-amber-200"
      >
        <span className="font-bold">ℹ </span>
        {renderRtlBidi(copy.disclaimer)}
      </div>

      {/* Medical condition advisory note */}
      {medicalConditionActive && !isHardBlocked && (
        <div
          role="status"
          className="rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs text-sky-900 dark:border-sky-700/50 dark:bg-sky-950/40 dark:text-sky-200"
        >
          <span className="font-bold">⚕ </span>
          {renderRtlBidi(copy.condMedicalNote)}
        </div>
      )}

      {/* Hard Clinical Block Alert */}
      {isHardBlocked && (
        <div
          role="alert"
          className="space-y-2 rounded-2xl border-2 border-rose-400 bg-rose-50 p-5 text-rose-950 dark:border-rose-500/70 dark:bg-rose-950/50 dark:text-rose-100"
        >
          <div className="flex items-center gap-2 text-base font-extrabold">
            <span aria-hidden="true">⚠</span>
            <span>{renderRtlBidi(copy.hardBlockTitle)}</span>
          </div>
          <p className="text-sm">{renderRtlBidi(copy.hardBlockBody)}</p>
          <ul className="list-disc space-y-1 ps-5 text-xs">
            {blockIssues.map((iss) => (
              <li key={iss.code}>
                {renderRtlBidi(
                  copy.hardBlockReasons[
                    iss.code as keyof TdeeLocaleBundle["hardBlockReasons"]
                  ] ?? iss.code
                )}
              </li>
            ))}
          </ul>
          <p className="text-xs font-semibold">{renderRtlBidi(copy.hardBlockGuidance)}</p>
        </div>
      )}

      {/* Soft warnings */}
      {!isHardBlocked && softIssues.length > 0 && (
        <div className="flex flex-wrap gap-2" role="status" aria-live="polite">
          {softIssues.map((iss) => (
            <div
              key={iss.code}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-950 dark:border-amber-600/50 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <span aria-hidden="true">▲</span>
              <span>{renderRtlBidi(copy.validationLabels[iss.code] ?? iss.code)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
