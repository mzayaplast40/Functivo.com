import { type CalculatorDefinition, cur, fmt, num, pct } from "@/lib/calc-suites/types";
import { LOCALES, type LocaleCode } from "@/i18n/translations";

function isLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function parseYmd(raw: string, fallback = "2026-06-15"): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) {
    const f = fallback.split("-").map(Number);
    return new Date(Date.UTC(f[0], f[1] - 1, f[2]));
  }
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(dt.getTime())) {
    const f = fallback.split("-").map(Number);
    return new Date(Date.UTC(f[0], f[1] - 1, f[2]));
  }
  return dt;
}

function formatYmd(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getIsoWeek(dt: Date): number {
  const tmp = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  return Math.ceil((((tmp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function getDayOfYear(dt: Date): number {
  const start = Date.UTC(dt.getUTCFullYear(), 0, 0);
  return Math.floor((dt.getTime() - start) / 86400000);
}

function formatClock(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatHms(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? "-" : "";
  const abs = Math.abs(Math.round(totalSeconds));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatUtcOffset(offset: number): string {
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  const hrs = Math.floor(abs);
  const mins = Math.round((abs - hrs) * 60);
  return mins > 0 ? `UTC${sign}${hrs}:${String(mins).padStart(2, "0")}` : `UTC${sign}${hrs}`;
}

function getWeekdayLabel(dt: Date, locale: LocaleCode): string {
  try {
    return new Intl.DateTimeFormat(LOCALES[locale].intlTag, {
      weekday: "long",
      timeZone: "UTC",
    }).format(dt);
  } catch {
    return dt.toUTCString().slice(0, 3);
  }
}

export const DATETIME_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "time-duration-adder",
    category: "datetime",
    name: "Time Duration Adder & Subtractor",
    nameAr: "حاسبة جمع وطرح الساعات والدقائق والثواني",
    description:
      "Add or subtract two HH:MM:SS durations and instantly view decimal hours, total minutes, total seconds, and workday share.",
    descriptionAr:
      "اجمع أو اطرح مدتين زمنيتين (ساعة:دقيقة:ثانية) واعرف الناتج بالساعات العشرية والدقائق والثواني ونسبته من يوم العمل.",
    formula: "Total Sec = (H1 ± H2)×3600 + (M1 ± M2)×60 + (S1 ± S2)",
    fields: [
      { key: "h1", label: "Hours (A)", labelAr: "الساعات (الأولى)", defaultValue: 4, min: 0 },
      { key: "m1", label: "Minutes (A)", labelAr: "الدقائق (الأولى)", defaultValue: 45, min: 0, max: 59 },
      { key: "s1", label: "Seconds (A)", labelAr: "الثواني (الأولى)", defaultValue: 30, min: 0, max: 59 },
      {
        key: "timeOp",
        label: "Operation",
        labelAr: "العملية",
        type: "select",
        defaultValue: "add",
        options: [
          { value: "add", label: "Add (A + B)", labelAr: "جمع (أ + ب)" },
          { value: "sub", label: "Subtract (A − B)", labelAr: "طرح (أ − ب)" },
        ],
      },
      { key: "h2", label: "Hours (B)", labelAr: "الساعات (الثانية)", defaultValue: 2, min: 0 },
      { key: "m2", label: "Minutes (B)", labelAr: "الدقائق (الثانية)", defaultValue: 35, min: 0, max: 59 },
      { key: "s2", label: "Seconds (B)", labelAr: "الثواني (الثانية)", defaultValue: 45, min: 0, max: 59 },
    ],
    examples: [
      {
        slug: "video-edit-sum",
        title: "4:45:30 + 2:35:45 Total Runtime",
        titleAr: "جمع مدتين: 4:45:30 + 2:35:45",
        summary: "Exact combined length expressed in HH:MM:SS and decimal hours.",
        summaryAr: "إجمالي المدة الزمنية بالدقائق والساعات العشرية والثواني.",
        inputs: { h1: 4, m1: 45, s1: 30, timeOp: "add", h2: 2, m2: 35, s2: 45 },
      },
    ],
    compute: (v, locale) => {
      const secA = num(v.h1, 4) * 3600 + num(v.m1, 45) * 60 + num(v.s1, 30);
      const secB = num(v.h2, 2) * 3600 + num(v.m2, 35) * 60 + num(v.s2, 45);
      const isSub = String(v.timeOp || "add") === "sub";
      const resultSec = isSub ? secA - secB : secA + secB;
      const absSec = Math.abs(resultSec);
      const decHours = resultSec / 3600;
      const totalMin = resultSec / 60;
      const workdayPct = (absSec / (8 * 3600)) * 100;
      const dayPct = (absSec / 86400) * 100;

      return {
        metrics: [
          { label: "Result Duration", value: formatHms(resultSec), highlight: true },
          { label: "Decimal Hours", value: `${fmt(decHours, locale, 3)} h` },
          { label: "Total Minutes", value: `${fmt(totalMin, locale, 2)} min` },
          { label: "Total Seconds", value: `${fmt(resultSec, locale, 0)} s` },
          { label: "Share of 8h Workday", value: pct(workdayPct, locale, 1) },
          { label: "Share of 24h Day", value: pct(dayPct, locale, 1) },
        ],
        schedule: {
          headers: ["Component", "HH:MM:SS", "Seconds", "Hours"],
          rows: [
            ["Duration A", formatHms(secA), fmt(secA, locale, 0), fmt(secA / 3600, locale, 2)],
            ["Duration B", formatHms(secB), fmt(secB, locale, 0), fmt(secB / 3600, locale, 2)],
            [isSub ? "A − B" : "A + B", formatHms(resultSec), fmt(resultSec, locale, 0), fmt(decHours, locale, 2)],
          ],
        },
      };
    },
  },
  {
    slug: "work-hours-timesheet",
    category: "datetime",
    name: "Work Hours, Break & Overtime Timesheet",
    nameAr: "حاسبة ساعات العمل والاستراحة والعمل الإضافي",
    description:
      "Calculate net daily shift hours after unpaid breaks, weekly regular vs. overtime hours, and estimated gross weekly and monthly earnings.",
    descriptionAr:
      "احسب صافي ساعات الدوام بعد خصم الاستراحة، والساعات الأسبوعية الأساسية والإضافية والأجر التقديري الأسبوعي والشهري.",
    formula: "Net Shift = (End − Start) − Unpaid Break",
    fields: [
      { key: "startHour", label: "Shift Start Hour (0–23)", labelAr: "ساعة بدء الدوام (0–23)", defaultValue: 9, min: 0, max: 23 },
      { key: "startMin", label: "Shift Start Minute", labelAr: "دقيقة بدء الدوام", defaultValue: 0, min: 0, max: 59 },
      { key: "endHour", label: "Shift End Hour (0–23)", labelAr: "ساعة نهاية الدوام (0–23)", defaultValue: 18, min: 0, max: 23 },
      { key: "endMin", label: "Shift End Minute", labelAr: "دقيقة نهاية الدوام", defaultValue: 30, min: 0, max: 59 },
      { key: "breakMin", label: "Unpaid Break (Minutes)", labelAr: "الاستراحة غير المدفوعة (دقائق)", defaultValue: 45, min: 0, max: 240 },
      { key: "daysPerWeek", label: "Work Days / Week", labelAr: "أيام العمل أسبوعياً", defaultValue: 5, min: 1, max: 7 },
      { key: "hourlyRate", label: "Hourly Rate", labelAr: "الأجر بالساعة", defaultValue: 25, step: "0.5", min: 0 },
    ],
    examples: [
      {
        slug: "standard-9to630",
        title: "09:00–18:30 Shift (45 min Break)",
        titleAr: "دوام 09:00–18:30 مع استراحة 45 دقيقة",
        summary: "43.75 net hours/week including 3.75 overtime hours at 1.5×.",
        summaryAr: "إجمالي 43.75 ساعة أسبوعياً منها 3.75 ساعات عمل إضافي.",
        inputs: { startHour: 9, startMin: 0, endHour: 18, endMin: 30, breakMin: 45, daysPerWeek: 5, hourlyRate: 25 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const startTotal = num(v.startHour, 9) * 60 + num(v.startMin, 0);
      const endTotal = num(v.endHour, 18) * 60 + num(v.endMin, 30);
      const brk = Math.max(0, num(v.breakMin, 45));
      const days = Math.min(7, Math.max(1, Math.round(num(v.daysPerWeek, 5))));
      const rate = Math.max(0, num(v.hourlyRate, 25));

      let grossMin = endTotal - startTotal;
      if (grossMin <= 0) grossMin += 1440; // overnight shift
      const netDayHours = Math.max(0, (grossMin - brk) / 60);
      const weeklyHours = netDayHours * days;
      const regularHrs = Math.min(40, weeklyHours);
      const overtimeHrs = Math.max(0, weeklyHours - 40);
      const weeklyPay = regularHrs * rate + overtimeHrs * rate * 1.5;
      const monthlyPay = weeklyPay * 4.333;

      const rows = Array.from({ length: days }, (_, i) => {
        const cum = (i + 1) * netDayHours;
        return [
          `D${i + 1}`,
          `${formatClock(startTotal)} – ${formatClock(endTotal)}`,
          `${fmt(netDayHours, locale, 2)} h`,
          `${fmt(cum, locale, 2)} h`,
        ];
      });

      return {
        metrics: [
          { label: "Daily Net Hours", value: `${fmt(netDayHours, locale, 2)} h`, highlight: true },
          { label: "Weekly Total Hours", value: `${fmt(weeklyHours, locale, 2)} h` },
          { label: "Regular Hours (≤40)", value: `${fmt(regularHrs, locale, 2)} h` },
          { label: "Overtime Hours (1.5×)", value: `${fmt(overtimeHrs, locale, 2)} h` },
          { label: "Weekly Gross Pay", value: cur(weeklyPay, locale, preferredCurrency) },
          { label: "Est. Monthly Gross Pay", value: cur(monthlyPay, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Regular Hours", value: regularHrs, color: "#0ea5e9" },
          { label: "Overtime Hours", value: overtimeHrs, color: "#d97706" },
        ],
        schedule: {
          headers: ["Day", "Shift Window", "Net Hours", "Cumulative"],
          rows,
        },
      };
    },
  },
  {
    slug: "date-add-subtract",
    category: "datetime",
    name: "Add or Subtract Days, Weeks, Months & Years",
    nameAr: "حاسبة إضافة وطرح الأيام والأسابيع والأشهر والسنوات",
    description:
      "Add or subtract exact combinations of years, months, weeks, and days from any starting date to get the resulting date, weekday, and ISO week.",
    descriptionAr:
      "أضف أو اطرح عدداً محدداً من السنوات والأشهر والأسابيع والأيام من أي تاريخ للحصول على التاريخ الجديد واليوم ورقم الأسبوع.",
    formula: "Result Date = Start Date ± (Y, M, W×7 + D)",
    fields: [
      { key: "baseDate", label: "Start Date (YYYY-MM-DD)", labelAr: "التاريخ الأساسي (YYYY-MM-DD)", type: "text", defaultValue: "2026-01-15" },
      {
        key: "dateDir",
        label: "Direction",
        labelAr: "الاتجاه",
        type: "select",
        defaultValue: "add",
        options: [
          { value: "add", label: "Add (+)", labelAr: "إضافة (+)" },
          { value: "sub", label: "Subtract (−)", labelAr: "طرح (−)" },
        ],
      },
      { key: "addYears", label: "Years", labelAr: "سنوات", defaultValue: 0, min: 0 },
      { key: "addMonths", label: "Months", labelAr: "أشهر", defaultValue: 3, min: 0 },
      { key: "addWeeks", label: "Weeks", labelAr: "أسابيع", defaultValue: 2, min: 0 },
      { key: "addDays", label: "Days", labelAr: "أيام", defaultValue: 10, min: 0 },
    ],
    examples: [
      {
        slug: "project-deadline-offset",
        title: "90-Day + 2-Week Contract End Date",
        titleAr: "موعد تسليم بعد 3 أشهر وأسبوعين و10 أيام",
        summary: "Quickly project deadlines, warranties, and contract renewals.",
        summaryAr: "تحديد مواعيد التسليم والضمانات وتجديد العقود بدقة.",
        inputs: { baseDate: "2026-01-15", dateDir: "add", addYears: 0, addMonths: 3, addWeeks: 2, addDays: 10 },
      },
    ],
    compute: (v, locale) => {
      const start = parseYmd(String(v.baseDate || "2026-01-15"), "2026-01-15");
      const sign = String(v.dateDir || "add") === "sub" ? -1 : 1;
      const yrs = Math.max(0, Math.round(num(v.addYears, 0)));
      const mos = Math.max(0, Math.round(num(v.addMonths, 3)));
      const wks = Math.max(0, Math.round(num(v.addWeeks, 2)));
      const dys = Math.max(0, Math.round(num(v.addDays, 10)));

      const result = new Date(start.getTime());
      result.setUTCFullYear(result.getUTCFullYear() + sign * yrs);
      result.setUTCMonth(result.getUTCMonth() + sign * mos);
      result.setUTCDate(result.getUTCDate() + sign * (wks * 7 + dys));

      const dayDiff = Math.round((result.getTime() - start.getTime()) / 86400000);
      const weekday = getWeekdayLabel(result, locale);
      const weekNum = getIsoWeek(result);
      const doy = getDayOfYear(result);

      const offsets = [7, 14, 30, 60, 90, 180, 365];
      const rows = offsets.map((d) => {
        const dt = new Date(start.getTime() + sign * d * 86400000);
        return [
          `${sign > 0 ? "+" : "−"}${d} d`,
          formatYmd(dt),
          getWeekdayLabel(dt, locale),
          `W${getIsoWeek(dt)}`,
        ];
      });

      return {
        metrics: [
          { label: "Resulting Date", value: formatYmd(result), highlight: true },
          { label: "Day of Week", value: weekday },
          { label: "Total Days Shifted", value: `${dayDiff >= 0 ? "+" : ""}${fmt(dayDiff, locale, 0)} d` },
          { label: "ISO Week Number", value: `W${weekNum}` },
          { label: "Day of Year", value: `${doy} / ${isLeap(result.getUTCFullYear()) ? 366 : 365}` },
        ],
        schedule: {
          headers: ["Offset", "Date", "Weekday", "Week"],
          rows,
        },
      };
    },
  },
  {
    slug: "unix-timestamp-converter",
    category: "datetime",
    name: "Unix Epoch Timestamp ↔ Date Converter",
    nameAr: "محول الطابع الزمني Unix Timestamp ↔ التاريخ",
    description:
      "Convert Unix epoch seconds or milliseconds into ISO-8601 UTC dates—or convert any date string back into Unix timestamps.",
    descriptionAr:
      "حوّل الطابع الزمني Unix بالثواني أو المللي ثانية إلى تاريخ UTC قياسي أو العكس بدقة للمطورين والأنظمة.",
    formula: "ISO UTC = 1970-01-01T00:00:00Z + Timestamp (ms)",
    fields: [
      {
        key: "epochMode",
        label: "Conversion Direction",
        labelAr: "اتجاه التحويل",
        type: "select",
        defaultValue: "tsToDate",
        options: [
          { value: "tsToDate", label: "Unix Timestamp → UTC Date", labelAr: "Unix Timestamp ← تاريخ UTC" },
          { value: "dateToTs", label: "ISO Date → Unix Timestamp", labelAr: "تاريخ ISO ← Unix Timestamp" },
        ],
      },
      { key: "epochInput", label: "Unix Timestamp (sec/ms) or YYYY-MM-DD", labelAr: "القيمة (ثوانٍ/مللي ثانية أو تاريخ)", type: "text", defaultValue: "1797600000" },
    ],
    examples: [
      {
        slug: "sample-epoch-2026",
        title: "Epoch 1797600000 → UTC Date",
        titleAr: "تحويل الطابع الزمني 1797600000 إلى تاريخ",
        summary: "Automatically detects 10-digit seconds vs 13-digit milliseconds.",
        summaryAr: "يتعرف تلقائياً على الطابع الزمني بالثواني أو المللي ثانية.",
        inputs: { epochMode: "tsToDate", epochInput: "1797600000" },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.epochMode || "tsToDate");
      const raw = String(v.epochInput || "1797600000").trim();
      let dt: Date;

      if (mode === "dateToTs") {
        const parsed = Date.parse(raw.includes("T") ? raw : `${raw}T00:00:00Z`);
        dt = Number.isNaN(parsed) ? new Date(Date.UTC(2026, 11, 18)) : new Date(parsed);
      } else {
        const numeric = Number(raw);
        if (!Number.isFinite(numeric)) {
          return {
            metrics: [{ label: "Validation Status", value: "Invalid Timestamp", highlight: true }],
          };
        }
        const ms = Math.abs(numeric) >= 1e12 ? numeric : numeric * 1000;
        dt = new Date(ms);
      }

      if (Number.isNaN(dt.getTime())) {
        return {
          metrics: [{ label: "Validation Status", value: "Invalid Date / Timestamp", highlight: true }],
        };
      }

      const sec = Math.floor(dt.getTime() / 1000);
      const ms = dt.getTime();
      const iso = dt.toISOString();
      const weekday = getWeekdayLabel(dt, locale);

      return {
        metrics: [
          { label: "UTC ISO-8601 Date", value: iso.replace(".000Z", "Z"), highlight: true },
          { label: "Unix Seconds", value: String(sec) },
          { label: "Unix Milliseconds", value: String(ms) },
          { label: "Weekday (UTC)", value: weekday },
          { label: "ISO Week Number", value: `W${getIsoWeek(dt)}` },
        ],
        schedule: {
          headers: ["Milestone", "Date (UTC)", "Unix Seconds"],
          rows: [
            ["Unix Epoch Start", "1970-01-01", "0"],
            ["Year 2000 (Y2K)", "2000-01-01", "946684800"],
            ["Year 2025", "2025-01-01", "1735689600"],
            ["Year 2030", "2030-01-01", "1893456000"],
            ["32-Bit Limit (Y2K38)", "2038-01-19", "2147483647"],
          ],
        },
      };
    },
  },
  {
    slug: "countdown-to-event",
    category: "datetime",
    name: "Event Countdown & Milestone Calculator",
    nameAr: "حاسبة العد التنازلي للمناسبات والمواعيد",
    description:
      "Measure exact days, weeks, months, hours, and estimated business days between two dates for launches, exams, weddings, or trips.",
    descriptionAr:
      "احسب المدة المتبقية بدقة بالأيام والأسابيع والأشهر والساعات وأيام العمل حتى أي مناسبة أو إطلاق مشروع أو سفر.",
    formula: "Remaining = Target Date − Start Date",
    fields: [
      { key: "fromDate", label: "From Date (YYYY-MM-DD)", labelAr: "من تاريخ (YYYY-MM-DD)", type: "text", defaultValue: "2026-12-18" },
      { key: "targetDate", label: "Target Event Date (YYYY-MM-DD)", labelAr: "تاريخ المناسبة (YYYY-MM-DD)", type: "text", defaultValue: "2027-06-01" },
      { key: "dailyPrepHrs", label: "Prep Hours / Day", labelAr: "ساعات التجهيز يومياً", defaultValue: 1.5, step: "0.5", min: 0 },
    ],
    examples: [
      {
        slug: "launch-countdown",
        title: "Product Launch Countdown",
        titleAr: "العد التنازلي لإطلاق مشروع",
        summary: "Shows total days, weekends, business days, and available prep hours.",
        summaryAr: "يوضح الأيام المتبقية وأيام العمل وإجمالي ساعات التجهيز.",
        inputs: { fromDate: "2026-12-18", targetDate: "2027-06-01", dailyPrepHrs: 1.5 },
      },
    ],
    compute: (v, locale) => {
      const from = parseYmd(String(v.fromDate || "2026-12-18"), "2026-12-18");
      const target = parseYmd(String(v.targetDate || "2027-06-01"), "2027-06-01");
      const prepHrs = Math.max(0, num(v.dailyPrepHrs, 1.5));

      const rawDays = Math.round((target.getTime() - from.getTime()) / 86400000);
      const absDays = Math.abs(rawDays);
      const weeks = absDays / 7;
      const months = absDays / 30.4375;
      const hours = absDays * 24;
      const mins = hours * 60;
      const bizDays = Math.round((absDays * 5) / 7);
      const prepTotal = absDays * prepHrs;

      const milestones = [0.25, 0.5, 0.75, 0.9, 1].map((frac) => {
        const md = Math.round(rawDays * frac);
        const dt = new Date(from.getTime() + md * 86400000);
        return [`${Math.round(frac * 100)}%`, formatYmd(dt), `${fmt(Math.abs(md), locale, 0)} d`];
      });

      return {
        metrics: [
          { label: rawDays >= 0 ? "Days Remaining" : "Days Elapsed", value: `${fmt(absDays, locale, 0)} d`, highlight: true },
          { label: "Weeks Remaining", value: `${fmt(weeks, locale, 1)} wk` },
          { label: "Months (Approx.)", value: `${fmt(months, locale, 2)} mo` },
          { label: "Hours / Minutes", value: `${fmt(hours, locale, 0)} h (${fmt(mins, locale, 0)} m)` },
          { label: "Business Days (Est.)", value: `${fmt(bizDays, locale, 0)} d` },
          { label: "Total Prep Hours", value: `${fmt(prepTotal, locale, 1)} h` },
        ],
        schedule: {
          headers: ["Milestone", "Date", "From Start"],
          rows: milestones,
        },
      };
    },
  },
  {
    slug: "week-number-calendar",
    category: "datetime",
    name: "ISO Week Number & Day-of-Year Calculator",
    nameAr: "حاسبة رقم الأسبوع ISO ويوم السنة",
    description:
      "Find the ISO-8601 week number, day of the year, calendar quarter, days left in the year, and exact annual progress percentage.",
    descriptionAr:
      "اكتشف رقم الأسبوع القياسي ISO وترتيب اليوم في السنة والربع السنوي والأيام المتبقية ونسبة انقضاء السنة.",
    formula: "Year Progress % = (Day of Year / Total Year Days) × 100",
    fields: [
      { key: "calendarDate", label: "Select Date (YYYY-MM-DD)", labelAr: "التاريخ (YYYY-MM-DD)", type: "text", defaultValue: "2026-12-18" },
    ],
    examples: [
      {
        slug: "dec-18-2026",
        title: "December 18, 2026 Calendar Profile",
        titleAr: "تفاصيل تاريخ 18 ديسمبر 2026",
        summary: "ISO week, quarter, day number, and remaining days in 2026.",
        summaryAr: "رقم الأسبوع والربع السنوي وترتيب اليوم ونسبة السنة المنقضية.",
        inputs: { calendarDate: "2026-12-18" },
      },
    ],
    compute: (v, locale) => {
      const dt = parseYmd(String(v.calendarDate || "2026-12-18"), "2026-12-18");
      const year = dt.getUTCFullYear();
      const totalDays = isLeap(year) ? 366 : 365;
      const doy = getDayOfYear(dt);
      const remaining = totalDays - doy;
      const progress = (doy / totalDays) * 100;
      const week = getIsoWeek(dt);
      const quarter = Math.floor(dt.getUTCMonth() / 3) + 1;
      const weekday = getWeekdayLabel(dt, locale);

      return {
        metrics: [
          { label: "ISO Week Number", value: `W${week}`, highlight: true },
          { label: "Day of Year", value: `${doy} / ${totalDays}` },
          { label: "Calendar Quarter", value: `Q${quarter}` },
          { label: "Days Left in Year", value: `${remaining} d` },
          { label: "Year Progress", value: pct(progress, locale, 1) },
          { label: "Day of Week", value: weekday },
        ],
        breakdown: [
          { label: "Elapsed Days", value: doy, color: "#0ea5e9" },
          { label: "Remaining Days", value: remaining, color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Quarter", "Months", "Days"],
          rows: [
            ["Q1", "Jan – Mar", isLeap(year) ? "91 d" : "90 d"],
            ["Q2", "Apr – Jun", "91 d"],
            ["Q3", "Jul – Sep", "92 d"],
            ["Q4", "Oct – Dec", "92 d"],
          ],
        },
      };
    },
  },
  {
    slug: "meeting-overlap-planner",
    category: "datetime",
    name: "Global Remote Team Meeting Overlap Finder",
    nameAr: "مخطط وقت الاجتماع المناسب للفرق العالمية",
    description:
      "Find overlapping working hours across up to three international time zones with a clean UTC and local-time comparison table.",
    descriptionAr:
      "حدّد ساعات التوافق المثالية للاجتماعات بين 3 مناطق زمنية مختلفة مع جدول واضح للتوقيت العالمي والمحلي لكل فريق.",
    formula: "Overlap = [max(Start UTC), min(End UTC)]",
    fields: [
      { key: "tzA", label: "Team A Offset (UTC Hours)", labelAr: "فارق توقيت الفريق أ (UTC)", defaultValue: 3, step: "0.5", min: -12, max: 14 },
      { key: "tzB", label: "Team B Offset (UTC Hours)", labelAr: "فارق توقيت الفريق ب (UTC)", defaultValue: 0, step: "0.5", min: -12, max: 14 },
      { key: "tzC", label: "Team C Offset (UTC Hours)", labelAr: "فارق توقيت الفريق ج (UTC)", defaultValue: -5, step: "0.5", min: -12, max: 14 },
      { key: "workStart", label: "Local Workday Start (Hour)", labelAr: "بداية الدوام المحلي (ساعة)", defaultValue: 9, min: 0, max: 20 },
      { key: "workEnd", label: "Local Workday End (Hour)", labelAr: "نهاية الدوام المحلي (ساعة)", defaultValue: 18, min: 1, max: 23 },
    ],
    examples: [
      {
        slug: "riyadh-london-newyork",
        title: "Riyadh (+3) · London (0) · New York (−5)",
        titleAr: "الرياض (+3) · لندن (0) · نيويورك (−5)",
        summary: "Classic 3-continent team meeting window between 14:00 and 15:00 UTC.",
        summaryAr: "تحديد ساعة التوافق المثالية بين الشرق الأوسط وأوروبا وأمريكا.",
        inputs: { tzA: 3, tzB: 0, tzC: -5, workStart: 9, workEnd: 18 },
      },
    ],
    compute: (v, locale) => {
      const a = num(v.tzA, 3);
      const b = num(v.tzB, 0);
      const c = num(v.tzC, -5);
      const wStart = Math.max(0, num(v.workStart, 9));
      const wEnd = Math.min(24, Math.max(wStart + 1, num(v.workEnd, 18)));

      const winA = [wStart - a, wEnd - a];
      const winB = [wStart - b, wEnd - b];
      const winC = [wStart - c, wEnd - c];

      const overlapStart = Math.max(winA[0], winB[0], winC[0]);
      const overlapEnd = Math.min(winA[1], winB[1], winC[1]);
      const overlapHrs = Math.max(0, overlapEnd - overlapStart);

      const midUtc = overlapHrs > 0 ? (overlapStart + overlapEnd) / 2 : 14;
      const rows = [
        [`Team A (${formatUtcOffset(a)})`, formatClock((wStart) * 60), formatClock((wEnd) * 60), formatClock((midUtc + a) * 60)],
        [`Team B (${formatUtcOffset(b)})`, formatClock((wStart) * 60), formatClock((wEnd) * 60), formatClock((midUtc + b) * 60)],
        [`Team C (${formatUtcOffset(c)})`, formatClock((wStart) * 60), formatClock((wEnd) * 60), formatClock((midUtc + c) * 60)],
      ];

      return {
        metrics: [
          {
            label: "Overlap Window (UTC)",
            value: overlapHrs > 0 ? `${formatClock(overlapStart * 60)} – ${formatClock(overlapEnd * 60)}` : "No Common Window",
            highlight: true,
          },
          { label: "Total Overlap Hours", value: `${fmt(overlapHrs, locale, 1)} h` },
          { label: "Best Time (Team A)", value: formatClock((midUtc + a) * 60) },
          { label: "Best Time (Team B)", value: formatClock((midUtc + b) * 60) },
          { label: "Best Time (Team C)", value: formatClock((midUtc + c) * 60) },
        ],
        schedule: {
          headers: ["Team", "Start Local", "End Local", "Suggested Slot"],
          rows,
        },
      };
    },
  },
  {
    slug: "sleep-cycle-calculator",
    category: "datetime",
    name: "Sleep Cycle & Optimal Bedtime Calculator",
    nameAr: "حاسبة دورات النوم وموعد النوم والاستيقاظ المثالي",
    description:
      "Calculate optimal bedtimes or wake-up times aligned with natural 90-minute REM sleep cycles plus fall-asleep latency.",
    descriptionAr:
      "احسب أفضل وقت للنوم أو الاستيقاظ متوافقاً مع دورات النوم الطبيعية (90 دقيقة لكل دورة) لتستيقظ بنشاط كامل.",
    formula: "Target = Time ± (Cycles × 90 min + Fall-Asleep Latency)",
    fields: [
      {
        key: "sleepMode",
        label: "What do you want to calculate?",
        labelAr: "ماذا تريد أن تحسب؟",
        type: "select",
        defaultValue: "wake",
        options: [
          { value: "wake", label: "I need to wake up at → Best Bedtimes", labelAr: "أريد الاستيقاظ الساعة ← متى أنام؟" },
          { value: "bed", label: "I go to bed at → Best Wake Times", labelAr: "سأنام الساعة ← متى أستيقظ؟" },
        ],
      },
      { key: "refHour", label: "Hour (0–23)", labelAr: "الساعة (0–23)", defaultValue: 6, min: 0, max: 23 },
      { key: "refMin", label: "Minute (0–59)", labelAr: "الدقيقة (0–59)", defaultValue: 30, min: 0, max: 59 },
      { key: "latencyMin", label: "Time to Fall Asleep (Min)", labelAr: "وقت الدخول في النوم (دقائق)", defaultValue: 15, min: 0, max: 60 },
    ],
    examples: [
      {
        slug: "wake-at-630am",
        title: "Wake Up at 06:30 (15 min Latency)",
        titleAr: "الاستيقاظ الساعة 06:30 صباحاً",
        summary: "Aligns 5 full sleep cycles (7.5 hr) with a 22:45 bedtime.",
        summaryAr: "5 دورات نوم كاملة تعادل 7.5 ساعات مع نوم الساعة 22:45.",
        inputs: { sleepMode: "wake", refHour: 6, refMin: 30, latencyMin: 15 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.sleepMode || "wake");
      const refTotal = num(v.refHour, 6) * 60 + num(v.refMin, 30);
      const latency = Math.max(0, num(v.latencyMin, 15));
      const sign = mode === "wake" ? -1 : 1;

      const calcTime = (cycles: number) => formatClock(refTotal + sign * (cycles * 90 + latency));
      const rows = [6, 5, 4, 3].map((c) => [
        `${c} cycles`,
        calcTime(c),
        `${fmt(c * 1.5, locale, 1)} h`,
        c >= 5 ? "Optimal" : c === 4 ? "Minimum OK" : "Short Nap",
      ]);

      return {
        metrics: [
          { label: "Recommended (5 Cycles · 7.5h)", value: calcTime(5), highlight: true },
          { label: "Full Recovery (6 Cycles · 9.0h)", value: calcTime(6) },
          { label: "Light Option (4 Cycles · 6.0h)", value: calcTime(4) },
          { label: "Short Option (3 Cycles · 4.5h)", value: calcTime(3) },
        ],
        schedule: {
          headers: ["Cycles", "Suggested Time", "Sleep Length", "Quality"],
          rows,
        },
      };
    },
  },
  {
    slug: "leap-year-calendar-stats",
    category: "datetime",
    name: "Leap Year & Annual Calendar Statistics",
    nameAr: "حاسبة السنة الكبيسة وإحصاءات التقويم السنوي",
    description:
      "Check whether any year is a leap year and see exact total days, weekdays, weekends, total hours, and nearby leap years.",
    descriptionAr:
      "تحقق مما إذا كانت أي سنة كبيسة واعرف عدد أيامها وأيام العمل وعطلات نهاية الأسبوع والساعات مع السنوات الكبيسة القريبة.",
    formula: "Leap if (Y mod 4 = 0 ∧ Y mod 100 ≠ 0) ∨ (Y mod 400 = 0)",
    fields: [
      { key: "calYear", label: "Calendar Year", labelAr: "السنة الميلادية", defaultValue: 2026, min: 1583, max: 3000 },
    ],
    examples: [
      {
        slug: "check-2028-leap",
        title: "Year 2028 (Leap Year Check)",
        titleAr: "فحص سنة 2028 الكبيسة",
        summary: "366 days with February 29 and weekday breakdown.",
        summaryAr: "366 يوماً مع يوم 29 فبراير وتوزيع أيام الأسبوع.",
        inputs: { calYear: 2028 },
      },
    ],
    compute: (v, locale) => {
      const year = Math.min(3000, Math.max(1583, Math.round(num(v.calYear, 2026))));
      const leap = isLeap(year);
      const totalDays = leap ? 366 : 365;

      let weekends = 0;
      for (let d = 0; d < totalDays; d++) {
        const dt = new Date(Date.UTC(year, 0, 1 + d));
        const dow = dt.getUTCDay();
        if (dow === 0 || dow === 6) weekends++;
      }
      const weekdays = totalDays - weekends;

      const nearby: string[][] = [];
      let found = 0;
      for (let y = year - 8; y <= year + 16 && found < 6; y++) {
        if (isLeap(y)) {
          nearby.push([String(y), "366 d", y === year ? "Current" : y < year ? "Past" : "Upcoming"]);
          found++;
        }
      }

      return {
        metrics: [
          { label: "Year Type", value: leap ? "Leap Year (366 d)" : "Common Year (365 d)", highlight: true },
          { label: "Total Hours", value: `${fmt(totalDays * 24, locale, 0)} h` },
          { label: "Weekdays (Mon–Fri)", value: `${weekdays} d` },
          { label: "Weekend Days (Sat–Sun)", value: `${weekends} d` },
          { label: "February Days", value: leap ? "29 d" : "28 d" },
        ],
        breakdown: [
          { label: "Weekdays", value: weekdays, color: "#0ea5e9" },
          { label: "Weekends", value: weekends, color: "#d97706" },
        ],
        schedule: {
          headers: ["Leap Year", "Days", "Timing"],
          rows: nearby,
        },
      };
    },
  },
  {
    slug: "age-on-planets",
    category: "datetime",
    name: "Age in Seconds, Heartbeats & Planetary Years",
    nameAr: "حاسبة عمرك بالثواني ونبضات القلب وعلى الكواكب",
    description:
      "Turn your birth date into exact days, hours, minutes, estimated heartbeats, and your orbital age on all 8 planets of the solar system.",
    descriptionAr:
      "حوّل تاريخ ميلادك إلى عدد الأيام والساعات والثواني ونبضات القلب التقديرية واعرف عمرك على كل كواكب المجموعة الشمسية.",
    formula: "Planet Age = Earth Days Lived / Planet Orbital Period (days)",
    fields: [
      { key: "birthDate", label: "Birth Date (YYYY-MM-DD)", labelAr: "تاريخ الميلاد (YYYY-MM-DD)", type: "text", defaultValue: "1998-05-20" },
      { key: "todayDate", label: "Reference Date (YYYY-MM-DD)", labelAr: "تاريخ المقارنة (YYYY-MM-DD)", type: "text", defaultValue: "2026-12-18" },
    ],
    examples: [
      {
        slug: "born-1998",
        title: "Born May 20, 1998",
        titleAr: "مواليد 20 مايو 1998",
        summary: "Explore exact seconds lived and age on Mercury through Neptune.",
        summaryAr: "حساب الثواني والنبضات والأعمار الفلكية على جميع الكواكب.",
        inputs: { birthDate: "1998-05-20", todayDate: "2026-12-18" },
      },
    ],
    compute: (v, locale) => {
      const birth = parseYmd(String(v.birthDate || "1998-05-20"), "1998-05-20");
      const today = parseYmd(String(v.todayDate || "2026-12-18"), "2026-12-18");
      const daysLived = Math.max(0, Math.round((today.getTime() - birth.getTime()) / 86400000));
      const earthYears = daysLived / 365.2425;
      const hoursLived = daysLived * 24;
      const secondsLived = hoursLived * 3600;
      const estHeartbeats = daysLived * 1440 * 72;

      const planets = [
        { name: "Mercury", period: 87.97 },
        { name: "Venus", period: 224.7 },
        { name: "Earth", period: 365.256 },
        { name: "Mars", period: 686.98 },
        { name: "Jupiter", period: 4332.59 },
        { name: "Saturn", period: 10759.22 },
        { name: "Uranus", period: 30685.4 },
        { name: "Neptune", period: 60189 },
      ];

      return {
        metrics: [
          { label: "Total Days Lived", value: `${fmt(daysLived, locale, 0)} d`, highlight: true },
          { label: "Earth Age (Years)", value: `${fmt(earthYears, locale, 2)} yr` },
          { label: "Total Hours Lived", value: `${fmt(hoursLived, locale, 0)} h` },
          { label: "Total Seconds Lived", value: `${fmt(secondsLived, locale, 0)} s` },
          { label: "Estimated Heartbeats", value: `${fmt(estHeartbeats / 1e9, locale, 2)}B` },
        ],
        schedule: {
          headers: ["Planet", "Orbital Days", "Your Age"],
          rows: planets.map((p) => [
            p.name,
            fmt(p.period, locale, 1),
            `${fmt(daysLived / p.period, locale, 2)} yr`,
          ]),
        },
      };
    },
  },
];
