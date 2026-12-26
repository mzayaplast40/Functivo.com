import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Helpers: Linux chmod Octal & Symbolic Mapping                             */
/* -------------------------------------------------------------------------- */

const PERM_OPTIONS = [
  { value: "7", label: "7 — Read, Write & Execute (rwx)", labelAr: "7 — قراءة وكتابة وتشغيل (rwx)" },
  { value: "6", label: "6 — Read & Write (rw-)", labelAr: "6 — قراءة وكتابة (rw-)" },
  { value: "5", label: "5 — Read & Execute (r-x)", labelAr: "5 — قراءة وتشغيل (r-x)" },
  { value: "4", label: "4 — Read Only (r--)", labelAr: "4 — قراءة فقط (r--)" },
  { value: "3", label: "3 — Write & Execute (-wx)", labelAr: "3 — كتابة وتشغيل (-wx)" },
  { value: "2", label: "2 — Write Only (-w-)", labelAr: "2 — كتابة فقط (-w-)" },
  { value: "1", label: "1 — Execute Only (--x)", labelAr: "1 — تشغيل فقط (--x)" },
  { value: "0", label: "0 — None (---)", labelAr: "0 — بدون صلاحيات (---)" },
];

function digitToRwx(d: number): string {
  const n = Math.min(7, Math.max(0, Math.round(d)));
  return `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`;
}

function countBits(d: number): number {
  const n = Math.min(7, Math.max(0, Math.round(d)));
  return ((n & 4) ? 1 : 0) + ((n & 2) ? 1 : 0) + ((n & 1) ? 1 : 0);
}

/* -------------------------------------------------------------------------- */
/*  Helpers: Synodic Lunar Phase Astronomy (Meeus Reference Epoch)            */
/* -------------------------------------------------------------------------- */

const SYNODIC_MONTH = 29.530588853;
const REF_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);
const MS_PER_DAY = 86_400_000;

function formatIsoDateUtc(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const TOP_DEMAND_BATCH8_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Linux chmod File Permissions Calculator (tech)                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "chmod-linux-permissions",
    category: "tech",
    name: "Linux chmod Permissions Calculator (Octal & Symbolic)",
    nameAr: "حاسبة صلاحيات لينكس chmod (رقمي ورمزي)",
    description:
      "Convert POSIX Owner, Group, and Public permissions between octal digits (e.g., 755, 644), symbolic notation (rwxr-xr-x), special bits (setuid/setgid/sticky), and ready-to-copy chmod commands.",
    descriptionAr:
      "حوّل صلاحيات المالك والمجموعة والعامة في أنظمة لينكس ويونكس بين النظام الثماني (مثل 755 و644) والرمزي (rwxr-xr-x) والبتات الخاصة مع أمر chmod جاهز للنسخ.",
    formula: "Digit = 4(Read) + 2(Write) + 1(Execute)",
    fields: [
      { key: "chOwner", label: "Owner (User) Permissions", labelAr: "صلاحيات المالك (Owner)", type: "select", defaultValue: "7", options: PERM_OPTIONS },
      { key: "chGroup", label: "Group Permissions", labelAr: "صلاحيات المجموعة (Group)", type: "select", defaultValue: "5", options: PERM_OPTIONS },
      { key: "chPublic", label: "Public (Others) Permissions", labelAr: "صلاحيات العامة (Others)", type: "select", defaultValue: "5", options: PERM_OPTIONS },
      {
        key: "chSpecial",
        label: "Special Bit (Optional)",
        labelAr: "البت الخاص (اختياري)",
        type: "select",
        defaultValue: "0",
        options: [
          { value: "0", label: "None (Standard 3-digit)", labelAr: "بدون (قياسي 3 أرقام)" },
          { value: "4", label: "Setuid (4xxx)", labelAr: "تعيين المعرّف Setuid (4xxx)" },
          { value: "2", label: "Setgid (2xxx)", labelAr: "تعيين المجموعة Setgid (2xxx)" },
          { value: "1", label: "Sticky Bit (1xxx)", labelAr: "البت الثابت Sticky Bit (1xxx)" },
        ],
      },
      { key: "chTargetPath", label: "File or Directory Path", labelAr: "اسم الملف أو المجلد", type: "text", defaultValue: "script.sh" },
    ],
    examples: [
      {
        slug: "chmod-755-executable",
        title: "chmod 755 — Public Web Folder or Executable Script",
        titleAr: "chmod 755 — مجلد ويب عام أو سكربت تنفيذي",
        summary: "Full owner control (rwx) with read and execute access for group and others (r-x).",
        summaryAr: "تحكم كامل للمالك (rwx) مع قراءة وتشغيل فقط للمجموعة والعامة (r-x).",
        inputs: { chOwner: "7", chGroup: "5", chPublic: "5", chSpecial: "0", chTargetPath: "script.sh" },
      },
      {
        slug: "chmod-644-config",
        title: "chmod 644 — Standard Website / Config File",
        titleAr: "chmod 644 — ملف موقع أو إعدادات قياسي",
        summary: "Owner can read and write (rw-), while group and public visitors have read-only access (r--).",
        summaryAr: "المالك يقرأ ويكتب (rw-) بينما الباقون للقراءة فقط (r--).",
        inputs: { chOwner: "6", chGroup: "4", chPublic: "4", chSpecial: "0", chTargetPath: "index.html" },
      },
    ],
    compute: (v, locale) => {
      const o = Math.min(7, Math.max(0, Math.round(num(v.chOwner, 7))));
      const g = Math.min(7, Math.max(0, Math.round(num(v.chGroup, 5))));
      const p = Math.min(7, Math.max(0, Math.round(num(v.chPublic, 5))));
      const s = Math.min(7, Math.max(0, Math.round(num(v.chSpecial, 0))));
      const target = String(v.chTargetPath || "file").trim() || "file";

      let oSym = digitToRwx(o);
      let gSym = digitToRwx(g);
      let pSym = digitToRwx(p);
      if (s & 4) oSym = oSym.slice(0, 2) + (o & 1 ? "s" : "S");
      if (s & 2) gSym = gSym.slice(0, 2) + (g & 1 ? "s" : "S");
      if (s & 1) pSym = pSym.slice(0, 2) + (p & 1 ? "t" : "T");

      const octal = s > 0 ? `${s}${o}${g}${p}` : `${o}${g}${p}`;
      const symbolic = `${oSym}${gSym}${pSym}`;
      const command = `chmod ${octal} ${target}`;
      const activeBits = countBits(o) + countBits(g) + countBits(p);
      const lockedBits = 9 - activeBits;

      const audit =
        p & 2
          ? pick(locale, "تحذير: كتابة مفتوحة للجميع ⚠", "Risk: World-Writable ⚠")
          : o === 6 && g === 0 && p === 0
          ? pick(locale, "أمان عالٍ (خاص بالمالك)", "Hardened (Owner-Only)")
          : o === 7 && g === 5 && p === 5
          ? pick(locale, "قياسي وآمن للتشغيل", "Standard Executable")
          : o === 6 && g === 4 && p === 4
          ? pick(locale, "قياسي وآمن للملفات", "Standard File Mode")
          : pick(locale, "صلاحيات مخصصة", "Custom Mode");

      const presets = [
        ["600", "rw-------", pick(locale, "مفاتيح SSH وملفات سرية", "SSH keys / secrets")],
        ["644", "rw-r--r--", pick(locale, "ملفات الويب والنصوص", "HTML / config files")],
        ["700", "rwx------", pick(locale, "مجلد خاص بالمالك", "Private directory")],
        ["755", "rwxr-xr-x", pick(locale, "مجلدات عامة وسكربتات", "Scripts / web folders")],
        ["775", "rwxrwxr-x", pick(locale, "مجلد فريق مشترك", "Shared group folder")],
        ["777", "rwxrwxrwx", pick(locale, "مفتوح للجميع (غير آمن)", "Avoid — insecure")],
      ];
      const rows = presets.map(([code, sym, desc]) => [
        `${code}${code === octal ? " ✓" : ""}`,
        sym,
        desc,
        `chmod ${code}`,
      ]);

      return {
        metrics: [
          {
            label: pick(locale, "الرمز الثماني (Octal)", "Octal Permission Code"),
            value: octal,
            highlight: true,
          },
          {
            label: pick(locale, "الصيغة الرمزية (Symbolic)", "Symbolic String"),
            value: symbolic,
          },
          {
            label: pick(locale, "أمر الطرفية الجاهز", "Shell Command"),
            value: command,
          },
          {
            label: pick(locale, "تقييم الأمان", "Security Assessment"),
            value: audit,
          },
          {
            label: pick(locale, "الصلاحيات المفعّلة", "Enabled Bits (of 9)"),
            value: `${activeBits} / 9`,
          },
          {
            label: pick(locale, "أمر المجلدات التكراري", "Recursive Directory Command"),
            value: `chmod -R ${octal} ${target}`,
          },
        ],
        breakdown: [
          { label: "Granted Permission Bits", value: activeBits, color: "#10b981" },
          { label: "Restricted Permission Bits", value: lockedBits, color: "#64748b" },
        ],
        schedule: {
          headers: ["Octal", "Symbolic", "Common Use", "Command"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Wood Fence Posts, Rails & Pickets Material Calculator (construction)  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "fence-material-estimator",
    category: "construction",
    name: "Wood Fence Posts, Rails & Pickets Calculator",
    nameAr: "حاسبة مواد الأسوار الخشبية (الأعمدة والعوارض والألواح)",
    description:
      "Estimate fence sections, vertical posts, horizontal rails, pickets/boards, concrete bags per post, screws, and total material cost for privacy or garden fencing.",
    descriptionAr:
      "احسب عدد مقاطع السور والأعمدة والعوارض الأفقية وألواح الخشب وأكياس الخرسانة والمسامير والتكلفة الإجمالية لأسوار الحدائق والخصوصية.",
    formula: "Sections = ⌈L ÷ Spacing⌉;  Posts = Sections + 1;  Pickets = ⌈L ÷ (W + Gap)⌉",
    fields: [
      { key: "fnLengthM", label: "Total Fence Length (m)", labelAr: "الطول الكلي للسور (م)", defaultValue: 30, min: 1, max: 2000, step: "0.5" },
      { key: "fnHeightM", label: "Fence Height (m)", labelAr: "ارتفاع السور (م)", defaultValue: 1.8, min: 0.5, max: 4, step: "0.1" },
      { key: "fnPostSpacingM", label: "Post Spacing (m)", labelAr: "المسافة بين الأعمدة (م)", defaultValue: 2.4, min: 1, max: 4, step: "0.1" },
      { key: "fnPicketWidthCm", label: "Picket / Board Width (cm)", labelAr: "عرض اللوح الخشبي (سم)", defaultValue: 14, min: 5, max: 30, step: "0.5" },
      { key: "fnPicketGapCm", label: "Gap Between Pickets (cm)", labelAr: "الفراغ بين الألواح (سم)", defaultValue: 1, min: 0, max: 15, step: "0.5" },
      { key: "fnUnitCostPicket", label: "Cost per Picket / Board", labelAr: "سعر اللوح الواحد", defaultValue: 3.5, min: 0, max: 200, step: "0.1" },
    ],
    examples: [
      {
        slug: "backyard-30m-privacy",
        title: "30 m Backyard Privacy Fence (1.8 m Tall)",
        titleAr: "سور خصوصية 30 متر (ارتفاع 1.8 م)",
        summary: "Requires 14 posts, 39 rails, 200 wood boards, 28 concrete bags, and 1,200 screws.",
        summaryAr: "يحتاج إلى 14 عمودًا و39 عارضة و200 لوح و28 كيس خرسانة و1,200 مسمار.",
        inputs: { fnLengthM: 30, fnHeightM: 1.8, fnPostSpacingM: 2.4, fnPicketWidthCm: 14, fnPicketGapCm: 1, fnUnitCostPicket: 3.5 },
      },
      {
        slug: "garden-12m-low",
        title: "12 m Low Garden Picket Fence (1.0 m Tall)",
        titleAr: "سور حديقة منخفض 12 متر (ارتفاع 1.0 م)",
        summary: "Calculates 7 posts, 12 rails, 80 spaced pickets, and 7 concrete bags.",
        summaryAr: "تحسب 7 أعمدة و12 عارضة و80 لوحًا و7 أكياس خرسانة.",
        inputs: { fnLengthM: 12, fnHeightM: 1.0, fnPostSpacingM: 2.0, fnPicketWidthCm: 10, fnPicketGapCm: 5, fnUnitCostPicket: 2.2 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const lengthM = Math.max(1, num(v.fnLengthM, 30));
      const heightM = Math.min(4, Math.max(0.5, num(v.fnHeightM, 1.8)));
      const spacingM = Math.min(4, Math.max(1, num(v.fnPostSpacingM, 2.4)));
      const picketWcm = Math.min(30, Math.max(5, num(v.fnPicketWidthCm, 14)));
      const gapCm = Math.min(15, Math.max(0, num(v.fnPicketGapCm, 1)));
      const picketCost = Math.max(0, num(v.fnUnitCostPicket, 3.5));

      const sections = Math.max(1, Math.ceil(lengthM / spacingM));
      const posts = sections + 1;
      const railsPerSection = heightM >= 1.5 ? 3 : 2;
      const rails = sections * railsPerSection;
      const pickets = Math.max(1, Math.ceil((lengthM * 100) / (picketWcm + gapCm)));
      const bagsPerPost = heightM >= 1.5 ? 2 : 1;
      const concreteBags = posts * bagsPerPost;
      const screws = pickets * railsPerSection * 2;

      const picketsTotal = pickets * picketCost;
      const postsEstCost = posts * picketCost * 4.2;
      const railsEstCost = rails * picketCost * 2.1;
      const concreteEstCost = concreteBags * picketCost * 1.6;
      const totalEstCost = picketsTotal + postsEstCost + railsEstCost + concreteEstCost;

      const rows = [
        [pick(locale, "الأعمدة الرأسية (Posts)", "Fence Posts"), `${posts}`, `${bagsPerPost} bag/post`, cur(postsEstCost, locale, pref)],
        [pick(locale, "العوارض الأفقية (Rails)", "Horizontal Rails"), `${rails}`, `${railsPerSection} / section`, cur(railsEstCost, locale, pref)],
        [pick(locale, "الألواح العمودية (Pickets)", "Pickets / Boards"), `${pickets}`, `${picketWcm}+${gapCm} cm`, cur(picketsTotal, locale, pref)],
        [pick(locale, "أكياس خرسانة التثبيت", "Concrete Bags (25 kg)"), `${concreteBags}`, `${posts} footings`, cur(concreteEstCost, locale, pref)],
        [pick(locale, "مسامير خارجية", "Exterior Screws"), `${fmt(screws, locale, 0)}`, "2 / picket / rail", pick(locale, "مشمولة بالتجهيز", "Hardware")],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "عدد الألواح المطلوبة (Pickets)", "Total Pickets Needed"),
            value: `${fmt(pickets, locale, 0)}`,
            highlight: true,
          },
          {
            label: pick(locale, "الأعمدة الرأسية (Posts)", "Vertical Posts"),
            value: `${posts} (${sections} ${pick(locale, "مقطع", "sections")})`,
          },
          {
            label: pick(locale, "العوارض الأفقية (Rails)", "Horizontal Rails"),
            value: `${rails} (${railsPerSection}/${pick(locale, "مقطع", "bay")})`,
          },
          {
            label: pick(locale, "أكياس خرسانة التثبيت", "Concrete Bags"),
            value: `${concreteBags} ${pick(locale, "كيس", "bags")}`,
          },
          {
            label: pick(locale, "عدد المسامير التقريبي", "Estimated Fasteners"),
            value: `${fmt(screws, locale, 0)} ${pick(locale, "مسمار", "screws")}`,
          },
          {
            label: pick(locale, "التكلفة التقديرية للمواد", "Est. Material Budget"),
            value: cur(totalEstCost, locale, pref),
          },
        ],
        breakdown: [
          { label: "Pickets & Boards Cost", value: Number(picketsTotal.toFixed(0)), color: "#d97706" },
          { label: "Posts & Rails Timber", value: Number((postsEstCost + railsEstCost).toFixed(0)), color: "#78350f" },
          { label: "Concrete Footings", value: Number(concreteEstCost.toFixed(0)), color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Material", "Quantity", "Spec / Rate", "Est. Cost"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Audio BPM Delay & Reverb Time Calculator (publishing)                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "bpm-delay-reverb",
    category: "publishing",
    name: "Audio BPM Delay & Reverb Time Calculator (ms / Hz)",
    nameAr: "حاسبة توقيت الصدى والريفرْب حسب سرعة الإيقاع BPM",
    description:
      "Convert song tempo (BPM) into exact delay times in milliseconds (ms) and LFO frequencies (Hz) for whole, half, quarter, eighth, dotted, and triplet notes plus reverb pre-delay and decay.",
    descriptionAr:
      "حوّل سرعة الإيقاع الموسيقي (BPM) إلى أزمنة التأخير الصوتي بالملي ثانية (ms) وترددات LFO بالهرتز (Hz) لجميع الإيقاعات مع زمن الريفرْب والـ Pre-delay.",
    formula: "Quarter Note (ms) = 60,000 ÷ BPM;   Freq (Hz) = BPM ÷ 60",
    fields: [
      { key: "bpmTempo", label: "Track Tempo (BPM)", labelAr: "سرعة الإيقاع (BPM)", defaultValue: 120, min: 20, max: 300, step: "1" },
      {
        key: "bpmBarsReverb",
        label: "Reverb Decay Length (Bars)",
        labelAr: "طول تلاشي الريفرْب (مازورات)",
        type: "select",
        defaultValue: "2",
        options: [
          { value: "0.5", label: "½ Bar (Tight Room)", labelAr: "نصف مازورة (غرفة قصيرة)" },
          { value: "1", label: "1 Bar (Vocal Plate)", labelAr: "مازورة واحدة (بليت صوتي)" },
          { value: "2", label: "2 Bars (Hall / Lead)", labelAr: "مازورتان (قاعة / غناء)" },
          { value: "4", label: "4 Bars (Ambient Wash)", labelAr: "4 مازورات (مساحة واسعة)" },
        ],
      },
      { key: "bpmSwingPct", label: "Groove Swing (%)", labelAr: "نسبة التمايل Swing (%)", defaultValue: 50, min: 50, max: 75, step: "1" },
    ],
    examples: [
      {
        slug: "pop-house-120bpm",
        title: "120 BPM Pop / House Track (2-Bar Reverb)",
        titleAr: "إيقاع بوب / هاوس 120 BPM (ريفرْب مازورتين)",
        summary: "Exact 500 ms quarter delay, 375 ms dotted-eighth delay, and 4,000 ms reverb decay.",
        summaryAr: "تأخير ربع نغمة 500 ms، وتأخير ثُمن منقوط 375 ms، وتلاشي ريفرْب 4,000 ms.",
        inputs: { bpmTempo: 120, bpmBarsReverb: "2", bpmSwingPct: 50 },
      },
      {
        slug: "hiphop-92bpm",
        title: "92 BPM Hip-Hop / Podcast Bed (1-Bar Reverb)",
        titleAr: "إيقاع هيب هوب / بودكاست 92 BPM",
        summary: "Yields 652.2 ms quarter note, 489.1 ms dotted eighth, and 2,608.7 ms decay.",
        summaryAr: "يعطي ربع نغمة 652.2 ms وثُمن منقوط 489.1 ms وتلاشي 2,608.7 ms.",
        inputs: { bpmTempo: 92, bpmBarsReverb: "1", bpmSwingPct: 55 },
      },
    ],
    compute: (v, locale) => {
      const bpm = Math.min(300, Math.max(20, num(v.bpmTempo, 120)));
      const bars = Math.max(0.5, num(v.bpmBarsReverb, 2));
      const swingPct = Math.min(75, Math.max(50, num(v.bpmSwingPct, 50)));

      const qMs = 60_000 / bpm;
      const dotted8Ms = qMs * 0.75;
      const preDelayMs = qMs / 16; // 1/64 note pre-delay
      const decayMs = qMs * 4 * bars;
      const hzQuarter = bpm / 60;
      const swingOffsetMs = (qMs / 2) * ((swingPct - 50) / 50);

      const notes: Array<[string, number]> = [
        ["1/1 (Whole)", 4],
        ["1/2 (Half)", 2],
        ["1/4 (Quarter)", 1],
        ["1/8 (Eighth)", 0.5],
        ["1/16 (Sixteenth)", 0.25],
        ["1/32 (Thirty-second)", 0.125],
      ];

      const rows = notes.map(([label, mult]) => {
        const normal = qMs * mult;
        const dotted = normal * 1.5;
        const triplet = (normal * 2) / 3;
        return [
          label,
          `${fmt(normal, locale, 1)} ms`,
          `${fmt(dotted, locale, 1)} ms`,
          `${fmt(triplet, locale, 1)} ms`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "زمن ربع النغمة (1/4 Delay)", "Quarter Note Delay (1/4)"),
            value: `${fmt(qMs, locale, 1)} ms`,
            highlight: true,
          },
          {
            label: pick(locale, "ثُمن منقوط (1/8 Dotted)", "Dotted Eighth (1/8D)"),
            value: `${fmt(dotted8Ms, locale, 1)} ms`,
          },
          {
            label: pick(locale, "زمن تلاشي الريفرْب (Decay)", "Reverb Decay Time"),
            value: `${fmt(decayMs, locale, 1)} ms (${fmt(decayMs / 1000, locale, 2)} s)`,
          },
          {
            label: pick(locale, "زمن التمهيد (Pre-Delay 1/64)", "Suggested Pre-Delay (1/64)"),
            value: `${fmt(preDelayMs, locale, 1)} ms`,
          },
          {
            label: pick(locale, "تردد النبضة (LFO Hz)", "Quarter-Note LFO Rate"),
            value: `${fmt(hzQuarter, locale, 2)} Hz`,
          },
          {
            label: pick(locale, "إزاحة الـ Swing (1/8)", "Swing Offset (ms)"),
            value: `+${fmt(swingOffsetMs, locale, 1)} ms`,
          },
        ],
        breakdown: [
          { label: "Reverb Pre-Delay (ms)", value: Number(preDelayMs.toFixed(1)), color: "#8b5cf6" },
          { label: "Reverb Decay Tail (ms)", value: Number(Math.max(1, decayMs - preDelayMs).toFixed(1)), color: "#0ea5e9" },
        ],
        schedule: {
          headers: ["Note Division", "Straight", "Dotted", "Triplet"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Moon Phase, Illumination & Lunar Age Calculator (datetime)            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "moon-phase-calculator",
    category: "datetime",
    name: "Moon Phase, Illumination & Lunar Age Calculator",
    nameAr: "حاسبة طور القمر ونسبة الإضاءة والعمر القمري",
    description:
      "Calculate the exact Moon phase name, illuminated fraction (%), lunar age in days (out of 29.53), waxing/waning status, and dates of the next New Moon, First Quarter, Full Moon, and Last Quarter.",
    descriptionAr:
      "احسب طور القمر بدقة ونسبة الإضاءة المئوية والعمر القمري بالأيام (من أصل 29.53 يوم) ومواعيد المحاق والتربيع الأول والبدر والتربيع الأخير القادمة.",
    formula: "Illumination = [1 − cos(2π × Age ÷ 29.5306)] ÷ 2",
    fields: [
      { key: "mpYear", label: "Year (1900–2100)", labelAr: "السنة (1900–2100)", defaultValue: 2026, min: 1900, max: 2100, step: "1" },
      { key: "mpMonth", label: "Month (1–12)", labelAr: "الشهر (1–12)", defaultValue: 12, min: 1, max: 12, step: "1" },
      { key: "mpDay", label: "Day (1–31)", labelAr: "اليوم (1–31)", defaultValue: 22, min: 1, max: 31, step: "1" },
    ],
    examples: [
      {
        slug: "solstice-2026-12-22",
        title: "December 22, 2026 — Winter Solstice Period",
        titleAr: "22 ديسمبر 2026 — فترة الانقلاب الشتوي",
        summary: "Shows exact lunar age, illumination percentage, and upcoming Full Moon date.",
        summaryAr: "تعرض العمر القمري الدقيق ونسبة الإضاءة وموعد البدر القادم.",
        inputs: { mpYear: 2026, mpMonth: 12, mpDay: 22 },
      },
      {
        slug: "apollo11-1969-07-20",
        title: "July 20, 1969 — Apollo 11 Moon Landing",
        titleAr: "20 يوليو 1969 — هبوط أبولو 11 على القمر",
        summary: "Historical check revealing a Waxing Crescent Moon (~30% lit, ~6.4 days old).",
        summaryAr: "مراجعة تاريخية تُظهر طور الهلال المتزايد بنسبة إضاءة تقارب 30% وعمر نحو 6.4 أيام.",
        inputs: { mpYear: 1969, mpMonth: 7, mpDay: 20 },
      },
    ],
    compute: (v, locale) => {
      const y = Math.min(2100, Math.max(1900, Math.round(num(v.mpYear, 2026))));
      const m = Math.min(12, Math.max(1, Math.round(num(v.mpMonth, 12))));
      const d = Math.min(31, Math.max(1, Math.round(num(v.mpDay, 22))));

      const targetMs = Date.UTC(y, m - 1, d, 12, 0, 0);
      const diffDays = (targetMs - REF_NEW_MOON_MS) / MS_PER_DAY;
      const cyclePos = ((diffDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
      const frac = cyclePos / SYNODIC_MONTH; // 0..1
      const illuminationPct = ((1 - Math.cos(2 * Math.PI * frac)) / 2) * 100;
      const darkPct = 100 - illuminationPct;
      const isWaxing = frac < 0.5;

      const phaseName = () => {
        if (cyclePos < 1.0 || cyclePos > SYNODIC_MONTH - 1.0) return pick(locale, "محاق (New Moon)", "New Moon");
        if (cyclePos < 6.38) return pick(locale, "هلال متزايد", "Waxing Crescent");
        if (cyclePos < 8.38) return pick(locale, "تربيع أول", "First Quarter");
        if (cyclePos < 13.76) return pick(locale, "أحدب متزايد", "Waxing Gibbous");
        if (cyclePos < 15.76) return pick(locale, "بدر مكتمل (Full Moon)", "Full Moon");
        if (cyclePos < 21.14) return pick(locale, "أحدب متناقص", "Waning Gibbous");
        if (cyclePos < 23.14) return pick(locale, "تربيع أخير", "Last Quarter");
        return pick(locale, "هلال متناقص", "Waning Crescent");
      };

      const daysUntilTarget = (targetFrac: number) => {
        let delta = targetFrac - frac;
        if (delta <= 0) delta += 1;
        return delta * SYNODIC_MONTH;
      };

      const dNew = daysUntilTarget(0);
      const dQ1 = daysUntilTarget(0.25);
      const dFull = daysUntilTarget(0.5);
      const dQ3 = daysUntilTarget(0.75);

      const rows = [
        [pick(locale, "المحاق القادم (0%)", "Next New Moon"), formatIsoDateUtc(targetMs + dNew * MS_PER_DAY), `${fmt(dNew, locale, 1)} d`, "0%"],
        [pick(locale, "التربيع الأول (50%)", "First Quarter"), formatIsoDateUtc(targetMs + dQ1 * MS_PER_DAY), `${fmt(dQ1, locale, 1)} d`, "50%"],
        [pick(locale, "البدر المكتمل (100%)", "Next Full Moon"), formatIsoDateUtc(targetMs + dFull * MS_PER_DAY), `${fmt(dFull, locale, 1)} d`, "100%"],
        [pick(locale, "التربيع الأخير (50%)", "Last Quarter"), formatIsoDateUtc(targetMs + dQ3 * MS_PER_DAY), `${fmt(dQ3, locale, 1)} d`, "50%"],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "طور القمر الحالي", "Current Moon Phase"),
            value: phaseName(),
            highlight: true,
          },
          {
            label: pick(locale, "نسبة إضاءة القمر", "Illuminated Surface"),
            value: `${fmt(illuminationPct, locale, 1)}%`,
          },
          {
            label: pick(locale, "العمر القمري (من 29.53 يوم)", "Lunar Age"),
            value: `${fmt(cyclePos, locale, 1)} ${pick(locale, "يوم", "days")}`,
          },
          {
            label: pick(locale, "اتجاه الدورة", "Cycle Direction"),
            value: isWaxing ? pick(locale, "متزايد (Waxing)", "Waxing") : pick(locale, "متناقص (Waning)", "Waning"),
          },
          {
            label: pick(locale, "الأيام حتى البدر القادم", "Days to Full Moon"),
            value: `${fmt(dFull, locale, 1)} ${pick(locale, "يوم", "days")}`,
          },
          {
            label: pick(locale, "الأيام حتى المحاق القادم", "Days to New Moon"),
            value: `${fmt(dNew, locale, 1)} ${pick(locale, "يوم", "days")}`,
          },
        ],
        breakdown: [
          { label: "Illuminated Face (%)", value: Number(illuminationPct.toFixed(1)), color: "#eab308" },
          { label: "Shadowed Face (%)", value: Number(darkPct.toFixed(1)), color: "#334155" },
        ],
        schedule: {
          headers: ["Lunar Milestone", "Approx. Date (UTC)", "Days Away", "Lit %"],
          rows,
        },
      };
    },
  },
];
