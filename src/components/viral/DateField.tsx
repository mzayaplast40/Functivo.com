"use client";

import React from "react";

interface DateFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  actionButton?: React.ReactNode;
  error?: string;
}

export function DateField({
  id,
  label,
  value,
  onChange,
  min = "1900-01-01",
  max = "2200-12-31",
  actionButton,
  error,
}: DateFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          {label}
        </label>
        {actionButton}
      </div>
      <input
        id={id}
        type="date"
        dir="ltr"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition-colors tabular-nums focus:ring-2 dark:bg-[#08111a] dark:text-white dark:[color-scheme:dark] ${
          error
            ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
            : "border-slate-300 focus:border-amber-500 focus:ring-amber-500/25 dark:border-slate-700 dark:focus:border-amber-400"
        }`}
      />
      {error && (
        <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
