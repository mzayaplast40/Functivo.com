import { calculateMaxLoanPrincipal, calculateMonthlyMortgagePayment } from "@/lib/viral/mortgageMath";
import { computeSalaryBreakdown, type SalaryPeriod } from "@/lib/viral/salaryMath";
import { getDtiLenderProfile, type DtiCountryProfileId } from "@/lib/expansion/dtiConfig";

export type DtiDebtCategory =
  | "housing"
  | "auto"
  | "student"
  | "creditCard"
  | "personal"
  | "childSupport"
  | "other";

export interface DtiIncomeSourceInput {
  id: string;
  role: "primary" | "coborrower" | "other";
  amount: number;
  period: SalaryPeriod;
  enabled: boolean;
}

export interface DtiDebtItemInput {
  id: string;
  category: Exclude<DtiDebtCategory, "housing">;
  name: string;
  monthlyPayment: number;
  balance?: number;
  aprPct?: number;
  enabled: boolean;
}

export interface DtiInput {
  profileId: DtiCountryProfileId;
  customFrontEndCapPct?: number;
  customIdealBackEndPct?: number;
  customMaxBackEndCapPct?: number;
  incomes: DtiIncomeSourceInput[];
  housingMode: "direct" | "mortgageBuilder";
  directHousingMonthly: number;
  targetHomePrice: number;
  targetDownPaymentAmount: number;
  housingEscrowMonthly: number;
  mortgageRatePct: number;
  mortgageTermYears: number;
  debts: DtiDebtItemInput[];
  whatIfExtraIncomeMonthly?: number;
  whatIfDebtReducedMonthly?: number;
  whatIfNewDebtMonthly?: number;
}

export interface DtiPayoffImpactRow {
  id: string;
  name: string;
  category: Exclude<DtiDebtCategory, "housing">;
  monthlyPayment: number;
  balance: number;
  dtiDropPct: number;
  newBackEndDtiPct: number;
  unlockedLoanPrincipal: number;
  dtiDropPerThousandPaid: number | null;
}

export interface DtiResult {
  valid: boolean;
  errorKey?: "zeroIncome";
  profileId: DtiCountryProfileId;
  frontEndCapPct: number;
  idealBackEndPct: number;
  maxBackEndCapPct: number;
  stretchedCapPct: number;
  totalGrossMonthlyIncome: number;
  totalGrossAnnualIncome: number;
  housingMonthly: number;
  housingMonthlyPIRaw: number;
  nonHousingMonthlyDebt: number;
  totalMonthlyDebt: number;
  postDebtMonthlyIncome: number;
  frontEndDtiPct: number;
  backEndDtiPct: number;
  ratingTier: "excellent" | "moderate" | "stretched" | "high";
  frontEndStatus: "within" | "over";
  remainingCapacityAtIdeal: number;
  remainingCapacityAtMax: number;
  maxTotalHousingAllowed: number;
  maxMortgagePIAllowed: number;
  maxLoanPrincipal: number;
  estimatedMaxHomePrice: number;
  payoffImpacts: DtiPayoffImpactRow[];
  whatIf: {
    incomeMonthly: number;
    debtMonthly: number;
    backEndDtiPct: number;
    frontEndDtiPct: number;
    dtiChangePct: number;
    maxLoanPrincipal: number;
    loanPowerDelta: number;
  };
}

/**
 * Convert an arbitrary pay period (hourly, weekly, biweekly, semiMonthly, monthly, yearly)
 * to gross monthly income using the existing Salary math helper (40 hrs/wk, 52 wks/yr baseline).
 */
export function convertIncomeToMonthly(amount: number, period: SalaryPeriod): number {
  const safeAmt = Math.max(0, Number.isFinite(amount) ? amount : 0);
  if (safeAmt === 0) return 0;
  if (period === "monthly") return roundCents(safeAmt);
  if (period === "yearly") return roundCents(safeAmt / 12);

  const res = computeSalaryBreakdown({
    amount: safeAmt,
    period,
    hoursPerWeek: 40,
    daysPerWeek: 5,
    paidWeeksPerYear: 52,
    unpaidVacationWeeks: 0,
    unpaidHolidaysDays: 0,
    overtimeHoursPerWeek: 0,
    overtimeMultiplier: 1.5,
    unpaidExtraHoursPerWeek: 0,
    commuteHoursPerWeek: 0,
    taxMode: "simple",
    countryCode: "custom",
    customTaxPct: 0,
    usStateTaxPct: 0,
  });
  if (!res.valid) return 0;
  const monthlyRow = res.periods.find((r) => r.period === "monthly");
  return roundCents(monthlyRow ? monthlyRow.gross : res.annualGrossTotal / 12);
}

function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
}

function roundPct(n: number): number {
  return Math.round(n * 10) / 10;
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function calculateDtiAnalysis(input: DtiInput): DtiResult {
  const profile = getDtiLenderProfile(input.profileId);
  const frontEndCapPct =
    input.profileId === "custom"
      ? clamp(input.customFrontEndCapPct ?? profile.frontEndCapPct, 5, 80)
      : profile.frontEndCapPct;
  const idealBackEndPct =
    input.profileId === "custom"
      ? clamp(input.customIdealBackEndPct ?? profile.idealBackEndPct, 5, 85)
      : profile.idealBackEndPct;
  const maxBackEndCapPct =
    input.profileId === "custom"
      ? clamp(Math.max(idealBackEndPct, input.customMaxBackEndCapPct ?? profile.maxBackEndCapPct), 5, 95)
      : profile.maxBackEndCapPct;
  const stretchedCapPct = Math.max(maxBackEndCapPct + 5, profile.stretchedCapPct);

  const totalGrossMonthlyIncome = roundCents(
    input.incomes
      .filter((i) => i.enabled)
      .reduce((acc, i) => acc + convertIncomeToMonthly(i.amount, i.period), 0)
  );
  const totalGrossAnnualIncome = roundCents(totalGrossMonthlyIncome * 12);

  if (totalGrossMonthlyIncome <= 0) {
    return {
      valid: false,
      errorKey: "zeroIncome",
      profileId: input.profileId,
      frontEndCapPct,
      idealBackEndPct,
      maxBackEndCapPct,
      stretchedCapPct,
      totalGrossMonthlyIncome: 0,
      totalGrossAnnualIncome: 0,
      housingMonthly: 0,
      housingMonthlyPIRaw: 0,
      nonHousingMonthlyDebt: 0,
      totalMonthlyDebt: 0,
      postDebtMonthlyIncome: 0,
      frontEndDtiPct: 0,
      backEndDtiPct: 0,
      ratingTier: "high",
      frontEndStatus: "over",
      remainingCapacityAtIdeal: 0,
      remainingCapacityAtMax: 0,
      maxTotalHousingAllowed: 0,
      maxMortgagePIAllowed: 0,
      maxLoanPrincipal: 0,
      estimatedMaxHomePrice: 0,
      payoffImpacts: [],
      whatIf: {
        incomeMonthly: 0,
        debtMonthly: 0,
        backEndDtiPct: 0,
        frontEndDtiPct: 0,
        dtiChangePct: 0,
        maxLoanPrincipal: 0,
        loanPowerDelta: 0,
      },
    };
  }

  const mortgageRatePct = clamp(input.mortgageRatePct, 0, 35);
  const mortgageTermYears = Math.round(clamp(input.mortgageTermYears, 1, 40));
  const escrowMonthly = Math.max(0, Number.isFinite(input.housingEscrowMonthly) ? input.housingEscrowMonthly : 0);

  let housingMonthlyPIRaw = 0;
  let housingMonthly = 0;
  if (input.housingMode === "mortgageBuilder") {
    const homePrice = Math.max(0, Number.isFinite(input.targetHomePrice) ? input.targetHomePrice : 0);
    const down = clamp(input.targetDownPaymentAmount, 0, homePrice);
    const loanPrincipal = Math.max(0, homePrice - down);
    housingMonthlyPIRaw = calculateMonthlyMortgagePayment(loanPrincipal, mortgageRatePct, mortgageTermYears);
    housingMonthly = roundCents(housingMonthlyPIRaw + escrowMonthly);
  } else {
    housingMonthly = Math.max(0, roundCents(Number.isFinite(input.directHousingMonthly) ? input.directHousingMonthly : 0));
    housingMonthlyPIRaw = Math.max(0, housingMonthly - escrowMonthly);
  }

  const activeDebts = input.debts.filter((d) => d.enabled && d.monthlyPayment > 0);
  const nonHousingMonthlyDebt = roundCents(
    activeDebts.reduce((acc, d) => acc + Math.max(0, d.monthlyPayment), 0)
  );
  const totalMonthlyDebt = roundCents(housingMonthly + nonHousingMonthlyDebt);
  const postDebtMonthlyIncome = roundCents(Math.max(0, totalGrossMonthlyIncome - totalMonthlyDebt));

  const frontEndDtiPct = roundPct((housingMonthly / totalGrossMonthlyIncome) * 100);
  const backEndDtiPct = roundPct((totalMonthlyDebt / totalGrossMonthlyIncome) * 100);

  const ratingTier: DtiResult["ratingTier"] =
    backEndDtiPct <= idealBackEndPct
      ? "excellent"
      : backEndDtiPct <= maxBackEndCapPct
        ? "moderate"
        : backEndDtiPct <= stretchedCapPct
          ? "stretched"
          : "high";

  const frontEndStatus: "within" | "over" = frontEndDtiPct <= frontEndCapPct ? "within" : "over";

  const idealCapDollars = totalGrossMonthlyIncome * (idealBackEndPct / 100);
  const maxCapDollars = totalGrossMonthlyIncome * (maxBackEndCapPct / 100);
  const remainingCapacityAtIdeal = roundCents(Math.max(0, idealCapDollars - totalMonthlyDebt));
  const remainingCapacityAtMax = roundCents(Math.max(0, maxCapDollars - totalMonthlyDebt));

  // Max borrowing power must respect BOTH the front-end cap and the back-end cap after existing non-housing debt
  const frontEndHousingAllowance = totalGrossMonthlyIncome * (frontEndCapPct / 100);
  const backEndHousingAllowance = Math.max(0, maxCapDollars - nonHousingMonthlyDebt);
  const maxTotalHousingAllowed = roundCents(Math.min(frontEndHousingAllowance, backEndHousingAllowance));
  const maxMortgagePIAllowed = roundCents(Math.max(0, maxTotalHousingAllowed - escrowMonthly));
  const maxLoanPrincipal = calculateMaxLoanPrincipal(maxMortgagePIAllowed, mortgageRatePct, mortgageTermYears);

  const downPctRatio =
    input.housingMode === "mortgageBuilder" && input.targetHomePrice > 0
      ? clamp(input.targetDownPaymentAmount / input.targetHomePrice, 0, 0.95)
      : 0.2;
  const estimatedMaxHomePrice = roundCents(
    downPctRatio < 1 ? maxLoanPrincipal / (1 - downPctRatio) : maxLoanPrincipal
  );

  // Payoff Impact Prioritizer (ranked by DTI drop per $1k paid, fallback to total DTI drop)
  const payoffImpacts: DtiPayoffImpactRow[] = activeDebts
    .map((d) => {
      const pmt = roundCents(Math.max(0, d.monthlyPayment));
      const bal = roundCents(Math.max(0, d.balance ?? 0));
      const newNonHousing = Math.max(0, nonHousingMonthlyDebt - pmt);
      const newTotal = housingMonthly + newNonHousing;
      const newBackEndDtiPct = roundPct((newTotal / totalGrossMonthlyIncome) * 100);
      const dtiDropPct = roundPct(Math.max(0, backEndDtiPct - newBackEndDtiPct));

      const newBackEndHousingAllowance = Math.max(0, maxCapDollars - newNonHousing);
      const newMaxTotalHousing = Math.min(frontEndHousingAllowance, newBackEndHousingAllowance);
      const newMaxPI = Math.max(0, newMaxTotalHousing - escrowMonthly);
      const newMaxLoan = calculateMaxLoanPrincipal(newMaxPI, mortgageRatePct, mortgageTermYears);
      const unlockedLoanPrincipal = roundCents(Math.max(0, newMaxLoan - maxLoanPrincipal));
      const dtiDropPerThousandPaid =
        bal > 0 ? Math.round((dtiDropPct / (bal / 1000)) * 100) / 100 : null;

      return {
        id: d.id,
        name: d.name,
        category: d.category,
        monthlyPayment: pmt,
        balance: bal,
        dtiDropPct,
        newBackEndDtiPct,
        unlockedLoanPrincipal,
        dtiDropPerThousandPaid,
      };
    })
    .sort((a, b) => {
      const scoreA = a.dtiDropPerThousandPaid ?? a.dtiDropPct;
      const scoreB = b.dtiDropPerThousandPaid ?? b.dtiDropPct;
      return scoreB - scoreA || b.dtiDropPct - a.dtiDropPct;
    });

  // What-if quick scenario
  const extraIncome = Math.max(0, input.whatIfExtraIncomeMonthly ?? 0);
  const debtReduced = Math.max(0, input.whatIfDebtReducedMonthly ?? 0);
  const newDebt = Math.max(0, input.whatIfNewDebtMonthly ?? 0);
  const wiIncome = roundCents(totalGrossMonthlyIncome + extraIncome);
  const wiNonHousing = roundCents(Math.max(0, nonHousingMonthlyDebt - debtReduced + newDebt));
  const wiTotalDebt = roundCents(housingMonthly + wiNonHousing);
  const wiBackEndDti = roundPct((wiTotalDebt / wiIncome) * 100);
  const wiFrontEndDti = roundPct((housingMonthly / wiIncome) * 100);
  const wiFrontAllow = wiIncome * (frontEndCapPct / 100);
  const wiBackAllow = Math.max(0, wiIncome * (maxBackEndCapPct / 100) - wiNonHousing);
  const wiMaxPI = Math.max(0, Math.min(wiFrontAllow, wiBackAllow) - escrowMonthly);
  const wiMaxLoan = calculateMaxLoanPrincipal(wiMaxPI, mortgageRatePct, mortgageTermYears);

  return {
    valid: true,
    profileId: input.profileId,
    frontEndCapPct,
    idealBackEndPct,
    maxBackEndCapPct,
    stretchedCapPct,
    totalGrossMonthlyIncome,
    totalGrossAnnualIncome,
    housingMonthly,
    housingMonthlyPIRaw,
    nonHousingMonthlyDebt,
    totalMonthlyDebt,
    postDebtMonthlyIncome,
    frontEndDtiPct,
    backEndDtiPct,
    ratingTier,
    frontEndStatus,
    remainingCapacityAtIdeal,
    remainingCapacityAtMax,
    maxTotalHousingAllowed,
    maxMortgagePIAllowed,
    maxLoanPrincipal,
    estimatedMaxHomePrice,
    payoffImpacts,
    whatIf: {
      incomeMonthly: wiIncome,
      debtMonthly: wiTotalDebt,
      backEndDtiPct: wiBackEndDti,
      frontEndDtiPct: wiFrontEndDti,
      dtiChangePct: roundPct(wiBackEndDti - backEndDtiPct),
      maxLoanPrincipal: wiMaxLoan,
      loanPowerDelta: roundCents(wiMaxLoan - maxLoanPrincipal),
    },
  };
}
