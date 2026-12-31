"use client";

import React from "react";

export type CsvCell = string | number | boolean | null | undefined;

/** Format a numeric value for CSV with locale-independent decimal point ".". */
export function csvNum(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  return value.toFixed(decimals);
}

/** RFC-4180 escape for a single CSV cell. */
export function escapeCsvCell(value: CsvCell): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Build a UTF-8 BOM + RFC-4180 CSV document string. */
export function buildCsvDocument(rows: ReadonlyArray<ReadonlyArray<CsvCell>>): string {
  const body = rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
  return `\uFEFF${body}`;
}

/** Build filename following functivo-<slug>-<YYYYMMDD>.csv */
export function buildCsvFilename(slug: string, date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `functivo-${slug}-${y}${m}${d}.csv`;
}

interface CsvExportButtonProps {
  label: string;
  slug: string;
  getRows: () => ReadonlyArray<ReadonlyArray<CsvCell>>;
  className?: string;
}

export function CsvExportButton({ label, slug, getRows, className }: CsvExportButtonProps) {
  const handleDownload = () => {
    const csv = buildCsvDocument(getRows());
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", buildCsvFilename(slug));
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200"
      }
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
