import React from "react";
import type { ViralFaqItem } from "@/i18n/viral/types";
import { renderRtlBidi } from "@/lib/bidi";

interface FaqAccordionProps {
  heading: string;
  items: readonly ViralFaqItem[];
}

export function FaqAccordion({ heading, items }: FaqAccordionProps) {
  return (
    <section className="fx-no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]">
      <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
        {renderRtlBidi(heading)}
      </h2>
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {items.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="group py-3.5 first:pt-0 last:pb-0"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-900 transition-colors hover:text-amber-700 dark:text-white dark:hover:text-amber-300">
              <span>{renderRtlBidi(item.q)}</span>
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {renderRtlBidi(item.a)}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
