import type { LoanInput } from "../engine/types";
import { addMonths, formatIsoDate, parseIsoDate, todayLocalDateOnly } from "../engine/dates";

export const LOAN_PLANS_STORAGE_KEY = "functivo.loanPlans.v1";
export const MAX_LOAN_PLANS = 20;

export interface PaidHistoryEntry {
  date: string; // YYYY-MM-DD paid date
  dueDate: string; // YYYY-MM-DD scheduled due date that was cleared
  amount: number; // major units
  extra: number; // major units
}

export interface LoanPlan {
  id: string;
  nickname: string; // 1..40 chars, sanitized
  inputs: LoanInput;
  dueDay: number; // 1..31
  nextDueDate: string; // YYYY-MM-DD
  paymentsMade: number;
  paidHistory: PaidHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  updatedCount: number; // ICS SEQUENCE
  reminderDaysBefore: number; // default 5
  snoozeUntil?: string; // YYYY-MM-DD
  dismissedForDueDate?: string; // YYYY-MM-DD
  icsUid: string;
}

export interface LoanPlansStoreData {
  version: 1;
  plans: LoanPlan[];
}

export function sanitizeNickname(raw: string): string {
  const cleaned = String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, "")
    .trim()
    .slice(0, 40);
  return cleaned || "Loan Plan";
}

export function slugifyPlanNickname(nickname: string): string {
  const slug = sanitizeNickname(nickname)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return slug || "loan";
}

export function generatePlanId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `plan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createLoanPlan(
  nickname: string,
  inputs: LoanInput,
  options?: { dueDay?: number; reminderDaysBefore?: number; nextDueDate?: string }
): LoanPlan {
  const id = generatePlanId();
  const parsedFirst = parseIsoDate(inputs.firstDueDate) ?? todayLocalDateOnly();
  const dueDay = Math.max(1, Math.min(31, Math.floor(options?.dueDay ?? inputs.dueDay ?? parsedFirst.d)));
  const today = todayLocalDateOnly();
  const defaultNext =
    options?.nextDueDate && parseIsoDate(options.nextDueDate)
      ? options.nextDueDate
      : formatIsoDate(addMonths({ y: today.y, m: today.m, d: 1 }, 0, dueDay));
  const nowIso = new Date().toISOString();

  return {
    id,
    nickname: sanitizeNickname(nickname),
    inputs: JSON.parse(JSON.stringify(inputs)) as LoanInput,
    dueDay,
    nextDueDate: defaultNext,
    paymentsMade: 0,
    paidHistory: [],
    createdAt: nowIso,
    updatedAt: nowIso,
    updatedCount: 0,
    reminderDaysBefore: Math.max(0, Math.min(30, Math.floor(options?.reminderDaysBefore ?? 5))),
    icsUid: `${id}@functivo`,
  };
}

export function isValidLoanPlan(raw: unknown): raw is LoanPlan {
  if (!raw || typeof raw !== "object") return false;
  const p = raw as Partial<LoanPlan>;
  if (typeof p.id !== "string" || !p.id) return false;
  if (typeof p.nickname !== "string" || p.nickname.trim().length === 0) return false;
  if (!p.inputs || typeof p.inputs !== "object") return false;
  if (typeof p.inputs.principal !== "number" || !Number.isFinite(p.inputs.principal) || p.inputs.principal <= 0) return false;
  if (typeof p.inputs.termMonths !== "number" || !Number.isFinite(p.inputs.termMonths) || p.inputs.termMonths < 1) return false;
  if (typeof p.dueDay !== "number" || p.dueDay < 1 || p.dueDay > 31) return false;
  if (typeof p.nextDueDate !== "string" || !parseIsoDate(p.nextDueDate)) return false;
  if (typeof p.paymentsMade !== "number" || !Number.isFinite(p.paymentsMade) || p.paymentsMade < 0) return false;
  if (!Array.isArray(p.paidHistory)) return false;
  if (typeof p.icsUid !== "string" || !p.icsUid) return false;
  return true;
}
