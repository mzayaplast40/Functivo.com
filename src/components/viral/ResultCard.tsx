import React from "react";

interface ResultCardProps {
  label: string;
  value: string;
  subtext?: string;
  highlight?: boolean;
  tone?: "default" | "emerald" | "sky" | "amber" | "rose";
  ltrValue?: boolean;
}

const TONE_CLASSES: Record<NonNullable<ResultCardProps["tone"]>, string> = {
  default:
    "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#08111a]/75",
  emerald:
    "border-emerald-300/60 bg-emerald-500/10 dark:border-emerald-500/30 dark:bg-emerald-500/10",
  sky: "border-sky-300/60 bg-sky-500/10 dark:border-sky-500/30 dark:bg-sky-500/10",
  amber:
    "border-amber-400/60 bg-amber-500/10 dark:border-amber-400/35 dark:bg-amber-500/10",
  rose: "border-rose-300/60 bg-rose-500/10 dark:border-rose-500/30 dark:bg-rose-500/10",
};

export function ResultCard({
  label,
  value,
  subtext,
  highlight = false,
  tone = "default",
  ltrValue = true,
}: ResultCardProps) {
  const effectiveTone = highlight && tone === "default" ? "amber" : tone;

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${TONE_CLASSES[effectiveTone]}`}
    >
      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
        {label}
      </div>
      <div
        className={`mt-1 font-bold tracking-tight tabular-nums ${
          highlight
            ? "text-2xl text-slate-950 dark:text-amber-300 sm:text-3xl"
            : "text-base text-slate-900 dark:text-white sm:text-lg"
        }`}
      >
        {ltrValue ? <bdi dir="ltr">{value}</bdi> : value}
      </div>
      {subtext && (
        <div className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
          {subtext}
        </div>
      )}
    </div>
  );
}
