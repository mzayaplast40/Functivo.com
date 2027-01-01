import React from "react";
import { renderRtlBidi } from "@/lib/bidi";

interface HowToUseProps {
  heading: string;
  steps: readonly string[];
  exampleLabel: string;
  exampleText: string;
  formulaLabel?: string;
  formulaText?: string;
}

export function HowToUse({
  heading,
  steps,
  exampleLabel,
  exampleText,
  formulaLabel,
  formulaText,
}: HowToUseProps) {
  return (
    <section className="fx-no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]">
      <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
        {renderRtlBidi(heading)}
      </h2>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step, idx) => (
          <li
            key={step}
            className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800/80 dark:bg-[#08111a]/75 dark:text-slate-200"
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              {idx + 1}
            </span>
            <span>{renderRtlBidi(step)}</span>
          </li>
        ))}
      </ol>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs">
          <div className="font-bold text-emerald-800 dark:text-emerald-300">
            {renderRtlBidi(exampleLabel)}
          </div>
          <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">
            {renderRtlBidi(exampleText)}
          </p>
        </div>
        {formulaLabel && formulaText && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
            <div className="font-bold text-slate-800 dark:text-slate-200">
              {renderRtlBidi(formulaLabel)}
            </div>
            <p className="mt-1 font-mono text-[11px] text-amber-700 dark:text-amber-300">
              <bdi dir="ltr">{formulaText}</bdi>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
