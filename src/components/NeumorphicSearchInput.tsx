"use client";

import React from "react";

export interface NeumorphicSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  clearLabel?: string;
  autoFocus?: boolean;
  className?: string;
  inputClassName?: string;
  size?: "md" | "lg";
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
}

export const NeumorphicSearchInput = React.forwardRef<
  HTMLInputElement,
  NeumorphicSearchInputProps
>(function NeumorphicSearchInput(
  {
    value,
    onChange,
    placeholder = "",
    ariaLabel,
    clearLabel = "Clear",
    autoFocus = false,
    className = "",
    inputClassName = "",
    size = "md",
    onKeyDown,
  },
  ref
) {
  const sizeClass = size === "lg" ? "min-h-[50px] px-5 py-2.5" : "min-h-[44px] px-4 py-2";
  const clearBtnSize = size === "lg" ? "h-8 w-8" : "h-7 w-7";

  return (
    <div className={`neumorphic-search group flex w-full items-center gap-3 ${sizeClass} ${className}`}>
      <span
        className="inline-flex shrink-0 items-center justify-center text-slate-700 transition-colors group-focus-within:text-red-500 dark:text-slate-200 dark:group-focus-within:text-red-400"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width="19" height="19">
          <circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" strokeWidth="2.1" />
          <path
            d="M15.8 15.8 20 20"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      </span>

      <input
        ref={ref}
        type="search"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder=""
        aria-label={ariaLabel || placeholder || "Search"}
        className={`min-w-0 flex-1 bg-transparent text-sm text-slate-900 focus:outline-none dark:text-white ${inputClassName}`}
      />

      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearLabel}
          title={clearLabel}
          className={`inline-flex ${clearBtnSize} shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-400/35 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      )}
    </div>
  );
});
