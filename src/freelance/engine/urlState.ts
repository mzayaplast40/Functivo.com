import type { CurrencyCode, FreelanceInput, SimulatorMode, TaxMode, VatMode } from "./types";
import { DEFAULT_FREELANCE_INPUT, SUPPORTED_CURRENCIES } from "./constants";
import { parseLocalizedNumber } from "./digits";

export function serializeFreelanceToQuery(input: FreelanceInput, prefix = ""): string {
  const p = new URLSearchParams();
  p.set(`${prefix}v`, "1");
  p.set(`${prefix}cur`, input.currency);
  p.set(`${prefix}m`, input.mode === "reverse" ? "r" : "f");
  p.set(`${prefix}h`, String(input.hoursPerWeek));
  p.set(`${prefix}d`, String(input.daysPerWeek));
  p.set(`${prefix}vac`, String(input.vacationWeeks));
  p.set(`${prefix}nb`, String(input.nonBillablePct));
  p.set(`${prefix}sw`, String(input.monthlySoftware));
  p.set(`${prefix}cw`, String(input.monthlyCoworking));
  p.set(`${prefix}ac`, String(input.monthlyAccounting));
  p.set(`${prefix}mk`, String(input.monthlyMarketing));
  p.set(`${prefix}eq`, String(input.equipmentCost));
  p.set(`${prefix}eql`, String(input.equipmentLifespanYears));
  p.set(`${prefix}hl`, String(input.annualHealthInsurance));
  p.set(`${prefix}ret`, String(input.retirementPct));
  p.set(`${prefix}buf`, String(input.benchBufferPct));
  p.set(`${prefix}res`, String(input.currentCashReserve));
  p.set(`${prefix}liv`, String(input.baselineLivingNet));
  p.set(`${prefix}dso`, String(input.dsoDays));
  p.set(`${prefix}tm`, input.taxMode === "flat" ? "fl" : "us");
  p.set(`${prefix}itx`, String(input.incomeTaxEffectivePct));
  p.set(`${prefix}stx`, String(input.seTaxEffectivePct));
  p.set(`${prefix}pf`, String(input.platformFeePct));
  p.set(`${prefix}bd`, String(input.badDebtPct));
  p.set(`${prefix}tgt`, String(input.targetNetIncome));
  p.set(`${prefix}fwh`, String(input.forwardHourlyRate));
  return p.toString();
}

export function deserializeFreelanceFromQuery(
  queryString: string,
  baseFallback: FreelanceInput = DEFAULT_FREELANCE_INPUT,
  prefix = ""
): FreelanceInput {
  try {
    const raw = queryString.startsWith("?") ? queryString.slice(1) : queryString;
    const p = new URLSearchParams(raw);

    const curCandidate = p.get(`${prefix}cur`);
    const currency: CurrencyCode =
      curCandidate && SUPPORTED_CURRENCIES.some((c) => c.code === curCandidate)
        ? (curCandidate as CurrencyCode)
        : baseFallback.currency;

    const modeStr = p.get(`${prefix}m`);
    const mode: SimulatorMode = modeStr === "f" ? "forward" : modeStr === "r" ? "reverse" : baseFallback.mode;

    const tmStr = p.get(`${prefix}tm`);
    const taxMode: TaxMode = tmStr === "us" ? "us_se_helper" : tmStr === "fl" ? "flat" : baseFallback.taxMode;

    const numVal = (key: string, fallback: number) => {
      const v = p.get(`${prefix}${key}`);
      if (v === null || v === undefined) return fallback;
      const parsed = parseLocalizedNumber(v);
      return Number.isFinite(parsed) ? parsed : fallback;
    };

    return {
      ...baseFallback,
      currency,
      mode,
      taxMode,
      hoursPerWeek: numVal("h", baseFallback.hoursPerWeek),
      daysPerWeek: numVal("d", baseFallback.daysPerWeek),
      vacationWeeks: numVal("vac", baseFallback.vacationWeeks),
      nonBillablePct: numVal("nb", baseFallback.nonBillablePct),
      monthlySoftware: numVal("sw", baseFallback.monthlySoftware),
      monthlyCoworking: numVal("cw", baseFallback.monthlyCoworking),
      monthlyAccounting: numVal("ac", baseFallback.monthlyAccounting),
      monthlyMarketing: numVal("mk", baseFallback.monthlyMarketing),
      equipmentCost: numVal("eq", baseFallback.equipmentCost),
      equipmentLifespanYears: numVal("eql", baseFallback.equipmentLifespanYears),
      annualHealthInsurance: numVal("hl", baseFallback.annualHealthInsurance),
      retirementPct: numVal("ret", baseFallback.retirementPct),
      benchBufferPct: numVal("buf", baseFallback.benchBufferPct),
      currentCashReserve: numVal("res", baseFallback.currentCashReserve),
      baselineLivingNet: numVal("liv", baseFallback.baselineLivingNet),
      dsoDays: numVal("dso", baseFallback.dsoDays),
      incomeTaxEffectivePct: numVal("itx", baseFallback.incomeTaxEffectivePct),
      seTaxEffectivePct: numVal("stx", baseFallback.seTaxEffectivePct),
      platformFeePct: numVal("pf", baseFallback.platformFeePct),
      badDebtPct: numVal("bd", baseFallback.badDebtPct),
      targetNetIncome: numVal("tgt", baseFallback.targetNetIncome),
      forwardHourlyRate: numVal("fwh", baseFallback.forwardHourlyRate),
    };
  } catch {
    return { ...baseFallback };
  }
}
