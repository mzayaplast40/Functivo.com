export * from "./types";
export * from "./money";
export * from "./dates";
export * from "./daycount";
export * from "./payment";
export * from "./escrow";
export * from "./arm";
export * from "./prepay";
export * from "./schedule";
export * from "./apr";
export * from "./solvers";

import type { AprResult, LoanInput, PrepayComparison, ScheduleResult } from "./types";
import { fromMinor } from "./money";

function csvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/**
 * Build UTF-8 BOM CSV with CRLF endings and "." decimals regardless of locale.
 */
export function buildLoanCsvExport(
  input: LoanInput,
  baseline: ScheduleResult,
  accelerated: ScheduleResult,
  apr: AprResult,
  comparison: PrepayComparison,
  headers?: {
    period: string;
    dueDate: string;
    opening: string;
    payment: string;
    interest: string;
    principal: string;
    extra: string;
    lump: string;
    escrow: string;
    pmi: string;
    closing: string;
    cumInterest: string;
    rate: string;
  }
): string {
  const h = headers ?? {
    period: "#",
    dueDate: "Due Date",
    opening: "Opening Balance",
    payment: "Scheduled Payment",
    interest: "Interest",
    principal: "Principal",
    extra: "Extra",
    lump: "Lump Sum",
    escrow: "Escrow",
    pmi: "PMI",
    closing: "Closing Balance",
    cumInterest: "Cumulative Interest",
    rate: "Rate (%)",
  };
  const fmtDec = (minor: number) => fromMinor(minor, input.currency).toFixed(input.currency === "JPY" || input.currency === "KRW" ? 0 : 2);

  const lines: string[] = [];
  lines.push(["Functivo Loan Simulator", input.currency, `Principal=${input.principal}`, `Rate=${input.annualRatePct}%`, `Term=${input.termMonths}m`, `DayCount=${input.dayCount}`].map(csvCell).join(","));
  lines.push(["Summary", "Baseline Payment", fmtDec(baseline.initialPaymentMinor), "Baseline Total Interest", fmtDec(baseline.totalInterestMinor), "US Nominal APR", apr.nominalAprPct?.toFixed(4) ?? "N/A", "EU Effective APR", apr.effectiveAprPct?.toFixed(4) ?? "N/A"].map(csvCell).join(","));
  lines.push(["Strategy Delta", "Months Saved", comparison.monthsSaved, "Interest Saved", fmtDec(comparison.interestSavedMinor), "Payoff Baseline", comparison.payoffDateBaseline, "Payoff Accelerated", comparison.payoffDateAccelerated].map(csvCell).join(","));
  lines.push("");

  // Accelerated (active) schedule header + rows
  lines.push([h.period, h.dueDate, h.opening, h.payment, h.interest, h.principal, h.extra, h.lump, h.escrow, h.pmi, h.closing, h.cumInterest, h.rate].map(csvCell).join(","));
  for (const r of accelerated.rows) {
    lines.push([
      r.period,
      r.dueDate,
      fmtDec(r.openingMinor),
      fmtDec(r.scheduledPaymentMinor),
      fmtDec(r.interestMinor),
      fmtDec(r.principalMinor),
      fmtDec(r.extraMinor),
      fmtDec(r.lumpMinor),
      fmtDec(r.escrowTaxMinor + r.escrowInsuranceMinor + r.escrowHoaMinor),
      fmtDec(r.pmiMinor),
      fmtDec(r.closingMinor),
      fmtDec(r.cumInterestMinor),
      r.annualRatePct.toFixed(4),
    ].map(csvCell).join(","));
  }

  return "\uFEFF" + lines.join("\r\n");
}
