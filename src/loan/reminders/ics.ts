import type { LoanPlan } from "./planModel";
import { addDays, addMonths, formatIcsDate, formatUtcTimestamp, parseIsoDate } from "../engine/dates";

/**
 * RFC 5545 TEXT escaping: backslash, semicolon, comma, newline.
 */
export function escapeIcsText(text: string): string {
  return String(text ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * RFC 5545 line folding: max 75 UTF-8 octets per line, continuing with CRLF + SPACE.
 * Never splits a multi-byte UTF-8 character (safe for Arabic, CJK, emoji, Devanagari, etc.).
 */
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  const maxBytes = 75;
  if (encoder.encode(line).length <= maxBytes) return line;

  const chars = Array.from(line);
  const chunks: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const ch of chars) {
    const chBytes = encoder.encode(ch).length;
    const limit = chunks.length === 0 ? maxBytes : maxBytes - 1; // continuation line starts with 1 space
    if (currentBytes + chBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ch;
      currentBytes = chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks.join("\r\n ");
}

export interface IcsExportOptions {
  paymentAmountFormatted: string;
  remainingPayments: number;
  payoffDateIso?: string;
  tipText?: string;
  explicitDates?: boolean;
  includePayoffMilestone?: boolean;
  payoffSummaryLabel?: string;
  reminderText?: string;
  now?: Date;
}

export function buildPlanIcs(plan: LoanPlan, opts: IcsExportOptions): string {
  const firstDue = parseIsoDate(plan.nextDueDate) ?? { y: 2027, m: 2, d: 1 };
  const dueDay = Math.max(1, Math.min(31, Math.floor(plan.dueDay)));
  const remaining = Math.max(1, Math.min(600, Math.floor(opts.remainingPayments)));
  const dtstamp = formatUtcTimestamp(opts.now);
  const seq = Math.max(0, Math.floor(plan.updatedCount ?? 0));
  const summary = `Payment due — ${plan.nickname} (${opts.paymentAmountFormatted})`;
  const description = [
    `Monthly payment: ${opts.paymentAmountFormatted}`,
    `Remaining payments: ${remaining}`,
    opts.tipText ? opts.tipText : "",
  ]
    .filter(Boolean)
    .join("\n");
  const alarmDesc = opts.reminderText ?? `Upcoming loan payment — ${plan.nickname}`;

  const rawLines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Functivo//Loan Reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${plan.icsUid}`,
    `DTSTAMP:${dtstamp}`,
    `SEQUENCE:${seq}`,
    `DTSTART;VALUE=DATE:${formatIcsDate(firstDue)}`,
    `DTEND;VALUE=DATE:${formatIcsDate(addDays(firstDue, 1))}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "CATEGORIES:Loan",
    "TRANSP:TRANSPARENT",
  ];

  if (opts.explicitDates) {
    const rdates: string[] = [];
    for (let k = 1; k < remaining; k++) {
      rdates.push(formatIcsDate(addMonths(firstDue, k, dueDay)));
    }
    if (rdates.length > 0) {
      rawLines.push(`RDATE;VALUE=DATE:${rdates.join(",")}`);
    }
  } else if (dueDay <= 28) {
    rawLines.push(`RRULE:FREQ=MONTHLY;COUNT=${remaining};BYMONTHDAY=${dueDay}`);
  } else {
    const days: number[] = [];
    for (let d = dueDay - 3; d <= dueDay; d++) days.push(d);
    rawLines.push(`RRULE:FREQ=MONTHLY;COUNT=${remaining};BYMONTHDAY=${days.join(",")};BYSETPOS=-1`);
  }

  rawLines.push(
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(alarmDesc)}`,
    "TRIGGER:-P5D",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(alarmDesc)}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT"
  );

  if (opts.includePayoffMilestone && opts.payoffDateIso) {
    const payoff = parseIsoDate(opts.payoffDateIso);
    if (payoff) {
      rawLines.push(
        "BEGIN:VEVENT",
        `UID:${plan.icsUid}-payoff`,
        `DTSTAMP:${dtstamp}`,
        `SEQUENCE:${seq}`,
        `DTSTART;VALUE=DATE:${formatIcsDate(payoff)}`,
        `DTEND;VALUE=DATE:${formatIcsDate(addDays(payoff, 1))}`,
        `SUMMARY:${escapeIcsText(opts.payoffSummaryLabel ?? `Loan Payoff Milestone — ${plan.nickname}`)}`,
        `DESCRIPTION:${escapeIcsText(`Projected final payoff date for ${plan.nickname}.`)}`,
        "CATEGORIES:Loan",
        "TRANSP:TRANSPARENT",
        "END:VEVENT"
      );
    }
  }

  rawLines.push("END:VCALENDAR");
  return rawLines.map(foldIcsLine).join("\r\n") + "\r\n";
}

export function downloadPlanIcs(icsContent: string, filename: string): void {
  if (typeof window === "undefined" || typeof Blob === "undefined") return;
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
