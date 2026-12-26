import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Helpers: UTC Date Parsing & Formatting (zero DST drift)                   */
/* -------------------------------------------------------------------------- */

function parseIsoDateUtc(raw: unknown, fallback: string): Date {
  const s = typeof raw === "string" ? raw.trim() : fallback;
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const year = Math.min(2100, Math.max(1950, Number(m[1])));
    const month = Math.min(12, Math.max(1, Number(m[2])));
    const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const day = Math.min(maxDay, Math.max(1, Number(m[3])));
    return new Date(Date.UTC(year, month - 1, day));
  }
  const [fy, fm, fd] = fallback.split("-").map(Number);
  return new Date(Date.UTC(fy, fm - 1, fd));
}

function addDaysUtc(base: Date, days: number): Date {
  const d = new Date(base.getTime());
  d.setUTCDate(d.getUTCDate() + Math.round(days));
  return d;
}

function formatDateShort(date: Date, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale === "pt-pt" ? "pt-PT" : locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/* -------------------------------------------------------------------------- */
/*  Helper: Multi-Debt Payoff Simulation Engine                               */
/* -------------------------------------------------------------------------- */

interface DebtInput {
  id: string;
  labelEn: string;
  labelAr: string;
  balance: number;
  apr: number;
  minPayment: number;
}

interface DebtSimResult {
  months: number;
  totalInterest: number;
  totalPaid: number;
  payoffOrder: string[];
  capped: boolean;
  yearlyBalances: number[];
  yearlyInterest: number[];
}

function simulateDebtPayoff(
  debtsInput: DebtInput[],
  extraMonthly: number,
  mode: "minimum" | "snowball" | "avalanche"
): DebtSimResult {
  const debts = debtsInput
    .filter((d) => d.balance > 0)
    .map((d) => ({ ...d, bal: d.balance, paidOff: false }));

  if (debts.length === 0) {
    return {
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      payoffOrder: [],
      capped: false,
      yearlyBalances: [0],
      yearlyInterest: [0],
    };
  }

  const totalMinBudget = debts.reduce((sum, d) => sum + Math.max(0, d.minPayment), 0);
  const fixedBudget = mode === "minimum" ? totalMinBudget : totalMinBudget + Math.max(0, extraMonthly);
  const MAX_MONTHS = 600;

  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const payoffOrder: string[] = [];
  const yearlyBalances: number[] = [];
  const yearlyInterest: number[] = [];

  while (debts.some((d) => d.bal > 0.01) && months < MAX_MONTHS) {
    months++;
    // 1. Accrue monthly interest
    for (const d of debts) {
      if (d.bal > 0.01) {
        const interest = d.bal * (Math.max(0, d.apr) / 100 / 12);
        d.bal += interest;
        totalInterest += interest;
      }
    }

    // 2. Pay required minimums first
    let remainingPool = mode === "minimum" ? 0 : fixedBudget;
    for (const d of debts) {
      if (d.bal <= 0.01) continue;
      const required = Math.max(0, d.minPayment);
      const payment = Math.min(d.bal, required);
      d.bal -= payment;
      totalPaid += payment;
      if (mode !== "minimum") {
        remainingPool = Math.max(0, remainingPool - payment);
      }
      if (d.bal <= 0.01 && !d.paidOff) {
        d.bal = 0;
        d.paidOff = true;
        payoffOrder.push(d.id);
      }
    }

    // 3. Allocate rollover + extra budget to target debt
    if (mode !== "minimum" && remainingPool > 0.01) {
      const active = debts.filter((d) => d.bal > 0.01);
      active.sort((a, b) => {
        if (mode === "snowball") return a.bal - b.bal || b.apr - a.apr;
        return b.apr - a.apr || a.bal - b.bal;
      });
      for (const d of active) {
        if (remainingPool <= 0.01) break;
        const extraPay = Math.min(d.bal, remainingPool);
        d.bal -= extraPay;
        remainingPool -= extraPay;
        totalPaid += extraPay;
        if (d.bal <= 0.01 && !d.paidOff) {
          d.bal = 0;
          d.paidOff = true;
          payoffOrder.push(d.id);
        }
      }
    }

    const totalRem = debts.reduce((sum, d) => sum + d.bal, 0);
    if (months % 12 === 0 || totalRem <= 0.01) {
      yearlyBalances.push(totalRem);
      yearlyInterest.push(totalInterest);
    }
  }

  return {
    months,
    totalInterest,
    totalPaid,
    payoffOrder,
    capped: debts.some((d) => d.bal > 0.01),
    yearlyBalances,
    yearlyInterest,
  };
}

export const GLOBAL_DEMAND_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Ovulation & Fertile Window Calculator (health)                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "ovulation-fertile-window",
    category: "health",
    name: "Ovulation & Fertile Window Calculator",
    nameAr: "حاسبة التبويض وأيام الخصوبة والدورة الشهرية",
    description:
      "Estimate your ovulation day, 6-day fertile window, peak fertility days, next period date, earliest reliable pregnancy test date, and a multi-cycle calendar schedule.",
    descriptionAr:
      "احسبي يوم التبويض المتوقع، ونافذة الخصوبة (6 أيام)، وأيام الذروة، وموعد الدورة القادمة، وأفضل وقت لإجراء اختبار الحمل مع جدول تقويمي لعدة دورات قادمة.",
    formula: "Ovulation = LMP + (Cycle Length − Luteal Phase); Fertile Window = O−5 to O",
    fields: [
      {
        key: "ovLastPeriod",
        label: "First Day of Last Period (YYYY-MM-DD)",
        labelAr: "أول يوم في آخر دورة شهرية (YYYY-MM-DD)",
        type: "text",
        defaultValue: "2026-12-01",
      },
      {
        key: "ovCycleLength",
        label: "Average Cycle Length (days)",
        labelAr: "متوسط طول الدورة (أيام)",
        defaultValue: 28,
        min: 21,
        max: 40,
        step: "1",
      },
      {
        key: "ovLutealDays",
        label: "Luteal Phase Length (days)",
        labelAr: "طول المرحلة الأصفرية (أيام)",
        defaultValue: 14,
        min: 10,
        max: 16,
        step: "1",
      },
      {
        key: "ovCyclesCount",
        label: "Upcoming Cycles to Schedule",
        labelAr: "عدد الدورات القادمة في الجدول",
        defaultValue: 4,
        min: 1,
        max: 6,
        step: "1",
      },
    ],
    examples: [
      {
        slug: "standard-28-day-cycle",
        title: "Standard 28-Day Cycle (14-Day Luteal Phase)",
        titleAr: "دورة قياسية 28 يوماً (مرحلة أصفرية 14 يوماً)",
        summary: "Shows ovulation on cycle day 14 with a 6-day fertile window from day 9 to day 14.",
        summaryAr: "يُظهر حدوث التبويض في اليوم 14 مع نافذة خصوبة من اليوم 9 حتى اليوم 14 من الدورة.",
        inputs: {
          ovLastPeriod: "2026-12-01",
          ovCycleLength: 28,
          ovLutealDays: 14,
          ovCyclesCount: 4,
        },
      },
      {
        slug: "longer-32-day-cycle",
        title: "Longer 32-Day Cycle (4-Month Calendar)",
        titleAr: "دورة أطول 32 يوماً (تقويم 4 دورات)",
        summary: "Illustrates how ovulation shifts to day 18 when the average cycle length is 32 days.",
        summaryAr: "يوضح انتقال موعد التبويض إلى اليوم 18 عندما يكون متوسط طول الدورة 32 يوماً.",
        inputs: {
          ovLastPeriod: "2026-11-15",
          ovCycleLength: 32,
          ovLutealDays: 14,
          ovCyclesCount: 4,
        },
      },
    ],
    compute: (v, locale) => {
      const lmp = parseIsoDateUtc(v.ovLastPeriod, "2026-12-01");
      const cycleLen = Math.min(40, Math.max(21, Math.round(num(v.ovCycleLength, 28))));
      const luteal = Math.min(16, Math.max(10, Math.round(num(v.ovLutealDays, 14))));
      const count = Math.min(6, Math.max(1, Math.round(num(v.ovCyclesCount, 4))));

      const ovOffset = Math.max(7, cycleLen - luteal);
      const ovDate = addDaysUtc(lmp, ovOffset);
      const fertileStart = addDaysUtc(ovDate, -5);
      const peakStart = addDaysUtc(ovDate, -2);
      const nextPeriod = addDaysUtc(lmp, cycleLen);
      const testDate = addDaysUtc(nextPeriod, 1);
      const estDueDate = addDaysUtc(lmp, 280 + (cycleLen - 28));

      const follicularBeforeFertile = Math.max(0, ovOffset - 5);
      const fertileDays = 6;
      const lutealDays = Math.max(0, cycleLen - ovOffset - 1);

      const rows: string[][] = [];
      for (let i = 0; i < count; i++) {
        const start = addDaysUtc(lmp, i * cycleLen);
        const ov = addDaysUtc(start, ovOffset);
        const fStart = addDaysUtc(ov, -5);
        const nPeriod = addDaysUtc(start, cycleLen);
        const tDate = addDaysUtc(nPeriod, 1);
        rows.push([
          `${pick(locale, "دورة", "Cycle")} ${i + 1}`,
          formatDateShort(start, locale),
          `${formatDateShort(fStart, locale)} – ${formatDateShort(ov, locale)}`,
          formatDateShort(ov, locale),
          formatDateShort(nPeriod, locale),
          formatDateShort(tDate, locale),
        ]);
      }

      const calendarDays = Array.from({ length: Math.min(35, cycleLen + 1) }, (_, idx) => {
        const dt = addDaysUtc(lmp, idx);
        const dayNum = idx + 1;
        let tag: "period" | "fertile" | "ovulation" | "next" | "normal" = "normal";
        let tip = `${pick(locale, "يوم", "Day")} ${dayNum} — ${formatDateShort(dt, locale)}`;
        if (idx < 5) {
          tag = "period";
          tip = `${pick(locale, "أيام الدورة", "Period Day")} · ${formatDateShort(dt, locale)}`;
        } else if (idx === ovOffset) {
          tag = "ovulation";
          tip = `${pick(locale, "ذروة التبويض المتوقع ★", "Peak Ovulation Day ★")} · ${formatDateShort(dt, locale)}`;
        } else if (idx >= ovOffset - 5 && idx < ovOffset) {
          tag = "fertile";
          tip = `${pick(locale, "نافذة خصوبة عالية", "High Fertility Window")} · ${formatDateShort(dt, locale)}`;
        } else if (idx === cycleLen) {
          tag = "next";
          tip = `${pick(locale, "بداية الدورة القادمة", "Next Period Start")} · ${formatDateShort(dt, locale)}`;
        }
        return {
          dayNum,
          dateLabel: `${dt.getUTCDate()}/${dt.getUTCMonth() + 1}`,
          tag,
          tooltip: tip,
        };
      });

      return {
        metrics: [
          {
            label: pick(locale, "يوم التبويض المتوقع", "Estimated Ovulation Day"),
            value: `${formatDateShort(ovDate, locale)} (${pick(locale, "اليوم", "Day")} ${ovOffset})`,
            highlight: true,
          },
          {
            label: pick(locale, "نافذة الخصوبة (6 أيام)", "Fertile Window (6 Days)"),
            value: `${formatDateShort(fertileStart, locale)} – ${formatDateShort(ovDate, locale)}`,
          },
          {
            label: pick(locale, "ذروة الخصوبة", "Peak Fertility Days"),
            value: `${formatDateShort(peakStart, locale)} – ${formatDateShort(ovDate, locale)}`,
          },
          {
            label: pick(locale, "موعد الدورة القادمة", "Next Period Start"),
            value: formatDateShort(nextPeriod, locale),
          },
          {
            label: pick(locale, "أبكر موعد لاختبار الحمل", "Earliest Reliable Test Date"),
            value: formatDateShort(testDate, locale),
          },
          {
            label: pick(locale, "تاريخ الولادة التقديري (عند الحمل)", "Est. Due Date (If Conceived)"),
            value: formatDateShort(estDueDate, locale),
          },
        ],
        calendar: {
          title: pick(locale, "تقويم الإباضة والخصوبة البصري للدورة الحالية", "Interactive Cycle & Fertility Calendar"),
          legend: {
            period: pick(locale, "أيام الدورة", "Period"),
            fertile: pick(locale, "خصوبة عالية", "Fertile Window"),
            ovulation: pick(locale, "يوم التبويض", "Ovulation Day"),
            next: pick(locale, "الدورة القادمة", "Next Period"),
          },
          days: calendarDays,
        },
        breakdown: [
          { label: "Follicular Phase (Days)", value: follicularBeforeFertile, color: "#60a5fa" },
          { label: "Fertile Window (Days)", value: fertileDays, color: "#ec4899" },
          { label: "Luteal Phase (Days)", value: lutealDays, color: "#8b5cf6" },
        ],
        schedule: {
          headers: ["Cycle", "Period Start", "Fertile Window", "Ovulation Day", "Next Period", "Test Date"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Debt Payoff Calculator: Snowball vs. Avalanche (finance)              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "debt-payoff-snowball-avalanche",
    category: "finance",
    name: "Debt Payoff Calculator (Snowball vs. Avalanche)",
    nameAr: "حاسبة سداد الديون وبطاقات الائتمان (كرة الثلج مقابل الانهيار)",
    description:
      "Compare the Debt Avalanche (highest APR first) and Debt Snowball (lowest balance first) payoff strategies against paying minimums only across up to three debts, showing total interest saved, payoff order, and debt-free timeline.",
    descriptionAr:
      "قارن بين استراتيجيتي سداد الديون: الانهيار الجليدي (الأعلى فائدة أولاً) وكرة الثلج (الأقل رصيداً أولاً) مقابل سداد الحد الأدنى فقط، لمعرفة إجمالي الفوائد الموفرة وترتيب السداد ومدة التخلص من الديون.",
    formula: "Budget = Σ MinPayments + Extra; Interestₜ = Balanceₜ × (APR ÷ 12)",
    fields: [
      {
        key: "dpStrategy",
        label: "Preferred Payoff Strategy",
        labelAr: "استراتيجية السداد المفضلة",
        type: "select",
        defaultValue: "avalanche",
        options: [
          { value: "avalanche", label: "Avalanche (Highest APR First)", labelAr: "الانهيار الجليدي (الأعلى فائدة أولاً)" },
          { value: "snowball", label: "Snowball (Smallest Balance First)", labelAr: "كرة الثلج (الأقل رصيداً أولاً)" },
        ],
      },
      {
        key: "dpExtra",
        label: "Extra Monthly Payment",
        labelAr: "مبلغ إضافي شهري للسداد",
        defaultValue: 250,
        min: 0,
        step: "25",
      },
      { key: "dpBal1", label: "Debt 1 Balance (e.g. Credit Card)", labelAr: "رصيد الدين 1 (مثلاً بطاقة ائتمان)", defaultValue: 4500, min: 0 },
      { key: "dpApr1", label: "Debt 1 APR (%)", labelAr: "نسبة الفائدة السنوية للدين 1 (%)", defaultValue: 22.9, min: 0, step: "0.1" },
      { key: "dpMin1", label: "Debt 1 Min Payment", labelAr: "الحد الأدنى الشهري للدين 1", defaultValue: 135, min: 0 },
      { key: "dpBal2", label: "Debt 2 Balance (e.g. Loan)", labelAr: "رصيد الدين 2 (مثلاً قرض شخصي)", defaultValue: 8200, min: 0 },
      { key: "dpApr2", label: "Debt 2 APR (%)", labelAr: "نسبة الفائدة السنوية للدين 2 (%)", defaultValue: 11.5, min: 0, step: "0.1" },
      { key: "dpMin2", label: "Debt 2 Min Payment", labelAr: "الحد الأدنى الشهري للدين 2", defaultValue: 220, min: 0 },
      { key: "dpBal3", label: "Debt 3 Balance (e.g. Store Card)", labelAr: "رصيد الدين 3 (مثلاً بطاقة متجر)", defaultValue: 1600, min: 0 },
      { key: "dpApr3", label: "Debt 3 APR (%)", labelAr: "نسبة الفائدة السنوية للدين 3 (%)", defaultValue: 18.0, min: 0, step: "0.1" },
      { key: "dpMin3", label: "Debt 3 Min Payment", labelAr: "الحد الأدنى الشهري للدين 3", defaultValue: 55, min: 0 },
    ],
    examples: [
      {
        slug: "avalanche-250-extra",
        title: "3-Debt Avalanche Plan with $250/mo Extra",
        titleAr: "خطة الانهيار الجليدي لـ 3 ديون مع 250 إضافي شهرياً",
        summary: "Targets the 22.9% credit card first to minimize total interest paid.",
        summaryAr: "تستهدف البطاقة الأعلى فائدة (22.9%) أولاً لتقليل إجمالي الفوائد المدفوعة لأدنى حد.",
        inputs: {
          dpStrategy: "avalanche",
          dpExtra: 250,
          dpBal1: 4500,
          dpApr1: 22.9,
          dpMin1: 135,
          dpBal2: 8200,
          dpApr2: 11.5,
          dpMin2: 220,
          dpBal3: 1600,
          dpApr3: 18.0,
          dpMin3: 55,
        },
      },
      {
        slug: "snowball-quick-win",
        title: "Snowball Quick-Win Strategy ($150/mo Extra)",
        titleAr: "خطة كرة الثلج للانتصارات السريعة (150 إضافي شهرياً)",
        summary: "Clears the smallest $1,600 balance first to build momentum and free cash flow.",
        summaryAr: "تسدد أصغر دين (1,600) أولاً لبناء الحماس وتحرير السيولة الشهرية سريعاً.",
        inputs: {
          dpStrategy: "snowball",
          dpExtra: 150,
          dpBal1: 4500,
          dpApr1: 22.9,
          dpMin1: 135,
          dpBal2: 8200,
          dpApr2: 11.5,
          dpMin2: 220,
          dpBal3: 1600,
          dpApr3: 18.0,
          dpMin3: 55,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const strategy = String(v.dpStrategy || "avalanche") === "snowball" ? "snowball" : "avalanche";
      const extra = Math.max(0, num(v.dpExtra, 250));

      const debts: DebtInput[] = [
        {
          id: "D1",
          labelEn: "Debt 1",
          labelAr: "الدين 1",
          balance: Math.max(0, num(v.dpBal1, 4500)),
          apr: Math.max(0, num(v.dpApr1, 22.9)),
          minPayment: Math.max(0, num(v.dpMin1, 135)),
        },
        {
          id: "D2",
          labelEn: "Debt 2",
          labelAr: "الدين 2",
          balance: Math.max(0, num(v.dpBal2, 8200)),
          apr: Math.max(0, num(v.dpApr2, 11.5)),
          minPayment: Math.max(0, num(v.dpMin2, 220)),
        },
        {
          id: "D3",
          labelEn: "Debt 3",
          labelAr: "الدين 3",
          balance: Math.max(0, num(v.dpBal3, 1600)),
          apr: Math.max(0, num(v.dpApr3, 18.0)),
          minPayment: Math.max(0, num(v.dpMin3, 55)),
        },
      ];

      const totalPrincipal = debts.reduce((s, d) => s + d.balance, 0);
      const totalMonthly = debts.reduce((s, d) => s + (d.balance > 0 ? d.minPayment : 0), 0) + extra;

      const minRes = simulateDebtPayoff(debts, 0, "minimum");
      const snowRes = simulateDebtPayoff(debts, extra, "snowball");
      const avalRes = simulateDebtPayoff(debts, extra, "avalanche");
      const sel = strategy === "snowball" ? snowRes : avalRes;

      const interestSavedVsMin = Math.max(0, minRes.totalInterest - sel.totalInterest);
      const monthsSavedVsMin = Math.max(0, minRes.months - sel.months);
      const avalSavingsVsSnow = snowRes.totalInterest - avalRes.totalInterest;

      const formatMonths = (m: number, capped: boolean) => {
        if (capped) return `> ${Math.floor(m / 12)} ${pick(locale, "سنة", "yrs")}`;
        const y = Math.floor(m / 12);
        const rem = m % 12;
        if (y === 0) return `${rem} ${pick(locale, "شهر", "mo")}`;
        return `${m} ${pick(locale, "شهر", "mo")} (${y}${pick(locale, "س", "y")} ${rem}${pick(locale, "ش", "m")})`;
      };

      const orderStr =
        sel.payoffOrder.length > 0
          ? sel.payoffOrder.join(" → ")
          : "—";

      const maxYears = Math.min(
        15,
        Math.max(minRes.yearlyBalances.length, snowRes.yearlyBalances.length, avalRes.yearlyBalances.length)
      );
      const rows: string[][] = [];
      for (let i = 0; i < maxYears; i++) {
        const minBal = minRes.yearlyBalances[i] ?? 0;
        const snowBal = snowRes.yearlyBalances[i] ?? 0;
        const avalBal = avalRes.yearlyBalances[i] ?? 0;
        const selInt = sel.yearlyInterest[Math.min(i, sel.yearlyInterest.length - 1)] ?? sel.totalInterest;
        rows.push([
          `${pick(locale, "السنة", "Year")} ${i + 1}`,
          formatLocalizedCurrency(minBal, locale, preferredCurrency),
          formatLocalizedCurrency(snowBal, locale, preferredCurrency),
          formatLocalizedCurrency(avalBal, locale, preferredCurrency),
          formatLocalizedCurrency(selInt, locale, preferredCurrency),
        ]);
      }

      return {
        metrics: [
          {
            label: pick(locale, "المدة حتى التحرر من الديون", "Time to Debt-Free"),
            value: formatMonths(sel.months, sel.capped),
            highlight: true,
          },
          {
            label: pick(locale, "الفوائد الموفرة مقارنة بالحد الأدنى", "Interest Saved vs. Minimums"),
            value: formatLocalizedCurrency(interestSavedVsMin, locale, preferredCurrency),
          },
          {
            label: pick(locale, "إجمالي الفوائد (الاستراتيجية المختارة)", "Total Interest (Selected)"),
            value: formatLocalizedCurrency(sel.totalInterest, locale, preferredCurrency),
          },
          {
            label: pick(locale, "الأشهر الموفرة", "Months Saved vs. Minimums"),
            value: `${monthsSavedVsMin} ${pick(locale, "شهر", "mo")}`,
          },
          {
            label: pick(locale, "فرق الانهيار عن كرة الثلج", "Avalanche Savings vs. Snowball"),
            value: formatLocalizedCurrency(Math.abs(avalSavingsVsSnow), locale, preferredCurrency),
          },
          {
            label: pick(locale, "ترتيب السداد / إجمالي القسط الشهري", "Payoff Order / Monthly Budget"),
            value: `${orderStr} · ${formatLocalizedCurrency(totalMonthly, locale, preferredCurrency)}`,
          },
        ],
        breakdown: [
          { label: "Total Debt Principal", value: Number(totalPrincipal.toFixed(2)), color: "#0ea5e9" },
          { label: "Total Interest Paid", value: Number(sel.totalInterest.toFixed(2)), color: "#f97316" },
        ],
        schedule: {
          headers: ["Period", "Minimums Balance", "Snowball Balance", "Avalanche Balance", "Interest (Selected)"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Zakat & Nisab Calculator (practical)                                  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "zakat-nisab-calculator",
    category: "practical",
    name: "Zakat & Nisab Wealth Calculator",
    nameAr: "حاسبة الزكاة والنصاب الشرعي (الذهب والفضة والمال)",
    description:
      "Calculate your annual 2.5% Zakat accurately across cash, bank balances, gold, silver, investments, and business inventory minus short-term liabilities, with selectable Gold (85g) or Silver (595g) Nisab thresholds.",
    descriptionAr:
      "احسب مقدار الزكاة السنوية (2.5%) بدقة على النقد والأرصدة البنكية والذهب والفضة والاستثمارات وعروض التجارة بعد خصم الديون المستحقة، مع إمكانية اختيار نصاب الذهب (85 جم) أو الفضة (595 جم).",
    formula: "Zakat Due = (Total Zakatable Assets − Liabilities) × 2.5%  [if Net ≥ Nisab]",
    fields: [
      {
        key: "zkStandard",
        label: "Nisab Benchmark Standard",
        labelAr: "معيار حساب النصاب",
        type: "select",
        defaultValue: "gold",
        options: [
          { value: "gold", label: "Gold Standard (85 g pure gold)", labelAr: "نصاب الذهب (85 جرام ذهب خالص)" },
          { value: "silver", label: "Silver Standard (595 g pure silver)", labelAr: "نصاب الفضة (595 جرام فضة خالصة)" },
        ],
      },
      { key: "zkGoldPricePerG", label: "24k Gold Price per Gram", labelAr: "سعر جرام الذهب عيار 24", defaultValue: 92, min: 0, step: "0.5" },
      { key: "zkSilverPricePerG", label: "Silver Price per Gram", labelAr: "سعر جرام الفضة النقية", defaultValue: 1.05, min: 0, step: "0.05" },
      { key: "zkCash", label: "Cash & Bank Balances", labelAr: "النقد والأرصدة البنكية", defaultValue: 12000, min: 0 },
      { key: "zkGoldGrams", label: "Gold Owned (grams, 24k equiv.)", labelAr: "وزن الذهب المملوك (جرام عيار 24)", defaultValue: 40, min: 0, step: "0.5" },
      { key: "zkSilverGrams", label: "Silver Owned (grams)", labelAr: "وزن الفضة المملوكة (جرام)", defaultValue: 0, min: 0, step: "1" },
      { key: "zkInvestments", label: "Stocks, Funds & Crypto", labelAr: "الأسهم والصناديق والعملات الرقمية", defaultValue: 18500, min: 0 },
      { key: "zkInventory", label: "Business Inventory & Receivables", labelAr: "بضائع التجارة والديون المرجوة", defaultValue: 4500, min: 0 },
      { key: "zkDebts", label: "Immediate Due Debts / Liabilities", labelAr: "الديون والالتزامات المستحقة فوراً", defaultValue: 3000, min: 0 },
    ],
    examples: [
      {
        slug: "gold-nisab-portfolio",
        title: "Savings, Gold & Stocks (Gold Nisab 85g)",
        titleAr: "مدخرات وذهب وأسهم (نصاب الذهب 85 جرام)",
        summary: "Full multi-asset annual Zakat calculation after deducting immediate liabilities.",
        summaryAr: "حساب سنوي شامل للزكاة عبر النقد والذهب والاستثمارات بعد خصم الديون المستحقة.",
        inputs: {
          zkStandard: "gold",
          zkGoldPricePerG: 92,
          zkSilverPricePerG: 1.05,
          zkCash: 12000,
          zkGoldGrams: 40,
          zkSilverGrams: 0,
          zkInvestments: 18500,
          zkInventory: 4500,
          zkDebts: 3000,
        },
      },
      {
        slug: "silver-nisab-savings",
        title: "Household Cash Savings (Silver Nisab 595g)",
        titleAr: "مدخرات أسرية نقدية (نصاب الفضة 595 جرام)",
        summary: "Demonstrates eligibility using the more conservative 595g silver Nisab benchmark.",
        summaryAr: "يوضح استحقاق الزكاة باستخدام نصاب الفضة (595 جم) الأكثر احتياطاً لصالح الفقراء.",
        inputs: {
          zkStandard: "silver",
          zkGoldPricePerG: 92,
          zkSilverPricePerG: 1.05,
          zkCash: 6500,
          zkGoldGrams: 12,
          zkSilverGrams: 150,
          zkInvestments: 0,
          zkInventory: 0,
          zkDebts: 800,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const standard = String(v.zkStandard || "gold") === "silver" ? "silver" : "gold";
      const goldPrice = Math.max(0, num(v.zkGoldPricePerG, 92));
      const silverPrice = Math.max(0, num(v.zkSilverPricePerG, 1.05));
      const cash = Math.max(0, num(v.zkCash, 12000));
      const goldVal = Math.max(0, num(v.zkGoldGrams, 40)) * goldPrice;
      const silverVal = Math.max(0, num(v.zkSilverGrams, 0)) * silverPrice;
      const investments = Math.max(0, num(v.zkInvestments, 18500));
      const inventory = Math.max(0, num(v.zkInventory, 4500));
      const debts = Math.max(0, num(v.zkDebts, 3000));

      const goldNisab = 85 * goldPrice;
      const silverNisab = 595 * silverPrice;
      const nisabThreshold = standard === "silver" ? silverNisab : goldNisab;

      const totalAssets = cash + goldVal + silverVal + investments + inventory;
      const netZakatable = Math.max(0, totalAssets - debts);
      const isEligible = nisabThreshold > 0 && netZakatable >= nisabThreshold;
      const zakatDue = isEligible ? netZakatable * 0.025 : 0;
      const monthlyReserve = zakatDue / 12;

      const share = (amt: number) => (totalAssets > 0 ? `${fmt((amt / totalAssets) * 100, locale, 1)}%` : "0%");

      const assetRows: string[][] = [
        [
          pick(locale, "النقد والأرصدة البنكية", "Cash & Bank Balances"),
          formatLocalizedCurrency(cash, locale, preferredCurrency),
          share(cash),
          formatLocalizedCurrency(isEligible ? cash * 0.025 : 0, locale, preferredCurrency),
        ],
        [
          pick(locale, "قيمة الذهب (24 قيراط)", "Gold Value (24k equiv.)"),
          formatLocalizedCurrency(goldVal, locale, preferredCurrency),
          share(goldVal),
          formatLocalizedCurrency(isEligible ? goldVal * 0.025 : 0, locale, preferredCurrency),
        ],
        [
          pick(locale, "قيمة الفضة", "Silver Value"),
          formatLocalizedCurrency(silverVal, locale, preferredCurrency),
          share(silverVal),
          formatLocalizedCurrency(isEligible ? silverVal * 0.025 : 0, locale, preferredCurrency),
        ],
        [
          pick(locale, "الأسهم والصناديق والاستثمارات", "Stocks, Funds & Crypto"),
          formatLocalizedCurrency(investments, locale, preferredCurrency),
          share(investments),
          formatLocalizedCurrency(isEligible ? investments * 0.025 : 0, locale, preferredCurrency),
        ],
        [
          pick(locale, "عروض التجارة والديون المرجوة", "Business Inventory & Receivables"),
          formatLocalizedCurrency(inventory, locale, preferredCurrency),
          share(inventory),
          formatLocalizedCurrency(isEligible ? inventory * 0.025 : 0, locale, preferredCurrency),
        ],
        [
          pick(locale, "تُخصم: الديون المستحقة فوراً", "Less: Immediate Liabilities"),
          `− ${formatLocalizedCurrency(debts, locale, preferredCurrency)}`,
          "—",
          `− ${formatLocalizedCurrency(isEligible ? debts * 0.025 : 0, locale, preferredCurrency)}`,
        ],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي الزكاة المستحقة (2.5%)", "Total Zakat Due (2.5%)"),
            value: formatLocalizedCurrency(zakatDue, locale, preferredCurrency),
            highlight: true,
          },
          {
            label: pick(locale, "حالة بلوغ النصاب", "Nisab Eligibility"),
            value: isEligible
              ? pick(locale, "تجب الزكاة (بلغ النصاب) ✓", "Zakat Due (Above Nisab) ✓")
              : pick(locale, "دون النصاب — لا زكاة", "Below Nisab — No Zakat Due"),
          },
          {
            label: pick(locale, "صافي الوعاء الزكوي", "Net Zakatable Wealth"),
            value: formatLocalizedCurrency(netZakatable, locale, preferredCurrency),
          },
          {
            label: pick(locale, "قيمة النصاب المختار", "Selected Nisab Threshold"),
            value: `${formatLocalizedCurrency(nisabThreshold, locale, preferredCurrency)} (${standard === "silver" ? "595g Ag" : "85g Au"})`,
          },
          {
            label: pick(locale, "إجمالي الأصول قبل الخصم", "Gross Zakatable Assets"),
            value: formatLocalizedCurrency(totalAssets, locale, preferredCurrency),
          },
          {
            label: pick(locale, "التخصيص الشهري المقترح", "Monthly Reserve Equivalent"),
            value: formatLocalizedCurrency(monthlyReserve, locale, preferredCurrency),
          },
        ],
        breakdown: [
          { label: "Cash & Bank", value: Number(cash.toFixed(2)), color: "#10b981" },
          { label: "Gold & Silver", value: Number((goldVal + silverVal).toFixed(2)), color: "#f59e0b" },
          { label: "Investments & Trade", value: Number((investments + inventory).toFixed(2)), color: "#6366f1" },
        ],
        schedule: {
          headers: ["Asset Class", "Gross Value", "Share of Assets", "Zakat (2.5%)"],
          rows: assetRows,
        },
      };
    },
  },
];
