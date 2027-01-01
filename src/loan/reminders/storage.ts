import {
  isValidLoanPlan,
  LOAN_PLANS_STORAGE_KEY,
  MAX_LOAN_PLANS,
  sanitizeNickname,
  type LoanPlan,
  type LoanPlansStoreData,
} from "./planModel";

let memoryFallback: LoanPlansStoreData = { version: 1, plans: [] };
let storageDegraded = false;

export const LOAN_PLANS_CHANGE_EVENT = "functivo:loan-plans-change";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    storageDegraded = true;
  }
  return null;
}

export function isStorageFallbackActive(): boolean {
  return storageDegraded;
}

export function parsePlansPayload(raw: string | null): LoanPlansStoreData {
  if (!raw) return { version: 1, plans: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<LoanPlansStoreData>;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.plans)) {
      return { version: 1, plans: [] };
    }
    const valid = parsed.plans
      .filter(isValidLoanPlan)
      .slice(0, MAX_LOAN_PLANS)
      .map((p) => ({
        ...p,
        nickname: sanitizeNickname(p.nickname),
        reminderDaysBefore:
          typeof p.reminderDaysBefore === "number" && Number.isFinite(p.reminderDaysBefore)
            ? Math.max(0, Math.min(30, Math.floor(p.reminderDaysBefore)))
            : 5,
        updatedCount: typeof p.updatedCount === "number" ? p.updatedCount : 0,
      }));
    return { version: 1, plans: valid };
  } catch {
    return { version: 1, plans: [] };
  }
}

export function loadLoanPlans(customStorage?: StorageLike | null): LoanPlansStoreData {
  const store = customStorage === undefined ? getDefaultStorage() : customStorage;
  if (!store) {
    storageDegraded = true;
    return { version: 1, plans: [...memoryFallback.plans] };
  }
  try {
    const data = parsePlansPayload(store.getItem(LOAN_PLANS_STORAGE_KEY));
    memoryFallback = data;
    return data;
  } catch {
    storageDegraded = true;
    return { version: 1, plans: [...memoryFallback.plans] };
  }
}

export function saveLoanPlans(
  plans: LoanPlan[],
  customStorage?: StorageLike | null
): { saved: boolean; degraded: boolean } {
  const data: LoanPlansStoreData = {
    version: 1,
    plans: plans.slice(0, MAX_LOAN_PLANS),
  };
  memoryFallback = data;
  const store = customStorage === undefined ? getDefaultStorage() : customStorage;
  if (!store) {
    storageDegraded = true;
    notifyChange();
    return { saved: false, degraded: true };
  }
  try {
    store.setItem(LOAN_PLANS_STORAGE_KEY, JSON.stringify(data));
    storageDegraded = false;
    notifyChange();
    return { saved: true, degraded: false };
  } catch {
    // QuotaExceededError or private mode restriction -> keep in memory
    storageDegraded = true;
    notifyChange();
    return { saved: false, degraded: true };
  }
}

export function clearAllLoanPlans(customStorage?: StorageLike | null): void {
  memoryFallback = { version: 1, plans: [] };
  const store = customStorage === undefined ? getDefaultStorage() : customStorage;
  try {
    store?.removeItem(LOAN_PLANS_STORAGE_KEY);
  } catch {
    storageDegraded = true;
  }
  notifyChange();
}

export function exportPlansJson(plans: LoanPlan[]): string {
  return JSON.stringify({ version: 1, plans }, null, 2);
}

export function importPlansJson(raw: string): LoanPlan[] {
  return parsePlansPayload(raw).plans;
}

function notifyChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(LOAN_PLANS_CHANGE_EVENT));
  }
}
