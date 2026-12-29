import React from "react";

export interface SimpleChartSegment {
  label: string;
  value: number;
  displayValue: string;
  color: string;
}

interface SimpleChartProps {
  segments: readonly SimpleChartSegment[];
  ariaLabel?: string;
}

/** Lightweight inline SVG stacked bar chart + legend (zero chart library overhead). */
export function SimpleChart({ segments, ariaLabel = "Breakdown chart" }: SimpleChartProps) {
  const total = Math.max(
    1e-9,
    segments.reduce((acc, s) => acc + Math.max(0, s.value), 0)
  );

  let cursor = 0;
  const bars = segments.map((s) => {
    const val = Math.max(0, s.value);
    const width = (val / total) * 100;
    const item = { ...s, x: cursor, width };
    cursor += width;
    return item;
  });

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
      <svg
        viewBox="0 0 100 8"
        className="h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        preserveAspectRatio="none"
        role="img"
        aria-label={ariaLabel}
      >
        {bars.map((b) => (
          <rect
            key={b.label}
            x={b.x}
            y={0}
            width={Math.max(0, b.width)}
            height={8}
            fill={b.color}
          />
        ))}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {bars.map((b) => (
          <div key={b.label} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: b.color }}
              aria-hidden="true"
            />
            <span className="text-slate-600 dark:text-slate-400">{b.label}:</span>
            <bdi dir="ltr" className="font-semibold text-slate-900 tabular-nums dark:text-white">
              {b.displayValue}
            </bdi>
          </div>
        ))}
      </div>
    </div>
  );
}

interface CountdownRingProps {
  progressPct: number;
  centerTop: string;
  centerBottom: string;
  ariaLabel: string;
}

/** Lightweight SVG circular progress ring for birthday countdown. */
export function CountdownRing({
  progressPct,
  centerTop,
  centerBottom,
  ariaLabel,
}: CountdownRingProps) {
  const clamped = Math.min(100, Math.max(0, progressPct));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative inline-flex h-36 w-36 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 128 128"
        className="h-full w-full -rotate-90"
        role="img"
        aria-label={ariaLabel}
      >
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="text-amber-500 transition-[stroke-dashoffset] duration-500 dark:text-amber-400"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
        <bdi dir="ltr" className="text-2xl font-extrabold leading-none text-slate-950 tabular-nums dark:text-white">
          {centerTop}
        </bdi>
        <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {centerBottom}
        </span>
      </div>
    </div>
  );
}

interface DonutChartProps {
  segments: readonly SimpleChartSegment[];
  centerLabel: string;
  centerValue: string;
  ariaLabel?: string;
}

/** Lightweight inline SVG donut chart (zero chart library overhead). */
export function DonutChart({
  segments,
  centerLabel,
  centerValue,
  ariaLabel = "Distribution donut chart",
}: DonutChartProps) {
  const total = Math.max(
    1e-9,
    segments.reduce((acc, s) => acc + Math.max(0, s.value), 0)
  );
  const radius = 46;
  const circumference = 2 * Math.PI * radius;

  let offsetAcc = 0;
  const arcs = segments.map((s) => {
    const val = Math.max(0, s.value);
    const len = (val / total) * circumference;
    const arc = { ...s, len, dashOffset: -offsetAcc };
    offsetAcc += len;
    return arc;
  });

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75 sm:flex-row">
      <div className="relative inline-flex h-36 w-36 shrink-0 items-center justify-center">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" role="img" aria-label={ariaLabel}>
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="16"
            className="text-slate-200 dark:text-slate-800"
          />
          {arcs.map((a) => (
            <circle
              key={a.label}
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={a.color}
              strokeWidth="16"
              strokeDasharray={`${Math.max(0, a.len)} ${circumference}`}
              strokeDashoffset={a.dashOffset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            {centerLabel}
          </span>
          <bdi dir="ltr" className="mt-0.5 text-sm font-extrabold text-slate-950 tabular-nums dark:text-white">
            {centerValue}
          </bdi>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 text-xs">
        {segments.map((s) => {
          const share = ((Math.max(0, s.value) / total) * 100).toFixed(1);
          return (
            <div key={s.label} className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: s.color }}
                  aria-hidden="true"
                />
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {s.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">
                  {s.displayValue}
                </bdi>
                <bdi dir="ltr" className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  ({share}%)
                </bdi>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
