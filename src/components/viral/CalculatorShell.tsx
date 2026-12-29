import React from "react";

interface CalculatorShellProps {
  badge?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  inputsPanel: React.ReactNode;
  resultsPanel: React.ReactNode;
  footerSlot?: React.ReactNode;
  dir?: "ltr" | "rtl";
}

export function CalculatorShell({
  badge,
  title,
  subtitle,
  actions,
  inputsPanel,
  resultsPanel,
  footerSlot,
  dir,
}: CalculatorShellProps) {
  return (
    <section
      dir={dir}
      className="fx-no-print space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="min-w-0 flex-1 space-y-1.5">
          {badge && (
            <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              {badge}
            </span>
          )}
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {title}
          </h2>
          <p className="max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
            {subtitle}
          </p>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-5">{inputsPanel}</div>
        <div className="min-w-0 space-y-4 lg:col-span-7" aria-live="polite">
          {resultsPanel}
        </div>
      </div>

      {footerSlot && <div className="border-t border-slate-200 pt-5 dark:border-slate-800">{footerSlot}</div>}
    </section>
  );
}
