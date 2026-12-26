import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

const ABO_GENOTYPES: Record<string, Array<[string, number]>> = {
  O: [["OO", 1]],
  A: [["AA", 0.5], ["AO", 0.5]],
  B: [["BB", 0.5], ["BO", 0.5]],
  AB: [["AB", 1]],
};

const RH_GENOTYPES: Record<string, Array<[string, number]>> = {
  "+": [["++", 0.5], ["+-", 0.5]],
  "-": [["--", 1]],
};

function aboPhenotype(a1: string, a2: string): string {
  const s = [a1, a2].sort().join("");
  if (s === "OO") return "O";
  if (s === "AB") return "AB";
  if (s.includes("A")) return "A";
  return "B";
}

function calcAboProbs(p1: string, p2: string): Record<string, number> {
  const out: Record<string, number> = { O: 0, A: 0, B: 0, AB: 0 };
  const g1 = ABO_GENOTYPES[p1] || ABO_GENOTYPES.A;
  const g2 = ABO_GENOTYPES[p2] || ABO_GENOTYPES.B;
  for (const [gen1, w1] of g1) {
    for (const [gen2, w2] of g2) {
      const pairWeight = w1 * w2 * 0.25;
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const ph = aboPhenotype(gen1[i], gen2[j]);
          out[ph] += pairWeight;
        }
      }
    }
  }
  return out;
}

function calcRhProbs(r1: string, r2: string): { pos: number; neg: number } {
  let pos = 0;
  let neg = 0;
  const g1 = RH_GENOTYPES[r1] || RH_GENOTYPES["+"];
  const g2 = RH_GENOTYPES[r2] || RH_GENOTYPES["+"];
  for (const [gen1, w1] of g1) {
    for (const [gen2, w2] of g2) {
      const pairWeight = w1 * w2 * 0.25;
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          if (gen1[i] === "+" || gen2[j] === "+") pos += pairWeight;
          else neg += pairWeight;
        }
      }
    }
  }
  return { pos, neg };
}

export const TOP_DEMAND_BATCH13_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Crypto Mining Profitability & Break-Even Calculator (currency)        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "crypto-mining-profitability",
    category: "currency",
    name: "Crypto Mining Profitability Calculator",
    nameAr: "حاسبة ربحية تعدين العملات الرقمية",
    description:
      "Calculate daily, monthly, and annual net mining profit after power costs and pool fees, plus break-even electricity rate ($/kWh) and hardware ROI payback period.",
    descriptionAr:
      "احسب صافي ربح تعدين العملات الرقمية يوميًا وشهريًا وسنويًا بعد خصم الكهرباء ورسوم المجمع، مع سعر الكهرباء للتعادل وفترة استرداد تكلفة الجهاز.",
    formula: "Net/Day = Rev·(1 − Pool%) − (Watts × 24 ÷ 1000) × $/kWh",
    fields: [
      { key: "cmDailyRev", label: "Gross Daily Revenue", labelAr: "الإيراد اليومي الإجمالي", defaultValue: 14.5, min: 0.1, max: 100000, step: "0.1" },
      { key: "cmWatts", label: "Power Consumption (W)", labelAr: "استهلاك الطاقة (واط)", defaultValue: 3250, min: 10, max: 50000, step: "50" },
      { key: "cmElecRate", label: "Electricity Rate (per kWh)", labelAr: "سعر الكهرباء (لكل kWh)", defaultValue: 0.1, min: 0.01, max: 2, step: "0.01" },
      { key: "cmPoolFeePct", label: "Mining Pool Fee (%)", labelAr: "رسوم المجمع (%)", defaultValue: 1, min: 0, max: 15, step: "0.25" },
      { key: "cmHardwareCost", label: "Hardware Cost", labelAr: "تكلفة جهاز التعدين", defaultValue: 1800, min: 0, max: 1000000, step: "50" },
    ],
    examples: [
      {
        slug: "asic-miner-110th-3250w",
        title: "ASIC Miner (3,250 W at $0.10/kWh)",
        titleAr: "جهاز ASIC (3,250 واط بسعر $0.10/kWh)",
        summary: "Uses 78 kWh/day ($7.80 power), generating $6.56/day net profit and ~275-day hardware payback.",
        summaryAr: "يستهلك 78 ك.و.س يوميًا ويحقق صافي ربح يقارب 6.56$ يوميًا باسترداد ~275 يومًا.",
        inputs: { cmDailyRev: 14.5, cmWatts: 3250, cmElecRate: 0.1, cmPoolFeePct: 1, cmHardwareCost: 1800 },
      },
      {
        slug: "home-gpu-rig-450w",
        title: "Home GPU Rig (450 W at $0.18/kWh)",
        titleAr: "منصة تعدين GPU منزلية (450 واط)",
        summary: "Illustrates tight home-rate margins: $1.94 daily power cost leaves $0.41/day net profit.",
        summaryAr: "يوضح أثر تسعيرة الكهرباء المنزلية المرتفعة حيث يتبقى 0.41$ ربح يومي صافي.",
        inputs: { cmDailyRev: 2.4, cmWatts: 450, cmElecRate: 0.18, cmPoolFeePct: 2, cmHardwareCost: 900 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const rev = Math.max(0.1, num(v.cmDailyRev, 14.5));
      const watts = Math.max(10, num(v.cmWatts, 3250));
      const elecRate = Math.max(0.01, num(v.cmElecRate, 0.1));
      const poolPct = Math.max(0, Math.min(15, num(v.cmPoolFeePct, 1))) / 100;
      const hwCost = Math.max(0, num(v.cmHardwareCost, 1800));

      const kwhDay = (watts * 24) / 1000;
      const elecDay = kwhDay * elecRate;
      const poolDay = rev * poolPct;
      const netDay = rev - poolDay - elecDay;
      const netMonth = netDay * 30;
      const netYear = netDay * 365;
      const breakEvenRate = (rev * (1 - poolPct)) / kwhDay;
      const paybackDays = netDay > 0 && hwCost > 0 ? hwCost / netDay : 0;

      const rows = [
        [pick(locale, "يومي (24 ساعة)", "Daily"), cur(rev, locale, pref), cur(elecDay, locale, pref), cur(netDay, locale, pref)],
        [pick(locale, "أسبوعي (7 أيام)", "Weekly"), cur(rev * 7, locale, pref), cur(elecDay * 7, locale, pref), cur(netDay * 7, locale, pref)],
        [pick(locale, "شهري (30 يومًا)", "Monthly"), cur(rev * 30, locale, pref), cur(elecDay * 30, locale, pref), cur(netMonth, locale, pref)],
        [pick(locale, "سنوي (365 يومًا)", "Yearly"), cur(rev * 365, locale, pref), cur(elecDay * 365, locale, pref), cur(netYear, locale, pref)],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "صافي الربح اليومي", "Net Daily Profit"),
            value: cur(netDay, locale, pref),
            highlight: true,
          },
          {
            label: pick(locale, "صافي الربح الشهري", "Net Monthly Profit"),
            value: cur(netMonth, locale, pref),
          },
          {
            label: pick(locale, "صافي الربح السنوي", "Net Annual Profit"),
            value: cur(netYear, locale, pref),
          },
          {
            label: pick(locale, "سعر الكهرباء للتعادل", "Break-Even Electricity"),
            value: `${cur(breakEvenRate, locale, pref)}/kWh`,
          },
          {
            label: pick(locale, "استرداد تكلفة الجهاز", "Hardware Payback"),
            value: paybackDays > 0 ? `${fmt(paybackDays, locale, 0)} d` : pick(locale, "غير مجدٍ", "Unprofitable"),
          },
          {
            label: pick(locale, "الاستهلاك اليومي للطاقة", "Daily Energy Use"),
            value: `${fmt(kwhDay, locale, 1)} kWh`,
          },
        ],
        breakdown: [
          { label: "Net Profit / Day", value: Number(Math.max(0, netDay).toFixed(2)), color: "#10b981" },
          { label: "Electricity Cost / Day", value: Number(elecDay.toFixed(2)), color: "#f97316" },
          { label: "Pool Fee / Day", value: Number(poolDay.toFixed(2)), color: "#64748b" },
        ],
        schedule: {
          title: pick(locale, "توقعات أرباح وتكاليف التعدين", "Mining Profit & Power Projection"),
          headers: ["Period", "Gross Rev", "Power Cost", "Net Profit"],
          rows,
        },
        note: pick(
          locale,
          "تفترض التوقعات ثبات صعوبة الشبكة وسعر العملة؛ ترتفع أو تنخفض العوائد الفعلية مع تغيرات السوق.",
          "Assumes constant network difficulty and coin price; real returns shift with halving events, difficulty spikes, and market volatility."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. EV Charging Cost & Time Calculator (energy)                           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "ev-charging-cost-time",
    category: "energy",
    name: "EV Charging Cost & Time Calculator",
    nameAr: "حاسبة تكلفة ووقت شحن السيارة الكهربائية (EV)",
    description:
      "Calculate exact electric vehicle charging duration, kWh drawn including efficiency losses, total session cost, range added, and cost per 100 km.",
    descriptionAr:
      "احسب مدة شحن السيارة الكهربائية وكمية الكهرباء المسحوبة شاملة الفقد الحراري وتكلفة الجلسة والمدى المضاف وتكلفة كل 100 كم.",
    formula: "Wall kWh = Battery × (ΔSOC%) ÷ Efficiency%;   Time = Wall kWh ÷ kW",
    fields: [
      { key: "evBattKwh", label: "Battery Capacity (kWh)", labelAr: "سعة البطارية (kWh)", defaultValue: 75, min: 10, max: 250, step: "1" },
      { key: "evStartSoc", label: "Start Charge (%)", labelAr: "الشحن الحالي (%)", defaultValue: 20, min: 0, max: 99, step: "5" },
      { key: "evTargetSoc", label: "Target Charge (%)", labelAr: "الشحن المستهدف (%)", defaultValue: 80, min: 1, max: 100, step: "5" },
      { key: "evChargerKw", label: "Charger Power (kW)", labelAr: "قدرة الشاحن (kW)", defaultValue: 7.4, min: 1.4, max: 350, step: "0.2" },
      { key: "evEffPct", label: "Charging Efficiency (%)", labelAr: "كفاءة الشحن (%)", defaultValue: 90, min: 70, max: 98, step: "1" },
      { key: "evRateKwh", label: "Electricity Rate (per kWh)", labelAr: "سعر الكهرباء (لكل kWh)", defaultValue: 0.14, min: 0.01, max: 2, step: "0.01" },
      { key: "evRangeKm", label: "Full-Charge Range (km)", labelAr: "المدى الكامل (كم)", defaultValue: 500, min: 80, max: 1200, step: "10" },
    ],
    examples: [
      {
        slug: "home-level2-7kw-20-to-80",
        title: "Home 7.4 kW Wallbox (20% → 80%)",
        titleAr: "شاحن منزلي 7.4 kW (من 20% إلى 80%)",
        summary: "Adds 45 kWh (300 km range) in 6h 45m, drawing 50 kWh from the wall for just $7.00 ($2.33 / 100 km).",
        summaryAr: "يضيف 300 كم مدى خلال 6 ساعات و45 دقيقة بتكلفة 7.00$ فقط (2.33$ لكل 100 كم).",
        inputs: { evBattKwh: 75, evStartSoc: 20, evTargetSoc: 80, evChargerKw: 7.4, evEffPct: 90, evRateKwh: 0.14, evRangeKm: 500 },
      },
      {
        slug: "dc-fast-150kw-10-to-80",
        title: "DC Fast Charger 150 kW (10% → 80%)",
        titleAr: "شاحن سريع DC بقوة 150 kW (10% → 80%)",
        summary: "Replenishes 350 km range in ~23 minutes for $23.71 at $0.42/kWh public fast-charging rates.",
        summaryAr: "يعيد 350 كم مدى خلال ~23 دقيقة بتكلفة 23.71$ بسعر المحطة السريعة.",
        inputs: { evBattKwh: 75, evStartSoc: 10, evTargetSoc: 80, evChargerKw: 150, evEffPct: 93, evRateKwh: 0.42, evRangeKm: 500 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const batt = Math.max(10, num(v.evBattKwh, 75));
      const start = Math.max(0, Math.min(99, num(v.evStartSoc, 20)));
      const target = Math.max(start + 1, Math.min(100, num(v.evTargetSoc, 80)));
      const kw = Math.max(1.4, num(v.evChargerKw, 7.4));
      const eff = Math.max(0.7, Math.min(0.98, num(v.evEffPct, 90) / 100));
      const rate = Math.max(0.01, num(v.evRateKwh, 0.14));
      const rangeKm = Math.max(80, num(v.evRangeKm, 500));

      const deltaPct = (target - start) / 100;
      const storedKwh = batt * deltaPct;
      const wallKwh = storedKwh / eff;
      const lossKwh = wallKwh - storedKwh;
      const cost = wallKwh * rate;
      const hours = wallKwh / kw;
      const hh = Math.floor(hours);
      const mm = Math.round((hours - hh) * 60);
      const rangeAdded = rangeKm * deltaPct;
      const costPer100 = (cost / rangeAdded) * 100;

      const presets = [
        { name: "Standard Socket (2.3 kW)", kw: 2.3 },
        { name: "Home Wallbox (7.4 kW)", kw: 7.4 },
        { name: "3-Phase AC (11 kW)", kw: 11 },
        { name: "AC Fast (22 kW)", kw: 22 },
        { name: "DC Fast (50 kW)", kw: 50 },
        { name: "Ultra Fast (150 kW)", kw: 150 },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "مدة الشحن التقديرية", "Estimated Charge Time"),
            value: `${hh}h ${String(mm).padStart(2, "0")}m`,
            highlight: true,
          },
          {
            label: pick(locale, "تكلفة جلسة الشحن", "Total Charging Cost"),
            value: cur(cost, locale, pref),
          },
          {
            label: pick(locale, "المدى المضاف (كم)", "Range Added"),
            value: `${fmt(rangeAdded, locale, 0)} km`,
          },
          {
            label: pick(locale, "التكلفة لكل 100 كم", "Cost per 100 km"),
            value: cur(costPer100, locale, pref),
          },
          {
            label: pick(locale, "الطاقة المسحوبة من المصدر", "Energy Drawn (Wall)"),
            value: `${fmt(wallKwh, locale, 1)} kWh`,
          },
          {
            label: pick(locale, "الطاقة المخزنة فعليًا", "Energy Stored"),
            value: `${fmt(storedKwh, locale, 1)} kWh`,
          },
        ],
        breakdown: [
          { label: "Stored Battery Energy (kWh)", value: Number(storedKwh.toFixed(1)), color: "#10b981" },
          { label: "Conversion Heat Loss (kWh)", value: Number(lossKwh.toFixed(1)), color: "#f97316" },
        ],
        schedule: {
          title: pick(locale, "مقارنة أوقات الشحن حسب قدرة الشاحن", "Charge Time by Charger Power"),
          headers: ["Charger Type", "Power", "Est. Time", "Cost"],
          rows: presets.map((p) => {
            const h = wallKwh / p.kw;
            const ph = Math.floor(h);
            const pm = Math.round((h - ph) * 60);
            return [p.name, `${p.kw} kW`, `${ph}h ${String(pm).padStart(2, "0")}m`, cur(cost, locale, pref)];
          }),
        },
        note: pick(
          locale,
          "الشحن فوق 80% يتباطأ تلقائيًا لحماية البطارية، خاصة في الشواحن السريعة (DC).",
          "DC fast-charging curves taper sharply above 80% SOC to protect lithium battery health."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Blood Type Inheritance Calculator (ABO + Rh) (health)                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "blood-type-inheritance",
    category: "health",
    name: "Blood Type Inheritance Calculator (ABO + Rh)",
    nameAr: "حاسبة وراثة فصيلة الدم (ABO + Rh)",
    description:
      "Compute Mendelian Punnett-square probabilities for all 8 possible child blood types (A+, A−, B+, B−, AB+, AB−, O+, O−) from mother and father blood types.",
    descriptionAr:
      "احسب احتمالات وراثة فصيلة الدم للطفل عبر جميع الفصائل الثمانية (ABO وعامل ريسوس Rh) انطلاقًا من فصيلة الأب والأم باستخدام مربع بانيت الوراثي.",
    formula: "P(Child) = P(ABO Alleles) × P(Rh Factor)",
    fields: [
      {
        key: "btMotherAbo",
        label: "Mother ABO Type",
        labelAr: "فصيلة الأم (ABO)",
        type: "select",
        defaultValue: "A",
        options: [
          { value: "O", label: "O", labelAr: "O" },
          { value: "A", label: "A", labelAr: "A" },
          { value: "B", label: "B", labelAr: "B" },
          { value: "AB", label: "AB", labelAr: "AB" },
        ],
      },
      {
        key: "btMotherRh",
        label: "Mother Rh Factor",
        labelAr: "عامل Rh للأم",
        type: "select",
        defaultValue: "+",
        options: [
          { value: "+", label: "Rh Positive (+)", labelAr: "موجب (+)" },
          { value: "-", label: "Rh Negative (−)", labelAr: "سالب (−)" },
        ],
      },
      {
        key: "btFatherAbo",
        label: "Father ABO Type",
        labelAr: "فصيلة الأب (ABO)",
        type: "select",
        defaultValue: "B",
        options: [
          { value: "O", label: "O", labelAr: "O" },
          { value: "A", label: "A", labelAr: "A" },
          { value: "B", label: "B", labelAr: "B" },
          { value: "AB", label: "AB", labelAr: "AB" },
        ],
      },
      {
        key: "btFatherRh",
        label: "Father Rh Factor",
        labelAr: "عامل Rh للأب",
        type: "select",
        defaultValue: "+",
        options: [
          { value: "+", label: "Rh Positive (+)", labelAr: "موجب (+)" },
          { value: "-", label: "Rh Negative (−)", labelAr: "سالب (−)" },
        ],
      },
    ],
    examples: [
      {
        slug: "a-pos-and-b-pos",
        title: "Mother A+ × Father B+",
        titleAr: "الأم A+ × الأب B+",
        summary: "All 4 ABO blood types are possible (AB 56.3%, A 18.8%, B 18.8%, O 6.3%), with 93.8% Rh+ probability.",
        summaryAr: "تُعد جميع الفصائل الأربعة ممكنة للطفل (AB بنسبة 56.3% وA/B بنسبة 18.8% وO بنسبة 6.3%).",
        inputs: { btMotherAbo: "A", btMotherRh: "+", btFatherAbo: "B", btFatherRh: "+" },
      },
      {
        slug: "o-neg-and-ab-pos",
        title: "Mother O− × Father AB+",
        titleAr: "الأم O− × الأب AB+",
        summary: "Strictly 50% Type A and 50% Type B (0% O or AB), with 75% Rh+ and 25% Rh− chance.",
        summaryAr: "الفصيلة A بنسبة 50% والفصيلة B بنسبة 50% فقط (0% للفصيلة O أو AB).",
        inputs: { btMotherAbo: "O", btMotherRh: "-", btFatherAbo: "AB", btFatherRh: "+" },
      },
    ],
    compute: (v, locale) => {
      const mAbo = String(v.btMotherAbo || "A");
      const mRh = String(v.btMotherRh || "+");
      const fAbo = String(v.btFatherAbo || "B");
      const fRh = String(v.btFatherRh || "+");

      const abo = calcAboProbs(mAbo, fAbo);
      const rh = calcRhProbs(mRh, fRh);

      const combos = ["O", "A", "B", "AB"].flatMap((t) => [
        { type: `${t}+`, pct: abo[t] * rh.pos * 100 },
        { type: `${t}−`, pct: abo[t] * rh.neg * 100 },
      ]).sort((a, b) => b.pct - a.pct);

      const top = combos[0];

      return {
        metrics: [
          {
            label: pick(locale, "أعلى فصيلة احتمالًا", "Most Likely Blood Type"),
            value: `${top.type} (${fmt(top.pct, locale, 1)}%)`,
            highlight: true,
          },
          {
            label: pick(locale, "احتمال Rh موجب / سالب", "Rh+ / Rh− Chance"),
            value: `${fmt(rh.pos * 100, locale, 1)}% / ${fmt(rh.neg * 100, locale, 1)}%`,
          },
          { label: "ABO — O", value: `${fmt(abo.O * 100, locale, 1)}%` },
          { label: "ABO — A", value: `${fmt(abo.A * 100, locale, 1)}%` },
          { label: "ABO — B", value: `${fmt(abo.B * 100, locale, 1)}%` },
          { label: "ABO — AB", value: `${fmt(abo.AB * 100, locale, 1)}%` },
        ],
        breakdown: [
          { label: "Type AB (%)", value: Number((abo.AB * 100).toFixed(1)), color: "#8b5cf6" },
          { label: "Type A (%)", value: Number((abo.A * 100).toFixed(1)), color: "#0ea5e9" },
          { label: "Type B (%)", value: Number((abo.B * 100).toFixed(1)), color: "#10b981" },
          { label: "Type O (%)", value: Number((abo.O * 100).toFixed(1)), color: "#f59e0b" },
        ],
        schedule: {
          title: pick(locale, "احتمالات جميع الفصائل الثمانية للطفل", "All 8 Possible Child Blood Types"),
          headers: ["Blood Type", "Probability", "Outcome"],
          rows: combos.map((c) => [
            c.type,
            `${fmt(c.pct, locale, 2)}%`,
            c.pct > 0 ? pick(locale, "ممكنة", "Possible") : pick(locale, "غير ممكنة", "Impossible"),
          ]),
        },
        note: pick(
          locale,
          "تُحسب الاحتمالات بوزن متساوٍ بين الأليل النقي والهجين عند عدم معرفة الجينوتيب الدقيق للأبوين؛ ولا يغني هذا عن الفحص المخبري.",
          "When exact parental zygosity (e.g., AA vs AO) is unknown, equal 50/50 weighting is applied. Always confirm via laboratory blood typing."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Depth of Field & Hyperfocal Distance Calculator (tech)                */
  /* ------------------------------------------------------------------------ */
  {
    slug: "depth-of-field-hyperfocal",
    category: "tech",
    name: "Depth of Field & Hyperfocal Distance Calculator",
    nameAr: "حاسبة عمق الميدان والمسافة فوق البؤرية (DoF)",
    description:
      "Calculate exact hyperfocal distance, near and far sharp focus limits, and total depth of field for Full Frame, APS-C, and Micro Four Thirds cameras.",
    descriptionAr:
      "احسب المسافة فوق البؤرية (Hyperfocal) وحدود التركيز الحاد القريب والبعيد وإجمالي عمق الميدان (DoF) لمختلف أحجام مستشعرات الكاميرا.",
    formula: "H = (f² ÷ N·c) + f;   DoF = D_far − D_near",
    fields: [
      {
        key: "dfSensor",
        label: "Camera Sensor Format",
        labelAr: "حجم مستشعر الكاميرا",
        type: "select",
        defaultValue: "ff",
        options: [
          { value: "ff", label: "Full Frame (35mm, c=0.030)", labelAr: "إطار كامل Full Frame" },
          { value: "apsc", label: "APS-C (1.5×, c=0.020)", labelAr: "مقتطع APS-C (1.5×)" },
          { value: "mft", label: "Micro 4/3 (2×, c=0.015)", labelAr: "مايكرو 4/3 (2×)" },
        ],
      },
      { key: "dfFocalMm", label: "Focal Length (mm)", labelAr: "البعد البؤري (مم)", defaultValue: 85, min: 8, max: 600, step: "1" },
      { key: "dfAperture", label: "Aperture (f-stop)", labelAr: "فتحة العدسة (f-number)", defaultValue: 1.8, min: 0.95, max: 32, step: "0.1" },
      { key: "dfDistM", label: "Subject Distance (m)", labelAr: "مسافة الهدف (م)", defaultValue: 3, min: 0.3, max: 500, step: "0.1" },
    ],
    examples: [
      {
        slug: "portrait-85mm-f1-8-ff",
        title: "Portrait — 85 mm f/1.8 on Full Frame (3 m)",
        titleAr: "بورتريه — عدسة 85 مم f/1.8 (إطار كامل)",
        summary: "Shallow razor-thin DoF of just ~0.13 m (13 cm) around the subject with hyperfocal at 133.9 m.",
        summaryAr: "عمق ميدان ضحل للغاية يبلغ ~13 سم فقط لعزل الخلفية باحترافية.",
        inputs: { dfSensor: "ff", dfFocalMm: 85, dfAperture: 1.8, dfDistM: 3 },
      },
      {
        slug: "landscape-24mm-f8-ff",
        title: "Landscape — 24 mm f/8 Hyperfocal Setup",
        titleAr: "لاندسكيب — عدسة 24 مم f/8 (حدة حتى اللانهاية)",
        summary: "Hyperfocal distance is 2.42 m — focusing at 2.4 m keeps everything sharp from 1.2 m to Infinity.",
        summaryAr: "المسافة فوق البؤرية 2.42 م — يظل المشهد حادًا من 1.2 م حتى ما لا نهاية.",
        inputs: { dfSensor: "ff", dfFocalMm: 24, dfAperture: 8, dfDistM: 2.4 },
      },
    ],
    compute: (v, locale) => {
      const sensor = String(v.dfSensor || "ff");
      const coc = sensor === "mft" ? 0.015 : sensor === "apsc" ? 0.02 : 0.03;
      const f = Math.max(8, num(v.dfFocalMm, 85));
      const N = Math.max(0.95, num(v.dfAperture, 1.8));
      const sM = Math.max(0.3, num(v.dfDistM, 3));
      const s = sM * 1000;

      const H = (f * f) / (N * coc) + f;
      const nearMm = (H * s) / (H + (s - f));
      const isInf = s >= H - 1;
      const farMm = isInf ? Infinity : (H * s) / (H - (s - f));
      const dofMm = isInf ? Infinity : Math.max(0, farMm - nearMm);
      const frontMm = Math.max(0, s - nearMm);
      const backMm = isInf ? Infinity : Math.max(0, farMm - s);

      const fStops = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
      const rows = fStops.map((ap) => {
        const hAp = (f * f) / (ap * coc) + f;
        const nAp = (hAp * s) / (hAp + (s - f));
        const infAp = s >= hAp - 1;
        const farAp = infAp ? Infinity : (hAp * s) / (hAp - (s - f));
        return [
          `f/${ap}`,
          `${fmt(hAp / 1000, locale, 1)} m`,
          `${fmt(nAp / 1000, locale, 2)} m`,
          infAp ? "∞" : `${fmt(farAp / 1000, locale, 2)} m`,
          infAp ? "∞" : `${fmt((farAp - nAp) / 1000, locale, 2)} m`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي عمق الميدان (DoF)", "Total Depth of Field"),
            value: isInf ? "∞ (Infinite)" : `${fmt(dofMm / 1000, locale, dofMm < 1000 ? 2 : 2)} m`,
            highlight: true,
          },
          {
            label: pick(locale, "المسافة فوق البؤرية (H)", "Hyperfocal Distance"),
            value: `${fmt(H / 1000, locale, 1)} m`,
          },
          {
            label: pick(locale, "أقرب حد حاد", "Near Focus Limit"),
            value: `${fmt(nearMm / 1000, locale, 2)} m`,
          },
          {
            label: pick(locale, "أبعد حد حاد", "Far Focus Limit"),
            value: isInf ? "∞" : `${fmt(farMm / 1000, locale, 2)} m`,
          },
          {
            label: pick(locale, "العمق أمام الهدف", "In Front of Subject"),
            value: `${fmt(frontMm / 1000, locale, 2)} m`,
          },
          {
            label: pick(locale, "العمق خلف الهدف", "Behind Subject"),
            value: isInf ? "∞" : `${fmt(backMm / 1000, locale, 2)} m`,
          },
        ],
        breakdown: [
          { label: "In-Front Sharp Zone (cm)", value: Number((frontMm / 10).toFixed(1)), color: "#0ea5e9" },
          { label: "Behind Sharp Zone (cm)", value: isInf ? 100 : Number((backMm / 10).toFixed(1)), color: "#10b981" },
        ],
        schedule: {
          title: pick(locale, "مقارنة عمق الميدان حسب فتحة العدسة", "Aperture Depth-of-Field Table"),
          headers: ["Aperture", "Hyperfocal", "Near Limit", "Far Limit", "Total DoF"],
          rows,
        },
        note: pick(
          locale,
          `دائرة التشويش المعتمدة (CoC) لهذا المستشعر هي ${coc.toFixed(3)} مم. كلما اقتربت من الهدف أو فتحت العدسة أصبح العزل أقوى.`,
          `Calculated with Circle of Confusion (CoC) = ${coc.toFixed(3)} mm. Closer subjects and wider apertures compress sharp focus dramatically.`
        ),
      };
    },
  },
];
