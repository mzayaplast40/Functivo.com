import type { FreelanceAnalysis, FreelanceInput } from "./types";

export interface CsvExportOptions {
  analysisA: FreelanceAnalysis;
  analysisB?: FreelanceAnalysis;
  inputA: FreelanceInput;
  inputB?: FreelanceInput;
  labels: {
    sectionInputs: string;
    sectionTime: string;
    sectionWaterfall: string;
    sectionRateCard: string;
    sectionFte: string;
    sectionSolvers: string;
    sectionSensitivity: string;
    sectionInsights: string;
    metric: string;
    scenarioA: string;
    scenarioB: string;
    delta: string;
  };
}

function escapeCsvCell(val: string | number | undefined | null): string {
  if (val === undefined || val === null) return "";
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildFreelanceCsvExport(opts: CsvExportOptions): string {
  const { analysisA, analysisB, inputA, inputB, labels } = opts;
  const hasB = !!(analysisB && inputB);

  const lines: string[] = [];

  function addRow(metric: string, valA: string | number, valB?: string | number, delta?: string | number) {
    const row = [escapeCsvCell(metric), escapeCsvCell(valA)];
    if (hasB) {
      row.push(escapeCsvCell(valB ?? ""));
      row.push(escapeCsvCell(delta ?? ""));
    }
    lines.push(row.join(","));
  }

  function addHeader(title: string) {
    lines.push("");
    lines.push(`## ${escapeCsvCell(title)}`);
    const headerRow = [escapeCsvCell(labels.metric), escapeCsvCell(labels.scenarioA)];
    if (hasB) {
      headerRow.push(escapeCsvCell(labels.scenarioB));
      headerRow.push(escapeCsvCell(labels.delta));
    }
    lines.push(headerRow.join(","));
  }

  // 1. Inputs
  addHeader(labels.sectionInputs);
  addRow("Currency", inputA.currency, inputB?.currency, "-");
  addRow("Mode", inputA.mode, inputB?.mode, "-");
  addRow("Target Net Take-Home", inputA.targetNetIncome, inputB?.targetNetIncome, hasB ? (inputB!.targetNetIncome - inputA.targetNetIncome).toFixed(2) : "");
  addRow("Hours / Week", inputA.hoursPerWeek, inputB?.hoursPerWeek, hasB ? (inputB!.hoursPerWeek - inputA.hoursPerWeek).toFixed(1) : "");
  addRow("Days / Week", inputA.daysPerWeek, inputB?.daysPerWeek, hasB ? (inputB!.daysPerWeek - inputA.daysPerWeek).toFixed(1) : "");
  addRow("Vacation Weeks", inputA.vacationWeeks, inputB?.vacationWeeks, hasB ? (inputB!.vacationWeeks - inputA.vacationWeeks).toFixed(1) : "");
  addRow("Non-Billable %", inputA.nonBillablePct, inputB?.nonBillablePct, hasB ? (inputB!.nonBillablePct - inputA.nonBillablePct).toFixed(1) : "");
  addRow("Health Insurance (Annual)", inputA.annualHealthInsurance, inputB?.annualHealthInsurance, hasB ? (inputB!.annualHealthInsurance - inputA.annualHealthInsurance).toFixed(2) : "");
  addRow("Retirement Deferral %", inputA.retirementPct, inputB?.retirementPct, hasB ? (inputB!.retirementPct - inputA.retirementPct).toFixed(1) : "");
  addRow("Bench Buffer %", inputA.benchBufferPct, inputB?.benchBufferPct, hasB ? (inputB!.benchBufferPct - inputA.benchBufferPct).toFixed(1) : "");
  addRow("Platform Fee %", inputA.platformFeePct, inputB?.platformFeePct, hasB ? (inputB!.platformFeePct - inputA.platformFeePct).toFixed(1) : "");

  // 2. Time Allocation
  addHeader(labels.sectionTime);
  const tA = analysisA.time;
  const tB = analysisB?.time;
  addRow("Net Working Weeks", tA.netWorkingWeeks.toFixed(2), tB?.netWorkingWeeks.toFixed(2), hasB ? (tB!.netWorkingWeeks - tA.netWorkingWeeks).toFixed(2) : "");
  addRow("Gross Working Hours", tA.grossWorkingHours.toFixed(1), tB?.grossWorkingHours.toFixed(1), hasB ? (tB!.grossWorkingHours - tA.grossWorkingHours).toFixed(1) : "");
  addRow("Billable Utilization %", tA.utilizationPct.toFixed(1), tB?.utilizationPct.toFixed(1), hasB ? (tB!.utilizationPct - tA.utilizationPct).toFixed(1) : "");
  addRow("Annual Billable Hours (Hb)", tA.billableHours.toFixed(1), tB?.billableHours.toFixed(1), hasB ? (tB!.billableHours - tA.billableHours).toFixed(1) : "");
  addRow("Non-Billable Hours", tA.nonBillableHours.toFixed(1), tB?.nonBillableHours.toFixed(1), hasB ? (tB!.nonBillableHours - tA.nonBillableHours).toFixed(1) : "");
  addRow("Absence Hours", tA.absenceHours.toFixed(1), tB?.absenceHours.toFixed(1), hasB ? (tB!.absenceHours - tA.absenceHours).toFixed(1) : "");

  // 3. Revenue Waterfall
  addHeader(labels.sectionWaterfall);
  const wA = analysisA.waterfall;
  const wB = analysisB?.waterfall;
  addRow("Gross Invoiced Revenue (R)", wA.invoicedRevenue.toFixed(2), wB?.invoicedRevenue.toFixed(2), hasB ? (wB!.invoicedRevenue - wA.invoicedRevenue).toFixed(2) : "");
  addRow("Bad Debt Amount", wA.badDebtAmount.toFixed(2), wB?.badDebtAmount.toFixed(2), hasB ? (wB!.badDebtAmount - wA.badDebtAmount).toFixed(2) : "");
  addRow("Platform Fee Amount", wA.platformFeeAmount.toFixed(2), wB?.platformFeeAmount.toFixed(2), hasB ? (wB!.platformFeeAmount - wA.platformFeeAmount).toFixed(2) : "");
  addRow("Annual Business Overhead (O)", wA.annualOverhead.toFixed(2), wB?.annualOverhead.toFixed(2), hasB ? (wB!.annualOverhead - wA.annualOverhead).toFixed(2) : "");
  addRow("Business Net Profit (B)", wA.businessNetProfit.toFixed(2), wB?.businessNetProfit.toFixed(2), hasB ? (wB!.businessNetProfit - wA.businessNetProfit).toFixed(2) : "");
  addRow("Self-Employment Tax (SE)", wA.selfEmploymentTax.toFixed(2), wB?.selfEmploymentTax.toFixed(2), hasB ? (wB!.selfEmploymentTax - wA.selfEmploymentTax).toFixed(2) : "");
  addRow("Income Tax (IncTax)", wA.incomeTax.toFixed(2), wB?.incomeTax.toFixed(2), hasB ? (wB!.incomeTax - wA.incomeTax).toFixed(2) : "");
  addRow("Health Insurance Cost", wA.healthInsurance.toFixed(2), wB?.healthInsurance.toFixed(2), hasB ? (wB!.healthInsurance - wA.healthInsurance).toFixed(2) : "");
  addRow("Retirement Savings", wA.retirementAmount.toFixed(2), wB?.retirementAmount.toFixed(2), hasB ? (wB!.retirementAmount - wA.retirementAmount).toFixed(2) : "");
  addRow("Bench Reserve Set-Aside", wA.benchReserveAmount.toFixed(2), wB?.benchReserveAmount.toFixed(2), hasB ? (wB!.benchReserveAmount - wA.benchReserveAmount).toFixed(2) : "");
  addRow("Net Take-Home (Spendable N)", wA.netTakeHome.toFixed(2), wB?.netTakeHome.toFixed(2), hasB ? (wB!.netTakeHome - wA.netTakeHome).toFixed(2) : "");
  addRow("Effective Tax & Fee Drag %", wA.taxAndFeeDragPct.toFixed(2), wB?.taxAndFeeDragPct.toFixed(2), hasB ? (wB!.taxAndFeeDragPct - wA.taxAndFeeDragPct).toFixed(2) : "");
  addRow("Total Leakage (R - N) / R %", wA.totalLeakagePct.toFixed(2), wB?.totalLeakagePct.toFixed(2), hasB ? (wB!.totalLeakagePct - wA.totalLeakagePct).toFixed(2) : "");
  addRow("Cash Float (Working Capital tied up)", wA.cashFloat.toFixed(2), wB?.cashFloat.toFixed(2), hasB ? (wB!.cashFloat - wA.cashFloat).toFixed(2) : "");
  addRow("Runway Months", wA.runwayMonths.toFixed(1), wB?.runwayMonths.toFixed(1), hasB ? (wB!.runwayMonths - wA.runwayMonths).toFixed(1) : "");

  // 4. Rate Card Matrix
  addHeader(labels.sectionRateCard);
  const rA = analysisA.rateCard;
  const rB = analysisB?.rateCard;
  addRow("Target Sustainable Hourly", rA.targetSustainableHourly.toFixed(2), rB?.targetSustainableHourly.toFixed(2), hasB ? (rB!.targetSustainableHourly - rA.targetSustainableHourly).toFixed(2) : "");
  addRow("Minimum Survival Hourly", rA.survivalHourly.toFixed(2), rB?.survivalHourly.toFixed(2), hasB ? (rB!.survivalHourly - rA.survivalHourly).toFixed(2) : "");
  addRow("Recommended Quote Hourly (+buffer)", rA.recommendedHourly.toFixed(2), rB?.recommendedHourly.toFixed(2), hasB ? (rB!.recommendedHourly - rA.recommendedHourly).toFixed(2) : "");
  addRow("Daily Rate (8h)", rA.dailyRate.toFixed(2), rB?.dailyRate.toFixed(2), hasB ? (rB!.dailyRate - rA.dailyRate).toFixed(2) : "");
  addRow("Weekly Sprint Rate", rA.weeklySprintRate.toFixed(2), rB?.weeklySprintRate.toFixed(2), hasB ? (rB!.weeklySprintRate - rA.weeklySprintRate).toFixed(2) : "");
  addRow("Monthly Retainer (Discounted)", rA.monthlyRetainerRate.toFixed(2), rB?.monthlyRetainerRate.toFixed(2), hasB ? (rB!.monthlyRetainerRate - rA.monthlyRetainerRate).toFixed(2) : "");
  addRow("Monthly Retainer (Undiscounted)", rA.monthlyRetainerUndiscounted.toFixed(2), rB?.monthlyRetainerUndiscounted.toFixed(2), hasB ? (rB!.monthlyRetainerUndiscounted - rA.monthlyRetainerUndiscounted).toFixed(2) : "");

  // 5. FTE Equivalence
  addHeader(labels.sectionFte);
  const fA = analysisA.fte;
  const fB = analysisB?.fte;
  addRow("Freelance Wealth Package (N + Ret)", fA.freelancePackageValue.toFixed(2), fB?.freelancePackageValue.toFixed(2), hasB ? (fB!.freelancePackageValue - fA.freelancePackageValue).toFixed(2) : "");
  addRow("Equivalent W2 Salaried Gross", fA.equivalentSalary.toFixed(2), fB?.equivalentSalary.toFixed(2), hasB ? (fB!.equivalentSalary - fA.equivalentSalary).toFixed(2) : "");
  addRow("Equivalent Salaried Hourly", fA.equivalentSalaryHourly.toFixed(2), fB?.equivalentSalaryHourly.toFixed(2), hasB ? (fB!.equivalentSalaryHourly - fA.equivalentSalaryHourly).toFixed(2) : "");

  // UTF-8 BOM EF BB BF + CRLF
  const bom = "\uFEFF";
  return bom + lines.join("\r\n");
}
