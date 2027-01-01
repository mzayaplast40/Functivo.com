import type { FreelanceInput, TimeAllocation } from "./types";
import { CALENDAR_WEEKS } from "./constants";

export function computeTimeAllocation(input: FreelanceInput): TimeAllocation {
  const daysPerWeek = Math.max(1, input.daysPerWeek);
  const hoursPerWeek = Math.max(1, input.hoursPerWeek);

  const absenceWeeks =
    input.vacationWeeks +
    (input.sickDays + input.publicHolidays) / daysPerWeek +
    input.benchWeeks;

  const netWorkingWeeks = Math.max(0, CALENDAR_WEEKS - absenceWeeks);
  const grossWorkingHours = netWorkingWeeks * hoursPerWeek;

  const nonBillableRatio = Math.max(0, Math.min(1, input.nonBillablePct / 100));
  const utilizationRatio = Math.max(0, 1 - nonBillableRatio);

  const billableHours = grossWorkingHours * utilizationRatio;
  const nonBillableHours = grossWorkingHours - billableHours;
  const absenceHours = (CALENDAR_WEEKS - netWorkingWeeks) * hoursPerWeek;
  const capacityHours = CALENDAR_WEEKS * hoursPerWeek;

  const naiveBillableSharePct = (billableHours / 2080) * 100;

  return {
    calendarWeeks: CALENDAR_WEEKS,
    netWorkingWeeks,
    grossWorkingHours,
    utilizationPct: utilizationRatio * 100,
    billableHours,
    nonBillableHours,
    absenceHours,
    capacityHours,
    naiveBillableSharePct,
  };
}
