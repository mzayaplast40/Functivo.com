import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Data: Standard Gold Karat Fineness Table                                  */
/* -------------------------------------------------------------------------- */

const KARAT_OPTIONS = [
  { karat: 24, purity: 0.9999, labelEn: "24K (99.9% Pure)", labelAr: "عيار 24 (99.9% نقي)" },
  { karat: 22, purity: 22 / 24, labelEn: "22K (91.7% Fineness)", labelAr: "عيار 22 (91.7%)" },
  { karat: 21, purity: 21 / 24, labelEn: "21K (87.5% Fineness)", labelAr: "عيار 21 (87.5%)" },
  { karat: 18, purity: 18 / 24, labelEn: "18K (75.0% Fineness)", labelAr: "عيار 18 (75.0%)" },
  { karat: 14, purity: 14 / 24, labelEn: "14K (58.3% Fineness)", labelAr: "عيار 14 (58.3%)" },
  { karat: 10, purity: 10 / 24, labelEn: "10K (41.7% Fineness)", labelAr: "عيار 10 (41.7%)" },
  { karat: 9, purity: 9 / 24, labelEn: "9K (37.5% Fineness)", labelAr: "عيار 9 (37.5%)" },
];

const TROY_OZ_GRAMS = 31.1034768;
const TOLA_GRAMS = 11.6638038;
const GRAVITY = 9.80665;

/* -------------------------------------------------------------------------- */
/*  Helper: English Syllable & Readability Analyzer                           */
/* -------------------------------------------------------------------------- */

function countWordSyllables(rawWord: string): number {
  const w = rawWord.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

function analyzeReadability(text: string) {
  const clean = text.trim();
  const sentences = clean
    .split(/[.!?؟]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = Math.max(1, sentences.length);
  const words = clean.match(/[A-Za-z\u0600-\u06FF'-]+/g) || [];
  const wordCount = Math.max(1, words.length);

  let totalSyllables = 0;
  let complexWords = 0;
  for (const w of words) {
    const isLatin = /[A-Za-z]/.test(w);
    const syl = isLatin ? countWordSyllables(w) : Math.max(1, Math.round(w.length / 2.2));
    totalSyllables += syl;
    if (syl >= 3) complexWords += 1;
  }

  const avgWordsPerSentence = wordCount / sentenceCount;
  const avgSyllablesPerWord = totalSyllables / wordCount;
  const fleschEase = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
  const fkGrade = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  const fogIndex = 0.4 * (avgWordsPerSentence + 100 * (complexWords / wordCount));

  return {
    wordCount,
    sentenceCount,
    totalSyllables,
    complexWords,
    avgWordsPerSentence,
    avgSyllablesPerWord,
    fleschEase: Math.min(100, Math.max(0, fleschEase)),
    fkGrade: Math.max(0, fkGrade),
    fogIndex: Math.max(0, fogIndex),
  };
}

export const TOP_DEMAND_BATCH7_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Gold Karat Purity & Melt Value Calculator (currency)                  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "gold-karat-melt-value",
    category: "currency",
    name: "Gold Karat Purity & Melt Value Calculator",
    nameAr: "حاسبة نقاء الذهب وقيمة الصهر حسب العيار (24–9 قيراط)",
    description:
      "Calculate exact pure gold content, melt value, and dealer buyback payout for 24K, 22K, 21K, 18K, 14K, 10K, and 9K jewelry or bullion using grams, troy ounces, or tola.",
    descriptionAr:
      "احسب وزن الذهب الخالص وقيمة الصهر وصافي سعر البيع للذهب عيار 24 و22 و21 و18 و14 و10 و9 بالجرام أو الأونصة أو التولة مع جدول مقارنة كامل.",
    formula: "Melt Value = Weight (g) × (Karat ÷ 24) × (Spot ÷ 31.1035)",
    fields: [
      { key: "gkSpotPerOz", label: "24K Spot Price (per Troy oz)", labelAr: "سعر أونصة الذهب عيار 24", defaultValue: 2650, min: 100, max: 25000, step: "5" },
      { key: "gkWeight", label: "Item Weight", labelAr: "وزن القطعة", defaultValue: 25, min: 0.1, max: 10000, step: "0.1" },
      {
        key: "gkUnit",
        label: "Weight Unit",
        labelAr: "وحدة الوزن",
        type: "select",
        defaultValue: "g",
        options: [
          { value: "g", label: "Grams (g)", labelAr: "جرام (g)" },
          { value: "ozt", label: "Troy Ounces (ozt)", labelAr: "أونصة ذهب (ozt)" },
          { value: "tola", label: "Tola (11.66 g)", labelAr: "تولة (11.66 جم)" },
        ],
      },
      {
        key: "gkKarat",
        label: "Gold Karat Purity",
        labelAr: "عيار الذهب",
        type: "select",
        defaultValue: "18",
        options: KARAT_OPTIONS.map((k) => ({ value: String(k.karat), label: k.labelEn, labelAr: k.labelAr })),
      },
      { key: "gkSpreadPct", label: "Dealer Discount / Spread (%)", labelAr: "هامش خصم التاجر (%)", defaultValue: 5, min: 0, max: 50, step: "0.5" },
    ],
    examples: [
      {
        slug: "gold-18k-25g",
        title: "25 g of 18K Gold Jewelry ($2,650/oz, 5% Spread)",
        titleAr: "25 جرام ذهب عيار 18 (أونصة $2,650، خصم 5%)",
        summary: "Contains 18.75 g of pure gold with ~$1,597 melt value and ~$1,518 net dealer payout.",
        summaryAr: "تحتوي على 18.75 جرام ذهب خالص بقيمة صهر نحو $1,597 وصافي بيع $1,518.",
        inputs: { gkSpotPerOz: 2650, gkWeight: 25, gkUnit: "g", gkKarat: "18", gkSpreadPct: 5 },
      },
      {
        slug: "gold-21k-50g",
        title: "50 g of 21K Gold Jewelry ($2,650/oz, 3% Spread)",
        titleAr: "50 جرام ذهب عيار 21 (أونصة $2,650، خصم 3%)",
        summary: "Contains 43.75 g pure gold (87.5% fineness) worth ~$3,727 at spot melt value.",
        summaryAr: "تحتوي على 43.75 جرام ذهب خالص (نقاء 87.5%) بقيمة صهر نحو $3,727.",
        inputs: { gkSpotPerOz: 2650, gkWeight: 50, gkUnit: "g", gkKarat: "21", gkSpreadPct: 3 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const spotOz = Math.max(100, num(v.gkSpotPerOz, 2650));
      const weightInput = Math.max(0.1, num(v.gkWeight, 25));
      const unit = String(v.gkUnit || "g");
      const karatNum = num(v.gkKarat, 18);
      const spreadPct = Math.min(50, Math.max(0, num(v.gkSpreadPct, 5)));

      const weightGrams =
        unit === "ozt" ? weightInput * TROY_OZ_GRAMS : unit === "tola" ? weightInput * TOLA_GRAMS : weightInput;
      const karatObj = KARAT_OPTIONS.find((k) => k.karat === karatNum) || KARAT_OPTIONS[3];
      const pureGrams = weightGrams * karatObj.purity;
      const alloyGrams = Math.max(0, weightGrams - pureGrams);
      const pricePerPureGram = spotOz / TROY_OZ_GRAMS;
      const meltValue = pureGrams * pricePerPureGram;
      const pricePerItemGram = meltValue / weightGrams;
      const netPayout = meltValue * (1 - spreadPct / 100);
      const spreadLoss = meltValue - netPayout;

      const rows = KARAT_OPTIONS.map((k) => {
        const kPerG = pricePerPureGram * k.purity;
        const kMelt = weightGrams * kPerG;
        return [
          `${k.karat}K${k.karat === karatNum ? " ✓" : ""}`,
          `${fmt(k.purity * 100, locale, 1)}%`,
          cur(kPerG, locale, pref),
          cur(kMelt, locale, pref),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "قيمة الصهر الفورية (Melt Value)", "Exact Melt Value"),
            value: cur(meltValue, locale, pref),
            highlight: true,
          },
          {
            label: pick(locale, "صافي البيع المتوقع بعد الخصم", "Est. Dealer Payout"),
            value: cur(netPayout, locale, pref),
          },
          {
            label: pick(locale, "وزن الذهب الخالص (24K)", "Pure Gold Content"),
            value: `${fmt(pureGrams, locale, 2)} g (${fmt(pureGrams / TROY_OZ_GRAMS, locale, 3)} ozt)`,
          },
          {
            label: pick(locale, "سعر الجرام لهذا العيار", "Price per Gram (This Karat)"),
            value: cur(pricePerItemGram, locale, pref),
          },
          {
            label: pick(locale, "سعر جرام عيار 24 الخالص", "24K Pure Gold / Gram"),
            value: cur(pricePerPureGram, locale, pref),
          },
          {
            label: pick(locale, "خصم التاجر / الفارق", "Dealer Spread Deduction"),
            value: cur(spreadLoss, locale, pref),
          },
        ],
        breakdown: [
          { label: "Pure Gold Mass (g)", value: Number(pureGrams.toFixed(2)), color: "#f59e0b" },
          { label: "Alloy Metals Mass (g)", value: Number(alloyGrams.toFixed(2)), color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Karat", "Purity %", "Rate / Gram", "Melt Value"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Decibel (dB) Distance Attenuation & Safe Exposure (tech)              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "decibel-spl-distance",
    category: "tech",
    name: "Decibel (dB) Distance Attenuation & Noise Safety Calculator",
    nameAr: "حاسبة تلاشي الصوت بالديسيبل (dB) وحدود الأمان السمعي",
    description:
      "Calculate Sound Pressure Level (dB SPL) drop over distance using the inverse-square law, plus OSHA and NIOSH safe daily exposure durations for concerts, audio rigs, and worksites.",
    descriptionAr:
      "احسب انخفاض مستوى الصوت بالديسيبل (dB SPL) مع تغير المسافة وفق قانون التربيع العكسي، مع مدد التعرض اليومية الآمنة وفق معياري OSHA وNIOSH.",
    formula: "L₂ = L₁ − k × log₁₀(r₂ ÷ r₁)   (k = 20 free-field)",
    fields: [
      { key: "dbSourceSpl", label: "Measured Sound Level L₁ (dB SPL)", labelAr: "شدة الصوت المقاسة L₁ (dB)", defaultValue: 110, min: 20, max: 160, step: "0.5" },
      { key: "dbSourceDistM", label: "Reference Distance r₁ (m)", labelAr: "مسافة القياس الأصلية r₁ (م)", defaultValue: 1, min: 0.1, max: 500, step: "0.1" },
      { key: "dbTargetDistM", label: "Target Listener Distance r₂ (m)", labelAr: "المسافة المستهدفة r₂ (م)", defaultValue: 10, min: 0.1, max: 5000, step: "0.5" },
      {
        key: "dbEnvMode",
        label: "Acoustic Environment",
        labelAr: "بيئة الانتشار الصوتي",
        type: "select",
        defaultValue: "free",
        options: [
          { value: "free", label: "Outdoor Free-Field (Point Source −6 dB/2×)", labelAr: "فضاء مفتوح / مصدر نقطي (−6 dB)" },
          { value: "semi", label: "Semi-Reverberant Room (−4.5 dB/2×)", labelAr: "غرفة شبه عاكسة (−4.5 dB)" },
          { value: "line", label: "Line Array / Corridor (−3 dB/2×)", labelAr: "صف سماعات / ممر (−3 dB)" },
        ],
      },
    ],
    examples: [
      {
        slug: "concert-speaker-10m",
        title: "Concert Speaker (110 dB @ 1 m → 10 m Outdoor)",
        titleAr: "سماعة حفل (110 dB على 1 م ← 10 م بالخارج)",
        summary: "Inverse-square attenuation drops sound pressure by 20 dB to 90 dB (OSHA 8 h / NIOSH 2.5 h).",
        summaryAr: "ينخفض مستوى الصوت بمقدار 20 dB ليصبح 90 dB (آمن 8 ساعات حسب OSHA و2.5 حسب NIOSH).",
        inputs: { dbSourceSpl: 110, dbSourceDistM: 1, dbTargetDistM: 10, dbEnvMode: "free" },
      },
      {
        slug: "generator-7m",
        title: "Portable Generator (92 dB @ 1 m → 7 m)",
        titleAr: "مولد كهربائي (92 dB على 1 م ← 7 م)",
        summary: "Drops sound level to ~75.1 dB, comfortably below hazardous workplace exposure thresholds.",
        summaryAr: "ينخفض الصوت إلى نحو 75.1 dB، وهو أقل بأمان من حدود الضوضاء المهنية الخطرة.",
        inputs: { dbSourceSpl: 92, dbSourceDistM: 1, dbTargetDistM: 7, dbEnvMode: "free" },
      },
    ],
    compute: (v, locale) => {
      const l1 = Math.min(160, Math.max(20, num(v.dbSourceSpl, 110)));
      const r1 = Math.max(0.1, num(v.dbSourceDistM, 1));
      const r2 = Math.max(0.1, num(v.dbTargetDistM, 10));
      const env = String(v.dbEnvMode || "free");
      const k = env === "line" ? 10 : env === "semi" ? 15 : 20;

      const deltaDb = k * Math.log10(r2 / r1);
      const l2 = Math.max(0, l1 - deltaDb);
      const oshaHours = l2 <= 80 ? 24 : Math.min(24, 8 / Math.pow(2, (l2 - 90) / 5));
      const nioshHours = l2 <= 75 ? 24 : Math.min(24, 8 / Math.pow(2, (l2 - 85) / 3));

      const formatExposure = (hrs: number) => {
        if (hrs >= 24) return pick(locale, "24 ساعة (آمن)", "Safe (24+ h)");
        if (hrs < 1) return `${fmt(hrs * 60, locale, 1)} min`;
        return `${fmt(hrs, locale, 2)} h`;
      };

      const riskLabel = (db: number) => {
        if (db < 70) return pick(locale, "آمن تمامًا", "Safe");
        if (db < 85) return pick(locale, "مقبول / معتدل", "Moderate");
        if (db < 95) return pick(locale, "مرتفع — يُنصح بواقي أذن", "High — Protection Advised");
        if (db < 110) return pick(locale, "خطر إتلاف السمع سريعًا", "Hazardous");
        return pick(locale, "خطر فوري بالغ", "Extreme Hearing Danger");
      };

      const dists = [1, 2, 5, 10, 20, 50];
      const rows = dists.map((d) => {
        const ld = Math.max(0, l1 - k * Math.log10(d / r1));
        const nH = ld <= 75 ? 24 : Math.min(24, 8 / Math.pow(2, (ld - 85) / 3));
        return [`${d} m`, `${fmt(ld, locale, 1)} dB`, formatExposure(nH), riskLabel(ld)];
      });

      return {
        metrics: [
          {
            label: pick(locale, "شدة الصوت عند المسافة المستهدفة", "Sound Level at Target (L₂)"),
            value: `${fmt(l2, locale, 1)} dB SPL`,
            highlight: true,
          },
          {
            label: pick(locale, "مقدار التغير في الشدة", "Attenuation Change (ΔdB)"),
            value: `${deltaDb >= 0 ? "−" : "+"}${fmt(Math.abs(deltaDb), locale, 1)} dB`,
          },
          {
            label: pick(locale, "الحد الآمن اليومي (NIOSH 85 dB)", "NIOSH Safe Daily Limit"),
            value: formatExposure(nioshHours),
          },
          {
            label: pick(locale, "الحد الآمن اليومي (OSHA 90 dB)", "OSHA Safe Daily Limit"),
            value: formatExposure(oshaHours),
          },
          {
            label: pick(locale, "تقييم الخطورة السمعية", "Hearing Risk Level"),
            value: riskLabel(l2),
          },
          {
            label: pick(locale, "نسبة المسافة (r₂ ÷ r₁)", "Distance Ratio (r₂ / r₁)"),
            value: `${fmt(r2 / r1, locale, 2)}×`,
          },
        ],
        breakdown: [
          { label: "Remaining Level (dB)", value: Number(l2.toFixed(1)), color: "#f97316" },
          { label: "Attenuated Drop (dB)", value: Number(Math.max(0, deltaDb).toFixed(1)), color: "#22c55e" },
        ],
        schedule: {
          headers: ["Distance", "Sound Level", "NIOSH Limit", "Risk Level"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Flesch-Kincaid Readability & Grade Level Calculator (publishing)      */
  /* ------------------------------------------------------------------------ */
  {
    slug: "flesch-readability-score",
    category: "publishing",
    name: "Flesch-Kincaid Readability & Grade Level Calculator",
    nameAr: "حاسبة سهولة القراءة Flesch-Kincaid ومستوى النص",
    description:
      "Analyze pasted articles, landing pages, or essays for Flesch Reading Ease (0–100), Flesch-Kincaid Grade Level, Gunning Fog Index, syllable density, and reading time.",
    descriptionAr:
      "حلّل المقالات والصفحات والفقرات النصية لحساب مؤشر Flesch لسهولة القراءة (0–100) ومستوى الصف الدراسي ومؤشر Gunning Fog وعدد المقاطع وزمن القراءة.",
    formula: "FRE = 206.835 − 1.015(W/S) − 84.6(Syl/W)",
    fields: [
      {
        key: "frSampleText",
        label: "Text to Analyze (paste article or paragraph)",
        labelAr: "النص المراد تحليله (فقرة أو مقال)",
        type: "text",
        defaultValue:
          "Clear writing helps readers grasp complex ideas fast. Short sentences keep people engaged from the first word to the last. When you pick simple words, your message reaches a wider audience and earns more trust online. Always review your draft aloud to catch long phrases before you hit publish.",
      },
    ],
    examples: [
      {
        slug: "plain-business-copy",
        title: "Plain Business Copy (High Readability)",
        titleAr: "نص تسويقي مبسط (سهولة قراءة عالية)",
        summary: "Short sentences and everyday vocabulary score high on Flesch Reading Ease (~75+).",
        summaryAr: "الجمل القصيرة والمفردات الواضحة تحقق درجة مرتفعة على مقياس Flesch.",
        inputs: {
          frSampleText:
            "Clear writing helps readers grasp complex ideas fast. Short sentences keep people engaged from the first word to the last. When you pick simple words, your message reaches a wider audience and earns more trust online. Always review your draft aloud to catch long phrases before you hit publish.",
        },
      },
      {
        slug: "academic-dense-prose",
        title: "Dense Academic Paragraph (Technical Level)",
        titleAr: "فقرة أكاديمية كثيفة (مستوى جامعي متقدم)",
        summary: "Multisyllabic terminology lowers Flesch Reading Ease and raises the US grade level above 14.",
        summaryAr: "المصطلحات متعددة المقاطع تخفض مؤشر السهولة وترفع مستوى القراءة الأكاديمي.",
        inputs: {
          frSampleText:
            "Contemporary macroeconomic stabilization frameworks increasingly emphasize multidimensional transmission mechanisms integrating institutional credibility, expectations management, and structural productivity differentials. Consequently, empirical econometric evaluations necessitate rigorous identification strategies to distinguish transitory exogenous disturbances from persistent equilibrium realignments.",
        },
      },
    ],
    compute: (v, locale) => {
      const sample = String(v.frSampleText || "").trim() || "Write clear sentences.";
      const stats = analyzeReadability(sample);
      const readSec = Math.round((stats.wordCount / 225) * 60);
      const speakSec = Math.round((stats.wordCount / 135) * 60);

      const difficultyBand = (fre: number) => {
        if (fre >= 90) return pick(locale, "سهل جدًا (الصف 5)", "Very Easy (Grade 5)");
        if (fre >= 80) return pick(locale, "سهل (الصف 6)", "Easy (Grade 6)");
        if (fre >= 70) return pick(locale, "مريح / واضح (الصف 7)", "Fairly Easy (Grade 7)");
        if (fre >= 60) return pick(locale, "قياسي ممتاز (8–9)", "Standard (Grades 8–9)");
        if (fre >= 50) return pick(locale, "متوسط الصعوبة (10–12)", "Fairly Difficult (10–12)");
        if (fre >= 30) return pick(locale, "صعب (جامعي)", "Difficult (College)");
        return pick(locale, "صعب جدًا (أكاديمي متخصص)", "Very Confusing (Graduate)");
      };

      const rows = [
        [pick(locale, "إجمالي الكلمات", "Words"), `${stats.wordCount}`, "—", pick(locale, "طول النص", "Length")],
        [pick(locale, "الجمل", "Sentences"), `${stats.sentenceCount}`, `${fmt(stats.avgWordsPerSentence, locale, 1)} w/s`, pick(locale, "المثالي: 12–18", "Target: 12–18")],
        [pick(locale, "المقاطع الصوتية", "Syllables"), `${stats.totalSyllables}`, `${fmt(stats.avgSyllablesPerWord, locale, 2)} /w`, pick(locale, "المثالي: <1.6", "Target: <1.6")],
        [pick(locale, "الكلمات المعقدة (3+ مقاطع)", "Complex Words (3+ syl)"), `${stats.complexWords}`, `${fmt((stats.complexWords / stats.wordCount) * 100, locale, 1)}%`, pick(locale, "المثالي: <15%", "Target: <15%")],
        [pick(locale, "زمن القراءة / الإلقاء", "Reading / Speaking"), `${readSec}s`, `${speakSec}s`, "225 / 135 wpm"],
      ];

      const simpleWords = Math.max(0, stats.wordCount - stats.complexWords);

      return {
        metrics: [
          {
            label: pick(locale, "مؤشر Flesch لسهولة القراءة", "Flesch Reading Ease"),
            value: `${fmt(stats.fleschEase, locale, 1)} / 100`,
            highlight: true,
          },
          {
            label: pick(locale, "مستوى الصف الدراسي (FK Grade)", "Flesch-Kincaid Grade Level"),
            value: `${pick(locale, "الصف", "Grade")} ${fmt(stats.fkGrade, locale, 1)}`,
          },
          {
            label: pick(locale, "مؤشر الضبابية (Gunning Fog)", "Gunning Fog Index"),
            value: `${fmt(stats.fogIndex, locale, 1)}`,
          },
          {
            label: pick(locale, "التقييم العام للنص", "Readability Band"),
            value: difficultyBand(stats.fleschEase),
          },
          {
            label: pick(locale, "متوسط الكلمات في الجملة", "Avg. Words / Sentence"),
            value: `${fmt(stats.avgWordsPerSentence, locale, 1)}`,
          },
          {
            label: pick(locale, "زمن القراءة المقدر", "Est. Reading Time"),
            value: readSec >= 60 ? `${fmt(readSec / 60, locale, 1)} min` : `${readSec} sec`,
          },
        ],
        breakdown: [
          { label: "Simple Words (1–2 syl)", value: simpleWords, color: "#10b981" },
          { label: "Complex Words (3+ syl)", value: stats.complexWords, color: "#f43f5e" },
        ],
        schedule: {
          headers: ["Text Metric", "Count", "Average", "Benchmark"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Kinetic Energy, Potential Energy & Momentum Calculator (education)    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "kinetic-energy-momentum",
    category: "education",
    name: "Kinetic Energy, Potential Energy & Momentum Calculator",
    nameAr: "حاسبة الطاقة الحركية وطاقة الوضع والزخم (KE = ½mv²)",
    description:
      "Calculate kinetic energy (KE), gravitational potential energy (PE), total mechanical energy, linear momentum (p), free-fall impact speed, and braking distance.",
    descriptionAr:
      "احسب الطاقة الحركية (KE) وطاقة الوضع الجذبية (PE) والطاقة الميكانيكية الكلية والزخم الخطي (p) وسرعة الاصطدام ومسافة التوقف.",
    formula: "KE = ½mv²;   PE = mgh;   p = mv;   d = v² ÷ (2μg)",
    fields: [
      { key: "keMassKg", label: "Object Mass m (kg)", labelAr: "كتلة الجسم m (كجم)", defaultValue: 1500, min: 0.01, max: 1000000, step: "1" },
      { key: "keSpeedMs", label: "Velocity v (m/s)", labelAr: "السرعة v (م/ث)", defaultValue: 25, min: 0, max: 30000, step: "0.5" },
      { key: "keHeightM", label: "Height Above Ground h (m)", labelAr: "الارتفاع عن السطح h (م)", defaultValue: 0, min: 0, max: 10000, step: "0.5" },
      { key: "keFrictionMu", label: "Friction Coefficient μ (braking)", labelAr: "معامل الاحتكاك μ (للكبح)", defaultValue: 0.7, min: 0.05, max: 1.5, step: "0.05" },
    ],
    examples: [
      {
        slug: "car-1500kg-25ms",
        title: "1,500 kg Car at 90 km/h (25 m/s, μ = 0.7)",
        titleAr: "سيارة 1,500 كجم بسرعة 90 كم/س (25 م/ث)",
        summary: "Produces 468.75 kJ kinetic energy, 37,500 kg·m/s momentum, and ~45.5 m braking distance.",
        summaryAr: "تنتج 468.75 كيلوجول طاقة حركية وزخم 37,500 كجم·م/ث ومسافة توقف 45.5 متر.",
        inputs: { keMassKg: 1500, keSpeedMs: 25, keHeightM: 0, keFrictionMu: 0.7 },
      },
      {
        slug: "drop-10kg-20m",
        title: "10 kg Dropped Mass From 20 m Height",
        titleAr: "جسم 10 كجم على ارتفاع 20 متر",
        summary: "Stores 1,961.3 J potential energy yielding ~19.81 m/s impact speed on free fall.",
        summaryAr: "يختزن 1,961.3 جول طاقة وضع تتحول إلى سرعة اصطدام تقارب 19.81 م/ث.",
        inputs: { keMassKg: 10, keSpeedMs: 0, keHeightM: 20, keFrictionMu: 0.5 },
      },
    ],
    compute: (v, locale) => {
      const m = Math.max(0.01, num(v.keMassKg, 1500));
      const speed = Math.max(0, num(v.keSpeedMs, 25));
      const h = Math.max(0, num(v.keHeightM, 0));
      const mu = Math.min(1.5, Math.max(0.05, num(v.keFrictionMu, 0.7)));

      const keJ = 0.5 * m * speed * speed;
      const peJ = m * GRAVITY * h;
      const totalE = keJ + peJ;
      const momentum = m * speed;
      const impactSpeed = Math.sqrt(speed * speed + 2 * GRAVITY * h);
      const stopDist = (speed * speed) / (2 * mu * GRAVITY);

      const mults = [0.5, 1, 1.5, 2];
      const rows = mults.map((f) => {
        const vs = speed > 0 ? speed * f : impactSpeed * f;
        const k = 0.5 * m * vs * vs;
        const d = (vs * vs) / (2 * mu * GRAVITY);
        return [
          `${fmt(vs, locale, 1)} m/s (${fmt(vs * 3.6, locale, 0)} km/h)`,
          `${fmt(k / 1000, locale, 2)} kJ`,
          `${fmt(m * vs, locale, 0)} kg·m/s`,
          `${fmt(d, locale, 1)} m`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "الطاقة الحركية (KE)", "Kinetic Energy (KE)"),
            value: keJ >= 1000 ? `${fmt(keJ / 1000, locale, 2)} kJ` : `${fmt(keJ, locale, 1)} J`,
            highlight: true,
          },
          {
            label: pick(locale, "طاقة الوضع الجذبية (PE)", "Potential Energy (PE)"),
            value: peJ >= 1000 ? `${fmt(peJ / 1000, locale, 2)} kJ` : `${fmt(peJ, locale, 1)} J`,
          },
          {
            label: pick(locale, "الطاقة الميكانيكية الكلية", "Total Mechanical Energy"),
            value: totalE >= 1000 ? `${fmt(totalE / 1000, locale, 2)} kJ` : `${fmt(totalE, locale, 1)} J`,
          },
          {
            label: pick(locale, "الزخم الخطي (p = mv)", "Linear Momentum (p)"),
            value: `${fmt(momentum, locale, 1)} kg·m/s`,
          },
          {
            label: pick(locale, "مسافة التوقف بالكبح", "Braking Distance"),
            value: `${fmt(stopDist, locale, 2)} m`,
          },
          {
            label: pick(locale, "السرعة القصوى بعد الهبوط", "Impact Speed (from h)"),
            value: `${fmt(impactSpeed, locale, 2)} m/s`,
          },
        ],
        breakdown: [
          { label: "Kinetic Energy (J)", value: Number(keJ.toFixed(1)), color: "#2563eb" },
          { label: "Potential Energy (J)", value: Number(peJ.toFixed(1)), color: "#8b5cf6" },
        ],
        schedule: {
          headers: ["Velocity", "Kinetic Energy", "Momentum", "Stop Distance"],
          rows,
        },
      };
    },
  },
];
