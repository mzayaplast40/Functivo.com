"use client";

import React, { useEffect, useState } from "react";
import { renderRtlBidi } from "@/lib/bidi";
import { parseLocalizedNumber } from "../engine/digits";

export function LocaleNumericInput({
  id,
  label,
  value,
  onCommit,
  scale = 1,
  decimals = 2,
  min,
  max,
  step = "any",
  suffix,
  disabled = false,
}: {
  id: string;
  label: string;
  value: number;
  onCommit: (nextRawValue: number) => void;
  scale?: number;
  decimals?: number;
  min?: number;
  max?: number;
  step?: string | number;
  suffix?: string;
  disabled?: boolean;
}) {
  const formatDisplay = (v: number) => {
    const scaled = v * scale;
    if (!Number.isFinite(scaled)) return "0";
    const rounded = Number(scaled.toFixed(decimals));
    return String(rounded);
  };

  const [draft, setDraft] = useState<string>(() => formatDisplay(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatDisplay(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, scale, decimals, focused]);

  const tryCommit = (text: string, clampOut: boolean) => {
    const parsed = parseLocalizedNumber(text);
    if (parsed === null || !Number.isFinite(parsed)) {
      if (clampOut) setDraft(formatDisplay(value));
      return;
    }
    let raw = parsed / scale;
    if (min !== undefined && raw < min) raw = min;
    if (max !== undefined && raw > max) raw = max;
    onCommit(raw);
    if (clampOut) {
      setDraft(formatDisplay(raw));
    }
  };

  return (
    <label htmlFor={id} className="block space-y-1">
      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
        {renderRtlBidi(label)}
      </span>
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          dir="ltr"
          disabled={disabled}
          value={draft}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            tryCommit(draft, true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              tryCommit(draft, true);
            }
          }}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            const parsed = parseLocalizedNumber(next);
            if (parsed !== null && Number.isFinite(parsed)) {
              let raw = parsed / scale;
              if (min !== undefined && raw < min) raw = min;
              if (max !== undefined && raw > max) raw = max;
              onCommit(raw);
            }
          }}
          step={step}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 outline-none transition-colors focus:border-amber-500 focus:bg-white disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
        />
        {suffix && (
          <bdi
            dir="ltr"
            className="pointer-events-none absolute right-3 text-xs font-bold text-slate-400 dark:text-slate-500"
          >
            {suffix}
          </bdi>
        )}
      </div>
    </label>
  );
}

export function ToggleSwitchRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-400 dark:border-slate-700/80 dark:bg-[#08111a] dark:text-slate-200"
    >
      <span>{renderRtlBidi(label)}</span>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-amber-500"
      />
    </label>
  );
}
