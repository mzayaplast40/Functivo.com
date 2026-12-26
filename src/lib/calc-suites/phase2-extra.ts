import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Helper: WCAG 2.1 Color Parsing, Luminance, Contrast & Auto-Suggestion     */
/* -------------------------------------------------------------------------- */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function clampByte(n: number): number {
  return Math.min(255, Math.max(0, Math.round(n)));
}

function parseColor(raw: unknown, fallback: Rgb): Rgb {
  if (typeof raw !== "string") return fallback;
  const s = raw.trim();
  if (!s) return fallback;

  // #RGB or RGB
  const hex3 = s.match(/^#?([0-9a-fA-F]{3})$/);
  if (hex3) {
    const h = hex3[1];
    return {
      r: parseInt(h[0] + h[0], 16),
      g: parseInt(h[1] + h[1], 16),
      b: parseInt(h[2] + h[2], 16),
    };
  }

  // #RRGGBB or RRGGBB
  const hex6 = s.match(/^#?([0-9a-fA-F]{6})$/);
  if (hex6) {
    const h = hex6[1];
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }

  // rgb(r, g, b) or r, g, b
  const rgbMatch = s.match(
    /^(?:rgba?\s*\(\s*)?(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*[\d.]+%?)?\s*\)?$/i
  );
  if (rgbMatch) {
    return {
      r: clampByte(Number(rgbMatch[1])),
      g: clampByte(Number(rgbMatch[2])),
      b: clampByte(Number(rgbMatch[3])),
    };
  }

  return fallback;
}

function toHex(rgb: Rgb): string {
  const h = (n: number) => clampByte(n).toString(16).padStart(2, "0").toUpperCase();
  return `#${h(rgb.r)}${h(rgb.g)}${h(rgb.b)}`;
}

function channelToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(rgb: Rgb): number {
  return (
    0.2126 * channelToLinear(rgb.r) +
    0.7152 * channelToLinear(rgb.g) +
    0.0722 * channelToLinear(rgb.b)
  );
}

function contrastRatio(c1: Rgb, c2: Rgb): number {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return {
    r: clampByte(a.r + (b.r - a.r) * t),
    g: clampByte(a.g + (b.g - a.g) * t),
    b: clampByte(a.b + (b.b - a.b) * t),
  };
}

/**
 * Finds the closest accessible foreground color by shifting toward black or white
 * using binary search so the hue character is preserved with minimal adjustment.
 */
function suggestCompliantColor(fg: Rgb, bg: Rgb, targetRatio: number): Rgb {
  if (contrastRatio(fg, bg) >= targetRatio) return fg;

  const black: Rgb = { r: 0, g: 0, b: 0 };
  const white: Rgb = { r: 255, g: 255, b: 255 };

  const search = (pole: Rgb): { color: Rgb; t: number; ok: boolean } => {
    if (contrastRatio(pole, bg) < targetRatio) {
      return { color: pole, t: 2, ok: false };
    }
    let lo = 0;
    let hi = 1;
    let best = pole;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      const cand = mixRgb(fg, pole, mid);
      if (contrastRatio(cand, bg) >= targetRatio) {
        best = cand;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return { color: best, t: hi, ok: true };
  };

  const towardDark = search(black);
  const towardLight = search(white);

  if (towardDark.ok && towardLight.ok) {
    return towardDark.t <= towardLight.t ? towardDark.color : towardLight.color;
  }
  if (towardDark.ok) return towardDark.color;
  if (towardLight.ok) return towardLight.color;

  return contrastRatio(black, bg) >= contrastRatio(white, bg) ? black : white;
}

/* -------------------------------------------------------------------------- */
/*  Helper: NOAA Astronomical Solar Position, Sunrise, Sunset & Noon          */
/* -------------------------------------------------------------------------- */

function parseDateParts(raw: unknown): { year: number; month: number; day: number } {
  if (typeof raw === "string") {
    const m = raw.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) {
      const year = Math.min(2100, Math.max(1900, Number(m[1])));
      const month = Math.min(12, Math.max(1, Number(m[2])));
      const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
      const day = Math.min(maxDay, Math.max(1, Number(m[3])));
      return { year, month, day };
    }
  }
  return { year: 2026, month: 6, day: 21 };
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function dayOfYear(year: number, month: number, day: number): number {
  const d = Date.UTC(year, month - 1, day);
  const start = Date.UTC(year, 0, 1);
  return Math.floor((d - start) / 86400000) + 1;
}

interface SolarDayInfo {
  sunriseMins: number | null;
  sunsetMins: number | null;
  solarNoonMins: number;
  daylightMins: number;
  nightMins: number;
  dawn18Mins: number | null;
  fastingMins: number | null;
  noonElevationDeg: number;
  polarState: "normal" | "day" | "night";
}

function computeSolarDay(
  year: number,
  month: number,
  day: number,
  latDeg: number,
  lonDeg: number,
  tzOffsetHours: number
): SolarDayInfo {
  const deg2rad = Math.PI / 180;
  const rad2deg = 180 / Math.PI;
  const clampedLat = Math.min(89.5, Math.max(-89.5, latDeg));
  const latRad = clampedLat * deg2rad;

  const n = dayOfYear(year, month, day);
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const gamma = ((2 * Math.PI) / daysInYear) * (n - 1 + 0.5);

  // Equation of time (minutes)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Solar declination (radians)
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const solarNoonMins = 720 - 4 * lonDeg - eqTime + tzOffsetHours * 60;
  const declDeg = decl * rad2deg;
  const noonElevationDeg = Math.max(0, 90 - Math.abs(clampedLat - declDeg));

  const cosHa = (zenithDeg: number) =>
    Math.cos(zenithDeg * deg2rad) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);

  // Standard sunrise/sunset zenith = 90.833° (refraction + solar disk radius)
  const cSun = cosHa(90.833);
  let polarState: "normal" | "day" | "night" = "normal";
  let sunriseMins: number | null = null;
  let sunsetMins: number | null = null;
  let daylightMins = 0;

  if (cSun < -1) {
    polarState = "day";
    daylightMins = 1440;
  } else if (cSun > 1) {
    polarState = "night";
    daylightMins = 0;
  } else {
    const haDeg = Math.acos(cSun) * rad2deg;
    sunriseMins = solarNoonMins - 4 * haDeg;
    sunsetMins = solarNoonMins + 4 * haDeg;
    daylightMins = Math.min(1440, Math.max(0, 8 * haDeg));
  }

  // Astronomical dawn (18° below horizon => zenith 108°) for fasting window estimate
  let dawn18Mins: number | null = null;
  let fastingMins: number | null = null;
  const cDawn = cosHa(108);
  if (cDawn >= -1 && cDawn <= 1 && sunsetMins !== null) {
    const haDawnDeg = Math.acos(cDawn) * rad2deg;
    dawn18Mins = solarNoonMins - 4 * haDawnDeg;
    fastingMins = Math.max(0, sunsetMins - dawn18Mins);
  }

  return {
    sunriseMins,
    sunsetMins,
    solarNoonMins,
    daylightMins,
    nightMins: Math.max(0, 1440 - daylightMins),
    dawn18Mins,
    fastingMins,
    noonElevationDeg,
    polarState,
  };
}

function formatClock24(totalMinutes: number | null): string {
  if (totalMinutes === null || !Number.isFinite(totalMinutes)) return "—";
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatDurationHM(totalMinutes: number | null): string {
  if (totalMinutes === null || !Number.isFinite(totalMinutes)) return "—";
  const rounded = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

/* -------------------------------------------------------------------------- */
/*  Metal Profile Material Densities                                          */
/* -------------------------------------------------------------------------- */

const METAL_DENSITIES: { id: string; labelEn: string; labelAr: string; density: number }[] = [
  { id: "carbon-steel", labelEn: "Carbon Steel", labelAr: "فولاذ كربوني", density: 7850 },
  { id: "stainless-304", labelEn: "Stainless Steel 304", labelAr: "ستانلس ستيل 304", density: 7930 },
  { id: "aluminum-6061", labelEn: "Aluminum 6061", labelAr: "ألومنيوم 6061", density: 2700 },
  { id: "copper", labelEn: "Copper", labelAr: "نحاس أحمر", density: 8960 },
  { id: "brass", labelEn: "Brass", labelAr: "نحاس أصفر", density: 8500 },
];

export const PHASE2_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. WCAG Color Contrast & Accessibility Calculator (publishing)           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "wcag-color-contrast",
    category: "publishing",
    name: "WCAG Color Contrast & Accessibility Calculator",
    nameAr: "حاسبة تباين ألوان الواجهات ومعايير الوصول (WCAG)",
    description:
      "Calculate the exact WCAG 2.1 contrast ratio between text and background colors (HEX or RGB), check AA/AAA compliance for normal, large text, and UI components, and get an auto-suggested accessible HEX color.",
    descriptionAr:
      "احسب نسبة التباين الدقيقة بين لون النص ولون الخلفية بصيغ HEX أو RGB وفق معيار WCAG 2.1، وتحقق من اجتياز معايير AA و AAA للنصوص والعناصر التفاعلية مع اقتراح درجة لون متوافقة تلقائياً.",
    formula: "CR = (L₁ + 0.05) ÷ (L₂ + 0.05),  L = 0.2126R + 0.7152G + 0.0722B",
    fields: [
      {
        key: "wcagFg",
        label: "Text Color (HEX or RGB)",
        labelAr: "لون النص (HEX أو RGB)",
        type: "text",
        defaultValue: "#1E293B",
      },
      {
        key: "wcagBg",
        label: "Background Color (HEX or RGB)",
        labelAr: "لون الخلفية (HEX أو RGB)",
        type: "text",
        defaultValue: "#F8FAFC",
      },
      {
        key: "wcagTextSize",
        label: "Element Type / Text Size",
        labelAr: "نوع العنصر / حجم النص",
        type: "select",
        defaultValue: "normal",
        options: [
          { value: "normal", label: "Normal Text (< 18pt / 24px)", labelAr: "نص عادي (أصغر من 24px)" },
          { value: "large", label: "Large Text (≥ 18pt / 24px or 14pt bold)", labelAr: "نص كبير (24px فأكبر أو 19px عريض)" },
          { value: "ui", label: "UI Component / Icons (3:1)", labelAr: "عناصر واجهة وأيقونات (3:1)" },
        ],
      },
      {
        key: "wcagTargetLevel",
        label: "Target Compliance Level",
        labelAr: "مستوى التوافق المستهدف",
        type: "select",
        defaultValue: "AA",
        options: [
          { value: "AA", label: "WCAG 2.1 AA", labelAr: "WCAG 2.1 AA" },
          { value: "AAA", label: "WCAG 2.1 AAA", labelAr: "WCAG 2.1 AAA" },
        ],
      },
    ],
    examples: [
      {
        slug: "accessible-slate-on-light",
        title: "Slate Text (#1E293B) on Off-White (#F8FAFC)",
        titleAr: "نص داكن (#1E293B) على خلفية فاتحة (#F8FAFC)",
        summary: "Modern high-legibility UI pairing that comfortably clears both WCAG AA and AAA standards.",
        summaryAr: "توليفة ألوان حديثة وعالية الوضوح تجتاز معياري AA و AAA بكل سهولة.",
        inputs: {
          wcagFg: "#1E293B",
          wcagBg: "#F8FAFC",
          wcagTextSize: "normal",
          wcagTargetLevel: "AA",
        },
      },
      {
        slug: "low-contrast-muted-fix",
        title: "Muted Gray (#94A3B8) on White (#FFFFFF) — Auto Fix",
        titleAr: "رمادي باهت (#94A3B8) على أبيض (#FFFFFF) — تصحيح تلقائي",
        summary: "Shows a failing normal-text contrast ratio and computes the closest WCAG AA compliant HEX.",
        summaryAr: "يوضح فشل نسبة التباين للنص العادي ويقترح أقرب درجة لون HEX متوافقة مع AA.",
        inputs: {
          wcagFg: "#94A3B8",
          wcagBg: "#FFFFFF",
          wcagTextSize: "normal",
          wcagTargetLevel: "AA",
        },
      },
    ],
    compute: (v, locale) => {
      const fg = parseColor(v.wcagFg, { r: 30, g: 41, b: 59 });
      const bg = parseColor(v.wcagBg, { r: 248, g: 250, b: 252 });
      const textSize = String(v.wcagTextSize || "normal");
      const targetLevel = String(v.wcagTargetLevel || "AA") === "AAA" ? "AAA" : "AA";

      const fgLum = relativeLuminance(fg);
      const bgLum = relativeLuminance(bg);
      const ratio = contrastRatio(fg, bg);

      const minRequired =
        textSize === "ui"
          ? 3.0
          : textSize === "large"
            ? targetLevel === "AAA"
              ? 4.5
              : 3.0
            : targetLevel === "AAA"
              ? 7.0
              : 4.5;

      const passesTarget = ratio >= minRequired;
      const suggested = suggestCompliantColor(fg, bg, minRequired);
      const suggestedRatio = contrastRatio(suggested, bg);

      const passStr = pick(locale, "ناجح ✓", "PASS ✓");
      const failStr = pick(locale, "راسب ✗", "FAIL ✗");

      const standards = [
        { name: pick(locale, "AA نص عادي", "AA Normal Text"), min: 4.5 },
        { name: pick(locale, "AA نص كبير", "AA Large Text"), min: 3.0 },
        { name: pick(locale, "AA أيقونات وواجهات", "AA UI & Icons"), min: 3.0 },
        { name: pick(locale, "AAA نص عادي", "AAA Normal Text"), min: 7.0 },
        { name: pick(locale, "AAA نص كبير", "AAA Large Text"), min: 4.5 },
      ];

      const scheduleRows = standards.map((st) => [
        st.name,
        `${st.min.toFixed(1)}:1`,
        `${ratio.toFixed(2)}:1`,
        ratio >= st.min ? passStr : failStr,
      ]);

      scheduleRows.push([
        `${pick(locale, "اللون المقترح", "Suggested Color")} (${toHex(suggested)})`,
        `${minRequired.toFixed(1)}:1`,
        `${suggestedRatio.toFixed(2)}:1`,
        suggestedRatio >= minRequired ? passStr : failStr,
      ]);

      return {
        metrics: [
          {
            label: pick(locale, "نسبة التباين", "Contrast Ratio"),
            value: `${fmt(ratio, locale, 2)} : 1`,
            highlight: true,
          },
          {
            label: pick(locale, "نتيجة المعيار المستهدف", "Target Standard Result"),
            value: `${passesTarget ? passStr : failStr} (${targetLevel} ≥ ${minRequired.toFixed(1)}:1)`,
          },
          {
            label: pick(locale, "درجة اللون المقترحة المتوافقة", "Suggested Compliant Text HEX"),
            value: passesTarget
              ? `${toHex(fg)} (${pick(locale, "متوافق بالفعل", "Already compliant")})`
              : `${toHex(suggested)} (${fmt(suggestedRatio, locale, 2)}:1)`,
          },
          {
            label: pick(locale, "معيار AA (نص عادي / كبير)", "WCAG AA (Normal / Large)"),
            value: `${ratio >= 4.5 ? passStr : failStr} / ${ratio >= 3.0 ? passStr : failStr}`,
          },
          {
            label: pick(locale, "معيار AAA (نص عادي / كبير)", "WCAG AAA (Normal / Large)"),
            value: `${ratio >= 7.0 ? passStr : failStr} / ${ratio >= 4.5 ? passStr : failStr}`,
          },
          {
            label: pick(locale, "السطوع النسبي (نص / خلفية)", "Relative Luminance (Text / BG)"),
            value: `${fgLum.toFixed(3)} / ${bgLum.toFixed(3)}`,
          },
        ],
        breakdown: [
          { label: "Text Luminance (%)", value: Number((fgLum * 100).toFixed(2)), color: "#6366f1" },
          { label: "Background Luminance (%)", value: Number((bgLum * 100).toFixed(2)), color: "#0ea5e9" },
          { label: "Luminance Gap (%)", value: Number((Math.abs(fgLum - bgLum) * 100).toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          headers: ["WCAG Standard", "Minimum Ratio", "Your Ratio", "Status"],
          rows: scheduleRows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Steel Pipe & Metal Profile Weight Calculator (construction)           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "steel-pipe-profile-weight",
    category: "construction",
    name: "Steel Pipe & Metal Profile Weight Calculator",
    nameAr: "حاسبة أوزان وأبعاد القطاعات المعدنية والأنابيب",
    description:
      "Calculate weight (kg and tons), weight per meter, surface area, and total cost for round pipes, square/rectangular hollow tubes, and angle bars in carbon steel, stainless steel, aluminum, copper, or brass.",
    descriptionAr:
      "احسب الوزن بالكيلوجرام والطن ووزن المتر الطولي والمساحة السطحية والتكلفة الإجمالية للمواسير الدائرية والمربعة والمستطيلة والزوايا من الفولاذ أو الستانلس ستيل أو الألومنيوم أو النحاس.",
    formula: "Weight (kg) = Cross-Section Area (m²) × Length (m) × Density (kg/m³) × Qty",
    fields: [
      {
        key: "mpProfile",
        label: "Metal Profile Shape",
        labelAr: "شكل القطاع المعدني",
        type: "select",
        defaultValue: "round-pipe",
        options: [
          { value: "round-pipe", label: "Round Pipe / Tube (Hollow)", labelAr: "ماسورة دائرية مجوفة" },
          { value: "square-tube", label: "Square Hollow Tube (SHS)", labelAr: "تيوب / ماسورة مربعة" },
          { value: "rect-tube", label: "Rectangular Hollow Tube (RHS)", labelAr: "تيوب / ماسورة مستطيلة" },
          { value: "angle-bar", label: "Angle Bar (L-Profile)", labelAr: "زاوية حديد / ألومنيوم (L)" },
        ],
      },
      {
        key: "mpMaterial",
        label: "Metal Type / Alloy",
        labelAr: "نوع المعدن / السبيكة",
        type: "select",
        defaultValue: "carbon-steel",
        options: METAL_DENSITIES.map((m) => ({
          value: m.id,
          label: `${m.labelEn} (${m.density} kg/m³)`,
          labelAr: `${m.labelAr} (${m.density} كجم/م³)`,
        })),
      },
      { key: "mpDimA", label: "Outer Diameter / Width A (mm)", labelAr: "القطر الخارجي أو العرض A (مم)", defaultValue: 60, min: 5, step: "1" },
      { key: "mpDimB", label: "Height B (mm) [Rect / Angle]", labelAr: "الارتفاع B (مم) [مستطيل / زاوية]", defaultValue: 40, min: 5, step: "1" },
      { key: "mpThickness", label: "Wall Thickness t (mm)", labelAr: "سماكة الجدار t (مم)", defaultValue: 3, min: 0.5, step: "0.5" },
      { key: "mpLength", label: "Length per Piece (m)", labelAr: "طول القطعة الواحدة (متر)", defaultValue: 6, min: 0.1, step: "0.5" },
      { key: "mpQty", label: "Quantity (pieces)", labelAr: "العدد (قطع)", defaultValue: 10, min: 1, step: "1" },
      { key: "mpPricePerKg", label: "Price per kg", labelAr: "سعر الكيلوجرام الواحد", defaultValue: 1.35, min: 0, step: "0.05" },
    ],
    examples: [
      {
        slug: "carbon-steel-round-pipe-60mm",
        title: "10× Carbon Steel Round Pipes (Ø60×3mm, 6m)",
        titleAr: "10 مواسير فولاذ كربوني دائرية (Ø60×3 مم، 6 متر)",
        summary: "Calculates total tonnage, kg/m, surface area for painting, and metal comparison across 5 alloys.",
        summaryAr: "يحسب الوزن الإجمالي بالكيلو والطن ووزن المتر والمساحة السطحية مع مقارنة 5 معادن.",
        inputs: {
          mpProfile: "round-pipe",
          mpMaterial: "carbon-steel",
          mpDimA: 60,
          mpDimB: 40,
          mpThickness: 3,
          mpLength: 6,
          mpQty: 10,
          mpPricePerKg: 1.35,
        },
      },
      {
        slug: "aluminum-angle-bar-50x50",
        title: "24× Aluminum 6061 Angle Bars (50×50×4mm, 3m)",
        titleAr: "24 زاوية ألومنيوم 6061 (50×50×4 مم، 3 متر)",
        summary: "Lightweight structural framing estimate showing massive weight savings vs carbon steel.",
        summaryAr: "تقدير وزن وتكلفة هياكل الزوايا المصنوعة من الألومنيوم مع مقارنة فرق الوزن مقابل الحديد.",
        inputs: {
          mpProfile: "angle-bar",
          mpMaterial: "aluminum-6061",
          mpDimA: 50,
          mpDimB: 50,
          mpThickness: 4,
          mpLength: 3,
          mpQty: 24,
          mpPricePerKg: 4.2,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const profile = String(v.mpProfile || "round-pipe");
      const matId = String(v.mpMaterial || "carbon-steel");
      const mat = METAL_DENSITIES.find((m) => m.id === matId) || METAL_DENSITIES[0];

      const dimA = Math.max(5, num(v.mpDimA, 60));
      const dimB = Math.max(5, num(v.mpDimB, 40));
      const rawThick = Math.max(0.5, num(v.mpThickness, 3));
      const len = Math.max(0.1, num(v.mpLength, 6));
      const qty = Math.max(1, Math.floor(num(v.mpQty, 10)));
      const pricePerKg = Math.max(0, num(v.mpPricePerKg, 1.35));

      let areaMm2 = 0;
      let outerPerimMm = 0;
      let boundingMm2 = 0;

      if (profile === "square-tube") {
        const t = Math.min(rawThick, dimA / 2);
        const inner = Math.max(0, dimA - 2 * t);
        boundingMm2 = dimA * dimA;
        areaMm2 = boundingMm2 - inner * inner;
        outerPerimMm = 4 * dimA;
      } else if (profile === "rect-tube") {
        const t = Math.min(rawThick, Math.min(dimA, dimB) / 2);
        const innerA = Math.max(0, dimA - 2 * t);
        const innerB = Math.max(0, dimB - 2 * t);
        boundingMm2 = dimA * dimB;
        areaMm2 = boundingMm2 - innerA * innerB;
        outerPerimMm = 2 * (dimA + dimB);
      } else if (profile === "angle-bar") {
        const t = Math.min(rawThick, Math.min(dimA, dimB));
        boundingMm2 = dimA * dimB;
        areaMm2 = t * (dimA + dimB - t);
        outerPerimMm = 2 * (dimA + dimB);
      } else {
        // round-pipe
        const t = Math.min(rawThick, dimA / 2);
        const innerD = Math.max(0, dimA - 2 * t);
        boundingMm2 = (Math.PI / 4) * dimA * dimA;
        areaMm2 = (Math.PI / 4) * (dimA * dimA - innerD * innerD);
        outerPerimMm = Math.PI * dimA;
      }

      const areaM2 = areaMm2 / 1_000_000;
      const areaCm2 = areaMm2 / 100;
      const hollowMm2 = Math.max(0, boundingMm2 - areaMm2);

      const kgPerMeter = areaM2 * mat.density;
      const kgPerPiece = kgPerMeter * len;
      const totalKg = kgPerPiece * qty;
      const totalTons = totalKg / 1000;
      const totalCost = totalKg * pricePerKg;
      const totalSurfaceM2 = (outerPerimMm / 1000) * len * qty;

      return {
        metrics: [
          {
            label: pick(locale, "الوزن الإجمالي (كجم / طن)", "Total Weight (kg / tons)"),
            value: `${fmt(totalKg, locale, 2)} kg (${fmt(totalTons, locale, 3)} t)`,
            highlight: true,
          },
          {
            label: pick(locale, "التكلفة الإجمالية التقديرية", "Estimated Total Cost"),
            value: formatLocalizedCurrency(totalCost, locale, preferredCurrency),
          },
          {
            label: pick(locale, "وزن المتر الطولي", "Weight per Meter"),
            value: `${fmt(kgPerMeter, locale, 3)} kg/m`,
          },
          {
            label: pick(locale, "وزن القطعة الواحدة", "Weight per Piece"),
            value: `${fmt(kgPerPiece, locale, 2)} kg`,
          },
          {
            label: pick(locale, "مساحة المقطع العرضي", "Cross-Section Area"),
            value: `${fmt(areaCm2, locale, 2)} cm²`,
          },
          {
            label: pick(locale, "المساحة السطحية الخارجية", "Outer Surface Area"),
            value: `${fmt(totalSurfaceM2, locale, 2)} m²`,
          },
        ],
        breakdown: [
          { label: "Solid Metal Area (mm²)", value: Number(areaMm2.toFixed(1)), color: "#f97316" },
          { label: "Hollow / Open Cavity (mm²)", value: Number(hollowMm2.toFixed(1)), color: "#64748b" },
        ],
        schedule: {
          headers: ["Material", "Density (kg/m³)", "Weight / m", "Total Weight (kg)"],
          rows: METAL_DENSITIES.map((m) => {
            const mKgPerM = areaM2 * m.density;
            const mTotal = mKgPerM * len * qty;
            return [
              pick(locale, m.labelAr, m.labelEn),
              fmt(m.density, locale, 0),
              `${fmt(mKgPerM, locale, 3)} kg/m`,
              `${fmt(mTotal, locale, 2)} kg`,
            ];
          }),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Daylight Duration & Solar Noon Calculator (datetime)                  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "daylight-solar-noon",
    category: "datetime",
    name: "Daylight Duration & Solar Noon Calculator",
    nameAr: "حاسبة فرق التوقيت وساعات النهار والصيام ومنتصف النهار",
    description:
      "Compute accurate sunrise, sunset, solar noon, daylight and night duration, peak solar elevation, and estimated dawn-to-sunset fasting hours for any latitude, longitude, timezone, and date.",
    descriptionAr:
      "احسب بدقة مواعيد الشروق والغروب ومنتصف النهار الشمسي وطول النهار والليل وأقصى ارتفاع للشمس وساعات الصيام التقديرية من الفجر حتى الغروب لأي خط عرض وطول وتاريخ في السنة.",
    formula: "cos(ω₀) = −tan(φ) × tan(δ),  Daylight (h) = 2ω₀ ÷ 15°",
    fields: [
      { key: "dnLatitude", label: "Latitude (°N+, °S−)", labelAr: "خط العرض (° شمال + / جنوب −)", defaultValue: 24.71, min: -89.5, max: 89.5, step: "0.01" },
      { key: "dnLongitude", label: "Longitude (°E+, °W−)", labelAr: "خط الطول (° شرق + / غرب −)", defaultValue: 46.68, min: -180, max: 180, step: "0.01" },
      { key: "dnTimezone", label: "Timezone Offset (UTC±)", labelAr: "فرق التوقيت عن غرينتش (UTC±)", defaultValue: 3, min: -12, max: 14, step: "0.5" },
      { key: "dnDate", label: "Date (YYYY-MM-DD)", labelAr: "التاريخ (YYYY-MM-DD)", type: "text", defaultValue: "2026-06-21" },
    ],
    examples: [
      {
        slug: "riyadh-summer-solstice",
        title: "Riyadh Summer Solstice (24.71°N, June 21)",
        titleAr: "الرياض — الانقلاب الصيفي (24.71° شمالاً، 21 يونيو)",
        summary: "Computes peak summer daylight length, solar noon, elevation angle, and seasonal comparison.",
        summaryAr: "يحسب أطول نهار في السنة وموعد الشروق والغروب والظهيرة الشمسية في الرياض.",
        inputs: {
          dnLatitude: 24.71,
          dnLongitude: 46.68,
          dnTimezone: 3,
          dnDate: "2026-06-21",
        },
      },
      {
        slug: "london-winter-solstice",
        title: "London Winter Solstice (51.51°N, Dec 21)",
        titleAr: "لندن — الانقلاب الشتوي (51.51° شمالاً، 21 ديسمبر)",
        summary: "Illustrates short northern winter daylight (~7h 50m) and low noon sun elevation.",
        summaryAr: "يوضح قصر ساعات النهار في الشتاء الأوروبي وانخفاض زاوية الشمس وقت الظهيرة.",
        inputs: {
          dnLatitude: 51.51,
          dnLongitude: -0.13,
          dnTimezone: 0,
          dnDate: "2026-12-21",
        },
      },
    ],
    compute: (v, locale) => {
      const lat = Math.min(89.5, Math.max(-89.5, num(v.dnLatitude, 24.71)));
      const lon = Math.min(180, Math.max(-180, num(v.dnLongitude, 46.68)));
      const tz = Math.min(14, Math.max(-12, num(v.dnTimezone, 3)));
      const { year, month, day } = parseDateParts(v.dnDate);

      const info = computeSolarDay(year, month, day, lat, lon, tz);
      const daylightHours = info.daylightMins / 60;
      const nightHours = info.nightMins / 60;

      const polarLabel =
        info.polarState === "day"
          ? pick(locale, "نهار قطبي (24 ساعة)", "Polar Day (24h)")
          : info.polarState === "night"
            ? pick(locale, "ليل قطبي (0 ساعة)", "Polar Night (0h)")
            : null;

      const milestones = [
        {
          label: `${pick(locale, "التاريخ المختار", "Selected Date")} (${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")})`,
          m: month,
          d: day,
        },
        { label: pick(locale, "الاعتدال الربيعي (20 مارس)", "Spring Equinox (Mar 20)"), m: 3, d: 20 },
        { label: pick(locale, "الانقلاب الصيفي (21 يونيو)", "Summer Solstice (Jun 21)"), m: 6, d: 21 },
        { label: pick(locale, "الاعتدال الخريفي (22 سبتمبر)", "Autumn Equinox (Sep 22)"), m: 9, d: 22 },
        { label: pick(locale, "الانقلاب الشتوي (21 ديسمبر)", "Winter Solstice (Dec 21)"), m: 12, d: 21 },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "طول النهار", "Daylight Duration"),
            value: polarLabel || formatDurationHM(info.daylightMins),
            highlight: true,
          },
          {
            label: pick(locale, "منتصف النهار الشمسي", "Solar Noon"),
            value: formatClock24(info.solarNoonMins),
          },
          {
            label: pick(locale, "وقت الشروق", "Sunrise Time"),
            value: polarLabel || formatClock24(info.sunriseMins),
          },
          {
            label: pick(locale, "وقت الغروب", "Sunset Time"),
            value: polarLabel || formatClock24(info.sunsetMins),
          },
          {
            label: pick(locale, "طول الليل", "Night Duration"),
            value: formatDurationHM(info.nightMins),
          },
          {
            label: pick(locale, "أقصى ارتفاع للشمس", "Peak Solar Elevation"),
            value: `${fmt(info.noonElevationDeg, locale, 1)}°`,
          },
          {
            label: pick(locale, "ساعات الصيام التقديرية (فجر 18°–غروب)", "Est. Fasting Window (18° Dawn–Sunset)"),
            value: info.fastingMins !== null ? `${formatDurationHM(info.fastingMins)} (${formatClock24(info.dawn18Mins)})` : "—",
          },
        ],
        breakdown: [
          { label: "Daylight Hours", value: Number(daylightHours.toFixed(2)), color: "#f59e0b" },
          { label: "Night Hours", value: Number(nightHours.toFixed(2)), color: "#334155" },
        ],
        schedule: {
          headers: ["Milestone Date", "Sunrise", "Solar Noon", "Sunset", "Daylight"],
          rows: milestones.map((ms) => {
            const dInfo = computeSolarDay(year, ms.m, ms.d, lat, lon, tz);
            return [
              ms.label,
              dInfo.polarState === "normal" ? formatClock24(dInfo.sunriseMins) : "—",
              formatClock24(dInfo.solarNoonMins),
              dInfo.polarState === "normal" ? formatClock24(dInfo.sunsetMins) : "—",
              formatDurationHM(dInfo.daylightMins),
            ];
          }),
        },
      };
    },
  },
];
