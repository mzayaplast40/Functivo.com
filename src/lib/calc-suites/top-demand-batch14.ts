import { fmt, num, pick, type CalculatorDefinition } from "./types";

const EU_CUPS = ["AA", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J"] as const;
const US_CUPS = ["AA", "A", "B", "C", "D", "DD", "DDD", "G", "H", "I", "J"] as const;
const UK_CUPS = ["AA", "A", "B", "C", "D", "DD", "E", "F", "FF", "G", "GG"] as const;
const AU_CUPS = ["AA", "A", "B", "C", "D", "DD", "E", "F", "G", "H", "I"] as const;

function formatBraSizes(euBand: number, cupIdx: number) {
  const safeBand = Math.max(60, Math.min(125, euBand));
  const safeIdx = Math.max(0, Math.min(EU_CUPS.length - 1, cupIdx));
  const usBand = Math.round((safeBand - 60) / 5) * 2 + 28;
  const frBand = safeBand + 15;
  const auBand = usBand - 22;
  return {
    eu: `${safeBand}${EU_CUPS[safeIdx]}`,
    fr: `${frBand}${EU_CUPS[safeIdx]}`,
    us: `${usBand}${US_CUPS[safeIdx]}`,
    uk: `${usBand}${UK_CUPS[safeIdx]}`,
    au: `${auBand}${AU_CUPS[safeIdx]}`,
  };
}

export const TOP_DEMAND_BATCH14_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Final Exam Grade Needed Calculator (education)                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "final-grade-needed",
    category: "education",
    name: "Final Exam Grade Needed Calculator",
    nameAr: "حاسبة درجة الاختبار النهائي المطلوبة",
    description:
      "Calculate the exact minimum score needed on your final exam to hit your target course grade, plus max/min possible outcomes and a target-grade scenario table.",
    descriptionAr:
      "احسب الدرجة الدقيقة المطلوبة في الاختبار النهائي للوصول إلى المعدل المستهدف في المادة، مع أعلى وأقل درجة ممكنة وجدول سيناريوهات التقديرات.",
    formula: "Required = (Target − Current × (1 − w)) ÷ w",
    fields: [
      { key: "fgCurrentPct", label: "Current Grade (%)", labelAr: "درجتك الحالية (%)", defaultValue: 88, min: 0, max: 120, step: "0.5" },
      { key: "fgTargetPct", label: "Target Course Grade (%)", labelAr: "الدرجة المستهدفة (%)", defaultValue: 90, min: 0, max: 120, step: "0.5" },
      { key: "fgFinalWeightPct", label: "Final Exam Weight (%)", labelAr: "وزن الاختبار النهائي (%)", defaultValue: 30, min: 1, max: 99, step: "1" },
    ],
    examples: [
      {
        slug: "aiming-90-with-30pct-final",
        title: "Aiming for 90% with a 30% Final Exam",
        titleAr: "استهداف 90% مع اختبار نهائي بوزن 30%",
        summary: "With an 88% current average, you need 94.7% on the final exam to reach 90% (max possible is 91.6%).",
        summaryAr: "بمعدل حالي 88% تحتاج إلى 94.7% في النهائي لبلوغ 90% (وأعلى معدل ممكن 91.6%).",
        inputs: { fgCurrentPct: 88, fgTargetPct: 90, fgFinalWeightPct: 30 },
      },
      {
        slug: "passing-70-with-40pct-final",
        title: "Passing at 70% with a 40% Final Exam",
        titleAr: "النجاح عند 70% مع اختبار نهائي بوزن 40%",
        summary: "Starting from 65% before a heavy 40% final requires exactly 77.5% on the exam to pass with 70%.",
        summaryAr: "بمعدل حالي 65% قبل اختبار بوزن 40% يلزمك تحقيق 77.5% بالضبط للوصول إلى 70%.",
        inputs: { fgCurrentPct: 65, fgTargetPct: 70, fgFinalWeightPct: 40 },
      },
    ],
    compute: (v, locale) => {
      const current = Math.max(0, Math.min(120, num(v.fgCurrentPct, 88)));
      const target = Math.max(0, Math.min(120, num(v.fgTargetPct, 90)));
      const weightPct = Math.max(1, Math.min(99, num(v.fgFinalWeightPct, 30)));
      const w = weightPct / 100;

      const earnedWeighted = current * (1 - w);
      const needed = (target - earnedWeighted) / w;
      const maxPossible = earnedWeighted + 100 * w;
      const minPossible = earnedWeighted;
      const status =
        needed <= 0
          ? pick(locale, "مضمونة مسبقًا", "Guaranteed")
          : needed <= 100
          ? pick(locale, "قابلة للتحقيق", "Achievable")
          : pick(locale, "تتجاوز 100%", "Over 100%");

      const targets = [95, 90, 85, 80, 75, 70, 60];
      const rows = targets.map((t) => {
        const req = (t - earnedWeighted) / w;
        const ptsNeeded = Math.max(0, t - earnedWeighted);
        const feas =
          req <= 0
            ? pick(locale, "مضمونة", "Guaranteed")
            : req <= 100
            ? pick(locale, "ممكنة", "Possible")
            : pick(locale, "درجات إضافية", "Extra Credit");
        return [`${t}%`, `${fmt(req, locale, 1)}%`, `${fmt(ptsNeeded, locale, 1)} pts`, feas];
      });

      return {
        metrics: [
          {
            label: pick(locale, "الدرجة المطلوبة في النهائي", "Final Exam Score Needed"),
            value: `${fmt(needed, locale, 1)}%`,
            highlight: true,
          },
          {
            label: pick(locale, "حالة الهدف", "Goal Status"),
            value: status,
          },
          {
            label: pick(locale, "أعلى معدل ممكن", "Max Possible Grade"),
            value: `${fmt(maxPossible, locale, 1)}%`,
          },
          {
            label: pick(locale, "أقل معدل ممكن", "Min Possible (0% Final)"),
            value: `${fmt(minPossible, locale, 1)}%`,
          },
          {
            label: pick(locale, "نقاط مكتسبة حاليًا", "Points Already Earned"),
            value: `${fmt(earnedWeighted, locale, 1)} pts`,
          },
          {
            label: pick(locale, "وزن الاختبار النهائي", "Final Exam Weight"),
            value: `${fmt(weightPct, locale, 0)}%`,
          },
        ],
        breakdown: [
          { label: "Current Weighted Points", value: Number(earnedWeighted.toFixed(1)), color: "#0ea5e9" },
          { label: "Final Points Needed", value: Number(Math.max(0, target - earnedWeighted).toFixed(1)), color: "#10b981" },
          { label: "Remaining Margin to 100", value: Number(Math.max(0, 100 - target).toFixed(1)), color: "#94a3b8" },
        ],
        schedule: {
          title: pick(locale, "الدرجة المطلوبة حسب المعدل المستهدف", "Score Needed by Target Grade"),
          headers: ["Target Grade", "Min Final Score", "Weighted Pts", "Feasibility"],
          rows,
        },
        note: pick(
          locale,
          "تفترض الحاسبة أن باقي الدرجات قبل النهائي تمثل (100% − وزن النهائي). إذا كان الناتج أعلى من 100% فستحتاج إلى درجات إضافية.",
          "Assumes prior coursework covers (100% − Final Weight). Scores above 100% indicate extra credit is required to hit that target."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. pH, pOH, [H+] & [OH-] Concentration Calculator (scientific)           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "ph-poh-concentration",
    category: "scientific",
    name: "pH, pOH, [H⁺] & [OH⁻] Concentration Calculator",
    nameAr: "حاسبة الأس الهيدروجيني (pH وpOH وتركيز الأيونات)",
    description:
      "Convert instantly between pH, pOH, hydrogen ion concentration [H⁺], and hydroxide concentration [OH⁻] with acidity classification and everyday substance comparison.",
    descriptionAr:
      "حوّل فورًا بين pH وpOH وتركيز أيونات الهيدروجين [H⁺] والهيدروكسيد [OH⁻] مع تصنيف الحموضة والقاعدية ومقارنة بمحاليل يومية شائعة.",
    formula: "pH = −log₁₀[H⁺];   pOH = 14 − pH;   [H⁺]·[OH⁻] = 10⁻¹⁴",
    fields: [
      {
        key: "phMode",
        label: "Input Known Value",
        labelAr: "القيمة المعروفة",
        type: "select",
        defaultValue: "ph",
        options: [
          { value: "ph", label: "pH (0–14)", labelAr: "الأس الهيدروجيني pH" },
          { value: "poh", label: "pOH (0–14)", labelAr: "الأس الهيدروكسيلي pOH" },
          { value: "hplus", label: "[H⁺] Molarity (mol/L)", labelAr: "تركيز [H⁺] مولاري" },
        ],
      },
      { key: "phInputVal", label: "Value", labelAr: "القيمة المدخلة", defaultValue: 2.2, min: 0, max: 14, step: "any" },
    ],
    examples: [
      {
        slug: "lemon-juice-ph-2-2",
        title: "Lemon Juice (pH 2.2)",
        titleAr: "عصير الليمون (pH = 2.2)",
        summary: "Strong acidity: pOH is 11.8, [H⁺] = 6.31e-3 M, and it is 63,096× more acidic than pure water.",
        summaryAr: "حموضة قوية: pOH = 11.8 وتركيز [H⁺] = 6.31e-3 مولار، أي أكثر حمضية من الماء بـ ~63 ألف مرة.",
        inputs: { phMode: "ph", phInputVal: 2.2 },
      },
      {
        slug: "pure-water-neutral-7",
        title: "Pure Water (Neutral pH 7.0)",
        titleAr: "الماء النقي المتعادل (pH = 7.0)",
        summary: "Balanced aqueous equilibrium at 25 °C: pH = pOH = 7.0 and [H⁺] = [OH⁻] = 1.00e-7 M.",
        summaryAr: "توازن مائي مثالي عند 25°م: pH = pOH = 7.0 و[H⁺] = [OH⁻] = 1.00e-7 مولار.",
        inputs: { phMode: "ph", phInputVal: 7 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.phMode || "ph");
      const raw = num(v.phInputVal, 2.2);

      let pH = 7;
      if (mode === "poh") {
        const pohIn = Math.max(0, Math.min(14, raw));
        pH = 14 - pohIn;
      } else if (mode === "hplus") {
        const hIn = Math.max(1e-14, Math.min(1, raw > 0 ? raw : 1e-7));
        pH = Math.max(0, Math.min(14, -Math.log10(hIn)));
      } else {
        pH = Math.max(0, Math.min(14, raw));
      }

      const pOH = 14 - pH;
      const hPlus = Math.pow(10, -pH);
      const ohMinus = Math.pow(10, -pOH);
      const deltaFromNeutral = Math.abs(7 - pH);
      const ratio = Math.pow(10, deltaFromNeutral);

      const classification =
        pH < 3
          ? pick(locale, "حمضي قوي", "Strong Acid")
          : pH < 6.5
          ? pick(locale, "حمضي ضعيف", "Weak Acid")
          : pH <= 7.5
          ? pick(locale, "متعادل", "Neutral")
          : pH <= 11
          ? pick(locale, "قاعدي ضعيف", "Weak Base")
          : pick(locale, "قاعدي قوي", "Strong Base");

      const refSubstances: Array<[string, string, number]> = [
        ["Battery Acid", "حمض البطارية", 1.0],
        ["Lemon Juice", "عصير الليمون", 2.2],
        ["Vinegar", "الخل", 2.9],
        ["Coffee", "القهوة", 5.0],
        ["Pure Water", "الماء النقي", 7.0],
        ["Seawater", "ماء البحر", 8.1],
        ["Baking Soda", "بيكربونات الصوديوم", 8.4],
        ["Household Bleach", "المبيض المنزلي", 12.5],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "قيمة pH", "pH Value"),
            value: fmt(pH, locale, 2),
            highlight: true,
          },
          {
            label: pick(locale, "قيمة pOH", "pOH Value"),
            value: fmt(pOH, locale, 2),
          },
          {
            label: pick(locale, "تصنيف المحلول", "Classification"),
            value: classification,
          },
          {
            label: pick(locale, "تركيز الهيدروجين [H⁺]", "[H⁺] Concentration"),
            value: `${hPlus.toExponential(2)} M`,
          },
          {
            label: pick(locale, "تركيز الهيدروكسيد [OH⁻]", "[OH⁻] Concentration"),
            value: `${ohMinus.toExponential(2)} M`,
          },
          {
            label: pick(locale, "النسبة مقارنة بالتعادل", "Factor vs. Neutral"),
            value: `${fmt(ratio, locale, deltaFromNeutral < 2 ? 1 : 0)}×`,
          },
        ],
        breakdown: [
          { label: "pH Position (0–14)", value: Number(pH.toFixed(2)), color: pH < 7 ? "#ef4444" : pH > 7 ? "#3b82f6" : "#10b981" },
          { label: "pOH Balance (14 − pH)", value: Number(pOH.toFixed(2)), color: "#cbd5e1" },
        ],
        schedule: {
          title: pick(locale, "مقارنة بمحاليل يومية شائعة", "Common Substance pH Scale"),
          headers: ["Substance", "pH", "pOH", "Type"],
          rows: refSubstances.map(([en, ar, spH]) => [
            pick(locale, ar, en),
            fmt(spH, locale, 1),
            fmt(14 - spH, locale, 1),
            spH < 6.5
              ? pick(locale, "حمضي", "Acidic")
              : spH <= 7.5
              ? pick(locale, "متعادل", "Neutral")
              : pick(locale, "قاعدي", "Basic"),
          ]),
        },
        note: pick(
          locale,
          "تُحسب القيم عند درجة حرارة قياسية 25°م حيث Kw = 1.0 × 10⁻¹⁴. كل تغير بمقدار 1.0 على مقياس pH يعني تغير التركيز بعشرة أضعاف.",
          "Computed at standard 25 °C aqueous equilibrium (Kw = 1.0 × 10⁻¹⁴). Each 1.0 unit shift on the pH scale represents a 10× change in [H⁺]."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Projectile Motion Kinematics Calculator (scientific)                  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "projectile-motion-physics",
    category: "scientific",
    name: "Projectile Motion Kinematics Calculator",
    nameAr: "حاسبة حركة المقذوفات (الفيزياء والمدى والارتفاع)",
    description:
      "Calculate exact time of flight, maximum height, horizontal range, and impact velocity for any launch speed, angle, initial elevation, and gravity.",
    descriptionAr:
      "احسب زمن التحليق وأقصى ارتفاع والمدى الأفقي وسرعة الاصطدام لأي مقذوف بناءً على السرعة الابتدائية وزاوية الإطلاق والارتفاع والجاذبية.",
    formula: "T = (v₀sinθ + √((v₀sinθ)² + 2gh₀)) ÷ g;   R = v₀cosθ · T",
    fields: [
      { key: "pmVelocity", label: "Initial Velocity v₀ (m/s)", labelAr: "السرعة الابتدائية (م/ث)", defaultValue: 25, min: 1, max: 1000, step: "1" },
      { key: "pmAngleDeg", label: "Launch Angle θ (°)", labelAr: "زاوية الإطلاق (°)", defaultValue: 45, min: 1, max: 89, step: "1" },
      { key: "pmHeightM", label: "Initial Height h₀ (m)", labelAr: "الارتفاع الابتدائي (م)", defaultValue: 0, min: 0, max: 500, step: "0.5" },
      { key: "pmGravity", label: "Gravity g (m/s²)", labelAr: "تسارع الجاذبية (م/ث²)", defaultValue: 9.81, min: 0.5, max: 30, step: "0.01" },
    ],
    examples: [
      {
        slug: "45deg-optimal-range",
        title: "Optimal 45° Launch at 25 m/s (Ground Level)",
        titleAr: "إطلاق مثالي بزاوية 45° وسرعة 25 م/ث",
        summary: "Reaches maximum horizontal range of 63.71 m and peak height of 15.93 m in 3.60 s of flight.",
        summaryAr: "يحقق أقصى مدى أفقي 63.71 م وارتفاعًا أقصى 15.93 م خلال زمن تحليق 3.60 ث.",
        inputs: { pmVelocity: 25, pmAngleDeg: 45, pmHeightM: 0, pmGravity: 9.81 },
      },
      {
        slug: "elevated-launch-15m",
        title: "Elevated Launch — 20 m/s at 30° from 15 m",
        titleAr: "إطلاق من ارتفاع 15 م بسرعة 20 م/ث وزاوية 30°",
        summary: "Stays airborne for 3.04 s, travels 52.72 m horizontally, peaks at 20.10 m, and lands at 26.35 m/s.",
        summaryAr: "يحلق لمدة 3.04 ثانية ويقطع 52.72 م أفقيًا ويصل إلى ارتفاع 20.10 م بسرعة اصطدام 26.35 م/ث.",
        inputs: { pmVelocity: 20, pmAngleDeg: 30, pmHeightM: 15, pmGravity: 9.81 },
      },
    ],
    compute: (v, locale) => {
      const v0 = Math.max(1, num(v.pmVelocity, 25));
      const angleDeg = Math.max(1, Math.min(89, num(v.pmAngleDeg, 45)));
      const h0 = Math.max(0, num(v.pmHeightM, 0));
      const g = Math.max(0.5, num(v.pmGravity, 9.81));

      const rad = (angleDeg * Math.PI) / 180;
      const vx = v0 * Math.cos(rad);
      const vy0 = v0 * Math.sin(rad);
      const tFlight = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
      const tPeak = vy0 / g;
      const maxHeight = h0 + (vy0 * vy0) / (2 * g);
      const range = vx * tFlight;
      const vyImpact = vy0 - g * tFlight;
      const impactSpeed = Math.sqrt(vx * vx + vyImpact * vyImpact);

      const steps = [0, 1, 2, 3, 4, 5, 6];
      const rows = steps.map((i) => {
        const t = (tFlight * i) / 6;
        const x = vx * t;
        const y = Math.max(0, h0 + vy0 * t - 0.5 * g * t * t);
        const vy = vy0 - g * t;
        const spd = Math.sqrt(vx * vx + vy * vy);
        return [`${fmt(t, locale, 2)} s`, `${fmt(x, locale, 2)} m`, `${fmt(y, locale, 2)} m`, `${fmt(spd, locale, 2)} m/s`];
      });

      return {
        metrics: [
          {
            label: pick(locale, "المدى الأفقي (R)", "Horizontal Range"),
            value: `${fmt(range, locale, 2)} m`,
            highlight: true,
          },
          {
            label: pick(locale, "أقصى ارتفاع (Hₘₐₓ)", "Maximum Height"),
            value: `${fmt(maxHeight, locale, 2)} m`,
          },
          {
            label: pick(locale, "زمن التحليق الكلي", "Time of Flight"),
            value: `${fmt(tFlight, locale, 2)} s`,
          },
          {
            label: pick(locale, "زمن الوصول للذروة", "Time to Peak"),
            value: `${fmt(tPeak, locale, 2)} s`,
          },
          {
            label: pick(locale, "سرعة الاصطدام بالأرض", "Impact Speed"),
            value: `${fmt(impactSpeed, locale, 2)} m/s`,
          },
          {
            label: pick(locale, "السرعة الأفقية الثابتة", "Horizontal Speed vₓ"),
            value: `${fmt(vx, locale, 2)} m/s`,
          },
        ],
        breakdown: [
          { label: "Horizontal Velocity vₓ (m/s)", value: Number(vx.toFixed(2)), color: "#0ea5e9" },
          { label: "Vertical Velocity vᵧ₀ (m/s)", value: Number(vy0.toFixed(2)), color: "#f97316" },
        ],
        schedule: {
          title: pick(locale, "جدول نقاط المسار (الزمن، المسافة، الارتفاع)", "Trajectory Coordinates Over Time"),
          headers: ["Time", "X Distance", "Y Height", "Speed"],
          rows,
        },
        note: pick(
          locale,
          "تفترض المعادلات حركة مثالية دون مقاومة هواء وبجاذبية ثابتة (الأرض ≈ 9.81 م/ث²، القمر ≈ 1.62 م/ث²).",
          "Assumes vacuum kinematics with zero air drag and uniform gravity (Earth ≈ 9.81 m/s², Moon ≈ 1.62 m/s²)."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. International Bra Size Converter & Sister Sizes (trending)            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "bra-size-converter",
    category: "trending",
    name: "International Bra Size Converter & Sister Sizes",
    nameAr: "حاسبة ومحوّل مقاس حمالة الصدر العالمي",
    description:
      "Convert underbust and full bust measurements (cm) into accurate US, UK, EU, FR, and AU bra sizes, complete with sister-size equivalents.",
    descriptionAr:
      "حوّل قياس محيط أسفل الصدر ومحيط الصدر الكامل (سم) إلى المقاس الدقيق بالأنظمة الأمريكية والبريطانية والأوروبية والفرنسية والأسترالية مع المقاسات البديلة.",
    formula: "Diff = Bust − Underbust (cm);   EU Band = round(Underbust ÷ 5) × 5",
    fields: [
      { key: "bsUnderbustCm", label: "Underbust (cm)", labelAr: "محيط أسفل الصدر (سم)", defaultValue: 75, min: 60, max: 125, step: "1" },
      { key: "bsBustCm", label: "Full Bust (cm)", labelAr: "محيط الصدر الكامل (سم)", defaultValue: 90, min: 70, max: 155, step: "1" },
      {
        key: "bsSystem",
        label: "Primary Region",
        labelAr: "النظام الأساسي",
        type: "select",
        defaultValue: "eu",
        options: [
          { value: "eu", label: "EU (Europe / CM)", labelAr: "الأوروبي (EU)" },
          { value: "us", label: "US (United States)", labelAr: "الأمريكي (US)" },
          { value: "uk", label: "UK (United Kingdom)", labelAr: "البريطاني (UK)" },
          { value: "fr", label: "FR / ES (France & Spain)", labelAr: "الفرنسي/الإسباني (FR)" },
          { value: "au", label: "AU / NZ (Australia)", labelAr: "الأسترالي (AU)" },
        ],
      },
    ],
    examples: [
      {
        slug: "standard-75-90-cm",
        title: "75 cm Underbust / 90 cm Bust (EU 75B)",
        titleAr: "قياس 75 سم / 90 سم (EU 75B)",
        summary: "15 cm cup difference converts to EU 75B, US 34B, UK 34B, FR 90B, and AU 12B.",
        summaryAr: "فرق 15 سم يعادل EU 75B وUS/UK 34B وFR 90B وAU 12B.",
        inputs: { bsUnderbustCm: 75, bsBustCm: 90, bsSystem: "eu" },
      },
      {
        slug: "full-bust-85-106-cm",
        title: "85 cm Underbust / 106 cm Bust (US/UK 38DD)",
        titleAr: "قياس 85 سم / 106 سم (US/UK 38DD)",
        summary: "21 cm cup difference maps to EU 85E, FR 100E, US/UK 38DD, and AU 16DD.",
        summaryAr: "فرق 21 سم يعادل EU 85E وFR 100E وUS/UK 38DD وAU 16DD.",
        inputs: { bsUnderbustCm: 85, bsBustCm: 106, bsSystem: "us" },
      },
    ],
    compute: (v, locale) => {
      const underbust = Math.max(60, Math.min(125, num(v.bsUnderbustCm, 75)));
      const bust = Math.max(underbust + 8, Math.min(160, num(v.bsBustCm, 90)));
      const sys = String(v.bsSystem || "eu") as "eu" | "us" | "uk" | "fr" | "au";

      const euBand = Math.max(60, Math.min(125, Math.round(underbust / 5) * 5));
      const diff = bust - underbust;
      const cupIdx = Math.max(0, Math.min(EU_CUPS.length - 1, Math.floor((diff - 10) / 2)));

      const exact = formatBraSizes(euBand, cupIdx);
      const sisterDown = formatBraSizes(euBand - 5, cupIdx + 1);
      const sisterUp = formatBraSizes(euBand + 5, cupIdx - 1);

      const primaryLabels: Record<typeof sys, string> = {
        eu: "EU",
        us: "US",
        uk: "UK",
        fr: "FR/ES",
        au: "AU/NZ",
      };

      const rows = [
        [pick(locale, "أضيق (مقاس شقيق)", "Sister Down"), sisterDown.eu, sisterDown.us, sisterDown.uk, sisterDown.fr, sisterDown.au],
        [pick(locale, "المقاس الدقيق", "Exact Fit"), exact.eu, exact.us, exact.uk, exact.fr, exact.au],
        [pick(locale, "أوسع (مقاس شقيق)", "Sister Up"), sisterUp.eu, sisterUp.us, sisterUp.uk, sisterUp.fr, sisterUp.au],
      ];

      return {
        metrics: [
          {
            label: pick(locale, `مقاسك (${primaryLabels[sys]})`, `Your Size (${primaryLabels[sys]})`),
            value: exact[sys],
            highlight: true,
          },
          { label: "EU (Europe)", value: exact.eu },
          { label: "US (USA)", value: exact.us },
          { label: "UK (Britain)", value: exact.uk },
          { label: "FR / ES", value: exact.fr },
          {
            label: pick(locale, "فرق القياس (سم)", "Bust Difference"),
            value: `${fmt(diff, locale, 1)} cm`,
          },
        ],
        breakdown: [
          { label: "Underbust Band (cm)", value: Number(underbust.toFixed(1)), color: "#6366f1" },
          { label: "Cup Difference (cm)", value: Number(diff.toFixed(1)), color: "#ec4899" },
        ],
        schedule: {
          title: pick(locale, "المقاسات العالمية والمقاسات الشقيقة", "International & Sister Size Chart"),
          headers: ["Fit Type", "EU", "US", "UK", "FR", "AU"],
          rows,
        },
        note: pick(
          locale,
          "المقاسات الشقيقة تحافظ على نفس حجم الكوب تمامًا مع تضييق أو توسيع الشريط الخلفي. قد تختلف القصّات قليلًا بين العلامات التجارية.",
          "Sister sizes keep the exact same cup volume while adjusting band tightness. Cut and stretch can vary slightly by brand."
        ),
      };
    },
  },
];
