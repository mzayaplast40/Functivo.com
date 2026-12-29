"use client";

import React from "react";

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: string;
  suffix?: string;
  prefix?: string;
  placeholder?: string;
  error?: string;
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = "any",
  suffix,
  prefix,
  placeholder,
  error,
}: NumberFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="pointer-events-none absolute start-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          dir="ltr"
          value={value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition-colors tabular-nums placeholder:text-slate-400 focus:ring-2 dark:bg-[#08111a] dark:text-white ${
            prefix ? "ps-8" : ""
          } ${suffix ? "pe-10" : ""} ${
            error
              ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
              : "border-slate-300 focus:border-amber-500 focus:ring-amber-500/25 dark:border-slate-700 dark:focus:border-amber-400"
          }`}
        />
        {suffix && (
          <span className="pointer-events-none absolute end-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
