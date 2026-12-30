import { type CalculatorDefinition, cur, fmt, num, pct, safeDiv } from "@/lib/calc-suites/types";

function parseIpv4(raw: string): number | null {
  const parts = raw.trim().split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    value = ((value << 8) | octet) >>> 0;
  }
  return value;
}

function intToIpv4(value: number): string {
  const v = value >>> 0;
  return `${(v >>> 24) & 255}.${(v >>> 16) & 255}.${(v >>> 8) & 255}.${v & 255}`;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  if (seconds < 1) return "< 1 s";
  if (seconds < 60) return `${Math.round(seconds)} s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} min`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hr`;
  if (seconds < 31557600) return `${(seconds / 86400).toFixed(1)} d`;
  const years = seconds / 31557600;
  if (years < 1e3) return `${years.toFixed(1)} yr`;
  if (years < 1e6) return `${(years / 1e3).toFixed(1)}K yr`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)}M yr`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)}B yr`;
  return `${years.toExponential(1)} yr`;
}

function formatMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 0) return "—";
  if (minutes < 1) return `${(minutes * 60).toFixed(1)} s`;
  if (minutes < 60) return `${minutes.toFixed(2)} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes - hrs * 60;
  return `${hrs}h ${rem.toFixed(0)}m`;
}

function groupBinary(bin: string): string {
  const padLen = Math.ceil(bin.length / 4) * 4;
  return bin.padStart(padLen, "0").replace(/(.{4})(?=.)/g, "$1 ");
}

function formatCompactCount(val: number): string {
  if (!Number.isFinite(val)) return "—";
  if (val < 1e6) return Math.round(val).toLocaleString("en-US");
  return val.toExponential(2);
}

export const TECH_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "ai-token-cost",
    category: "tech",
    tags: ["trending"],
    featured: true,
    name: "AI Token & LLM API Cost Calculator",
    nameAr: "حاسبة تكلفة التوكنات وواجهات الذكاء الاصطناعي (LLM)",
    description:
      "Estimate daily, monthly, and annual LLM API spend from input/output tokens, request volume, pricing rates, and prompt caching.",
    descriptionAr:
      "احسب التكلفة اليومية والشهرية والسنوية لاستخدام واجهات الذكاء الاصطناعي حسب التوكنات والطلبات والأسعار ونسبة التخزين المؤقت.",
    formula: "Cost = Req × [(Tin × (1 − c × 0.9) × Pin) + (Tout × Pout)] / 1,000,000",
    fields: [
      { key: "inputTokens", label: "Input Tokens / Request", labelAr: "توكنات الإدخال لكل طلب", defaultValue: 1800, min: 1 },
      { key: "outputTokens", label: "Output Tokens / Request", labelAr: "توكنات الإخراج لكل طلب", defaultValue: 650, min: 1 },
      { key: "dailyRequests", label: "Requests / Day", labelAr: "عدد الطلبات يومياً", defaultValue: 2500, min: 1 },
      { key: "inputPrice", label: "Input Price ($ / 1M Tokens)", labelAr: "سعر الإدخال (لكل مليون توكن)", defaultValue: 2.5, step: "0.05", min: 0 },
      { key: "outputPrice", label: "Output Price ($ / 1M Tokens)", labelAr: "سعر الإخراج (لكل مليون توكن)", defaultValue: 10, step: "0.1", min: 0 },
      { key: "cacheHitPct", label: "Prompt Cache Hit (%)", labelAr: "نسبة الكاش المؤقت (%)", defaultValue: 25, min: 0, max: 100 },
    ],
    examples: [
      {
        slug: "saas-support-bot",
        title: "SaaS Support Copilot (2,500 req/day)",
        titleAr: "مساعد دعم SaaS (2,500 طلب يومياً)",
        summary: "Typical customer support workflow with 25% cached system prompts.",
        summaryAr: "حساب شهري واقعي لمساعد دعم مع تخزين مؤقت بنسبة 25%.",
        inputs: { inputTokens: 1800, outputTokens: 650, dailyRequests: 2500, inputPrice: 2.5, outputPrice: 10, cacheHitPct: 25 },
      },
      {
        slug: "high-volume-batch",
        title: "High-Volume Pipeline (25,000 req/day)",
        titleAr: "خط معالجة كثيف (25,000 طلب يومياً)",
        summary: "Budget-tier API pricing for classification and summarization.",
        summaryAr: "تكلفة معالجة كمية كبيرة بأسعار النماذج الاقتصادية.",
        inputs: { inputTokens: 900, outputTokens: 220, dailyRequests: 25000, inputPrice: 0.3, outputPrice: 1.2, cacheHitPct: 40 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const tin = Math.max(1, num(v.inputTokens, 1800));
      const tout = Math.max(1, num(v.outputTokens, 650));
      const reqDay = Math.max(1, num(v.dailyRequests, 2500));
      const pin = Math.max(0, num(v.inputPrice, 2.5));
      const pout = Math.max(0, num(v.outputPrice, 10));
      const cache = Math.min(1, Math.max(0, num(v.cacheHitPct, 25) / 100));

      const effectiveInputFactor = 1 - cache * 0.9;
      const inCostReq = (tin * effectiveInputFactor * pin) / 1_000_000;
      const outCostReq = (tout * pout) / 1_000_000;
      const uncachedInCostReq = (tin * pin) / 1_000_000;
      const costPerReq = inCostReq + outCostReq;
      const dailyCost = costPerReq * reqDay;
      const monthlyCost = dailyCost * 30;
      const annualCost = dailyCost * 365;
      const cacheSavingsMonthly = (uncachedInCostReq - inCostReq) * reqDay * 30;
      const monthlyTokensM = ((tin + tout) * reqDay * 30) / 1_000_000;

      const scales = [0.25, 0.5, 1, 2, 5, 10];
      const rows = scales.map((mult) => {
        const r = Math.round(reqDay * mult);
        const mTok = ((tin + tout) * r * 30) / 1_000_000;
        const mCost = costPerReq * r * 30;
        return [
          fmt(r, locale, 0),
          `${fmt(mTok, locale, 1)}M`,
          cur(mCost / 30, locale, preferredCurrency),
          cur(mCost, locale, preferredCurrency),
          cur(mCost * 12, locale, preferredCurrency),
        ];
      });

      return {
        metrics: [
          { label: "Monthly API Cost", value: cur(monthlyCost, locale, preferredCurrency), highlight: true },
          { label: "Annual API Cost", value: cur(annualCost, locale, preferredCurrency) },
          { label: "Cost / Request", value: cur(costPerReq, locale, preferredCurrency) },
          { label: "Daily Cost", value: cur(dailyCost, locale, preferredCurrency) },
          { label: "Monthly Token Volume", value: `${fmt(monthlyTokensM, locale, 1)}M` },
          { label: "Cache Savings / Month", value: cur(cacheSavingsMonthly, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Input Tokens Cost", value: inCostReq * reqDay * 30, color: "#6366f1" },
          { label: "Output Tokens Cost", value: outCostReq * reqDay * 30, color: "#d97706" },
          { label: "Cache Savings", value: Math.max(0, cacheSavingsMonthly), color: "#10b981" },
        ],
        schedule: {
          headers: ["Req/Day", "Tokens/Mo", "Daily", "Monthly", "Annual"],
          rows,
        },
      };
    },
  },
  {
    slug: "llm-vram-estimator",
    category: "tech",
    name: "LLM GPU VRAM & Quantization Estimator",
    nameAr: "حاسبة ذاكرة كرت الشاشة VRAM لنماذج الذكاء",
    description:
      "Calculate total GPU memory required to run open-weight LLMs locally across FP16, Q8, Q6, Q4, and INT4 quantization plus KV cache.",
    descriptionAr:
      "احسب سعة ذاكرة كرت الشاشة VRAM المطلوبة لتشغيل نماذج الذكاء الاصطناعي محلياً مع مقارنة الضغط والذاكرة المؤقتة.",
    formula: "VRAM ≈ (Params × Bytes/Param × 1.05) + KV Cache + CUDA Overhead",
    fields: [
      { key: "paramsB", label: "Model Parameters (Billions)", labelAr: "حجم النموذج (مليار معامل)", defaultValue: 8, step: "0.5", min: 0.5 },
      {
        key: "quant",
        label: "Quantization Precision",
        labelAr: "دقة الضغط (Quantization)",
        type: "select",
        defaultValue: "q4",
        options: [
          { value: "fp16", label: "FP16 / BF16 (2.0 bytes)", labelAr: "FP16 / BF16 (2.0 بايت)" },
          { value: "q8", label: "Q8_0 (1.05 bytes)", labelAr: "Q8_0 (1.05 بايت)" },
          { value: "q6", label: "Q6_K (0.82 bytes)", labelAr: "Q6_K (0.82 بايت)" },
          { value: "q4", label: "Q4_K_M (0.58 bytes)", labelAr: "Q4_K_M (0.58 بايت)" },
          { value: "int4", label: "INT4 / AWQ (0.50 bytes)", labelAr: "INT4 / AWQ (0.50 بايت)" },
        ],
      },
      { key: "contextLen", label: "Context Window (Tokens)", labelAr: "طول السياق (توكن)", defaultValue: 8192, step: "1024", min: 512 },
      { key: "batchSize", label: "Concurrent Batch Size", labelAr: "حجم الدفعة المتزامنة", defaultValue: 1, min: 1 },
      { key: "gpuCount", label: "Available GPUs", labelAr: "عدد كروت الشاشة", defaultValue: 1, min: 1 },
    ],
    examples: [
      {
        slug: "llama-8b-q4",
        title: "8B Model at Q4_K_M (8K Context)",
        titleAr: "نموذج 8B بضغط Q4_K_M (سياق 8K)",
        summary: "Popular single-GPU local inference configuration.",
        summaryAr: "الإعداد الأكثر شيوعاً للتشغيل المحلي على كرت واحد.",
        inputs: { paramsB: 8, quant: "q4", contextLen: 8192, batchSize: 1, gpuCount: 1 },
      },
      {
        slug: "model-70b-q4",
        title: "70B Model at Q4_K_M (Dual GPU)",
        titleAr: "نموذج 70B بضغط Q4_K_M (كرتان)",
        summary: "Enterprise workstation sizing for 70-billion parameter models.",
        summaryAr: "تقدير ذاكرة محطة عمل لتشغيل نموذج 70 مليار معامل.",
        inputs: { paramsB: 70, quant: "q4", contextLen: 16384, batchSize: 2, gpuCount: 2 },
      },
    ],
    compute: (v, locale) => {
      const paramsB = Math.max(0.5, num(v.paramsB, 8));
      const quantKey = String(v.quant || "q4");
      const ctx = Math.max(512, num(v.contextLen, 8192));
      const batch = Math.max(1, Math.round(num(v.batchSize, 1)));
      const gpus = Math.max(1, Math.round(num(v.gpuCount, 1)));

      const quantMap: Record<string, { label: string; bpp: number }> = {
        fp16: { label: "FP16 / BF16", bpp: 2.0 },
        q8: { label: "Q8_0", bpp: 1.05 },
        q6: { label: "Q6_K", bpp: 0.82 },
        q4: { label: "Q4_K_M", bpp: 0.58 },
        int4: { label: "INT4 / AWQ", bpp: 0.5 },
      };

      const chosen = quantMap[quantKey] || quantMap.q4;
      const calcVram = (bpp: number) => {
        const weights = paramsB * bpp * 1.05;
        const kvCache = (ctx / 1024) * batch * (0.045 * Math.sqrt(paramsB) + 0.012 * paramsB);
        const overhead = 0.8 + Math.min(3.5, paramsB * 0.03) * Math.sqrt(gpus);
        return { weights, kvCache, overhead, total: weights + kvCache + overhead };
      };

      const current = calcVram(chosen.bpp);
      const perGpu = safeDiv(current.total, gpus);

      let tier = "8 GB GPU";
      if (perGpu > 80) tier = "Multi-Node H100 / A100";
      else if (perGpu > 48) tier = "80 GB GPU (A100 / H100)";
      else if (perGpu > 24) tier = "48 GB GPU (L40S / A6000)";
      else if (perGpu > 16) tier = "24 GB GPU (RTX 4090 / 3090)";
      else if (perGpu > 12) tier = "16 GB GPU (RTX 4080 / 4060 Ti)";
      else if (perGpu > 8) tier = "12 GB GPU (RTX 4070 / 3060)";

      const rows = Object.values(quantMap).map((q) => {
        const res = calcVram(q.bpp);
        return [
          q.label,
          `${fmt(res.weights, locale, 1)} GB`,
          `${fmt(res.kvCache, locale, 1)} GB`,
          `${fmt(res.total, locale, 1)} GB`,
          `${fmt(safeDiv(res.total, gpus), locale, 1)} GB`,
        ];
      });

      return {
        metrics: [
          { label: "Total VRAM Required", value: `${fmt(current.total, locale, 2)} GB`, highlight: true },
          { label: "VRAM / GPU", value: `${fmt(perGpu, locale, 2)} GB` },
          { label: "Model Weights", value: `${fmt(current.weights, locale, 2)} GB` },
          { label: "KV Cache Memory", value: `${fmt(current.kvCache, locale, 2)} GB` },
          { label: "Runtime Overhead", value: `${fmt(current.overhead, locale, 2)} GB` },
          { label: "Recommended GPU Tier", value: tier },
        ],
        breakdown: [
          { label: "Model Weights", value: current.weights, color: "#6366f1" },
          { label: "KV Cache", value: current.kvCache, color: "#0ea5e9" },
          { label: "Runtime Overhead", value: current.overhead, color: "#d97706" },
        ],
        schedule: {
          headers: ["Precision", "Weights", "KV Cache", "Total", "Per GPU"],
          rows,
        },
      };
    },
  },
  {
    slug: "cloud-server-cost",
    category: "tech",
    name: "Cloud Server & Egress Cost Estimator",
    nameAr: "حاسبة تكلفة الخوادم السحابية ونقل البيانات",
    description:
      "Project monthly and annual cloud hosting expenses from vCPU, RAM, SSD storage, outbound bandwidth egress, backups, and monthly growth.",
    descriptionAr:
      "قدّر تكلفة الاستضافة السحابية الشهرية والسنوية حسب المعالجات والذاكرة والتخزين ونقل البيانات والنسخ الاحتياطي.",
    formula: "Monthly = (Compute + RAM + Storage + Egress) × (1 + Backup) × Replicas",
    fields: [
      { key: "vcpus", label: "vCPU Cores / Instance", labelAr: "عدد أنوية المعالج vCPU", defaultValue: 4, min: 1 },
      { key: "ramGb", label: "RAM / Instance (GB)", labelAr: "الذاكرة RAM (جيجابايت)", defaultValue: 16, min: 1 },
      { key: "storageGb", label: "SSD Storage (GB)", labelAr: "مساحة SSD (جيجابايت)", defaultValue: 250, min: 10 },
      { key: "egressTb", label: "Outbound Egress (TB / Mo)", labelAr: "نقل البيانات الصادر (TB شهرياً)", defaultValue: 2, step: "0.25", min: 0 },
      { key: "instances", label: "Instance Count", labelAr: "عدد الخوادم", defaultValue: 2, min: 1 },
      { key: "monthlyGrowth", label: "Monthly Usage Growth (%)", labelAr: "نمو الاستهلاك الشهري (%)", defaultValue: 5, step: "0.5", min: 0 },
    ],
    examples: [
      {
        slug: "production-app-cluster",
        title: "2-Node App Cluster (4 vCPU / 16 GB)",
        titleAr: "عنقود تطبيق من خادمين (4 vCPU / 16 GB)",
        summary: "Typical high-availability production deployment with 2 TB egress.",
        summaryAr: "إعداد إنتاجي عالي التوفر مع 2 تيرابايت نقل بيانات.",
        inputs: { vcpus: 4, ramGb: 16, storageGb: 250, egressTb: 2, instances: 2, monthlyGrowth: 5 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const vcpus = Math.max(1, num(v.vcpus, 4));
      const ramGb = Math.max(1, num(v.ramGb, 16));
      const storageGb = Math.max(10, num(v.storageGb, 250));
      const egressTb = Math.max(0, num(v.egressTb, 2));
      const instances = Math.max(1, Math.round(num(v.instances, 2)));
      const growth = Math.max(0, num(v.monthlyGrowth, 5)) / 100;

      const computeMo = instances * (vcpus * 24 + ramGb * 3.5);
      const storageMo = instances * storageGb * 0.1;
      const egressMo = egressTb * 1024 * 0.085;
      const backupMo = (computeMo + storageMo) * 0.12;
      const monthlyTotal = computeMo + storageMo + egressMo + backupMo;
      const hourlyRate = monthlyTotal / 730;

      const rows: string[][] = [];
      let cumulative = 0;
      for (let m = 1; m <= 12; m++) {
        const factor = Math.pow(1 + growth, m - 1);
        const scaled = (computeMo + backupMo) + (storageMo + egressMo) * factor;
        cumulative += scaled;
        rows.push([
          `M${m}`,
          cur(computeMo + backupMo, locale, preferredCurrency),
          cur(storageMo * factor, locale, preferredCurrency),
          cur(egressMo * factor, locale, preferredCurrency),
          cur(scaled, locale, preferredCurrency),
        ]);
      }

      return {
        metrics: [
          { label: "Estimated Monthly Cost", value: cur(monthlyTotal, locale, preferredCurrency), highlight: true },
          { label: "Projected 12-Month Spend", value: cur(cumulative, locale, preferredCurrency) },
          { label: "Compute Cost / Mo", value: cur(computeMo, locale, preferredCurrency) },
          { label: "Egress Cost / Mo", value: cur(egressMo, locale, preferredCurrency) },
          { label: "Storage & Backups / Mo", value: cur(storageMo + backupMo, locale, preferredCurrency) },
          { label: "Effective Hourly Cost", value: cur(hourlyRate, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Compute (CPU + RAM)", value: computeMo, color: "#6366f1" },
          { label: "Bandwidth Egress", value: egressMo, color: "#0ea5e9" },
          { label: "SSD Storage", value: storageMo, color: "#10b981" },
          { label: "Backups", value: backupMo, color: "#d97706" },
        ],
        schedule: {
          headers: ["Month", "Compute", "Storage", "Egress", "Total"],
          rows,
        },
      };
    },
  },
  {
    slug: "data-storage-converter",
    category: "tech",
    name: "Data Storage SI ↔ Binary Converter",
    nameAr: "محول سعات التخزين (SI عشري ↔ ثنائي IEC)",
    description:
      "Convert accurately between decimal storage units (KB, MB, GB, TB, PB) and OS binary units (KiB, MiB, GiB, TiB) with transfer times.",
    descriptionAr:
      "حوّل بدقة بين وحدات التخزين العشرية (GB/TB) والوحدات الثنائية التي يعرضها النظام (GiB/TiB) مع زمن النقل.",
    formula: "SI: 1000^n Bytes  |  Binary IEC: 1024^n Bytes",
    fields: [
      { key: "storageValue", label: "Storage Size", labelAr: "حجم البيانات", defaultValue: 1, step: "any", min: 0 },
      {
        key: "storageUnit",
        label: "Input Unit",
        labelAr: "وحدة الإدخال",
        type: "select",
        defaultValue: "TB",
        options: [
          { value: "B", label: "Bytes (B)", labelAr: "بايت (B)" },
          { value: "KB", label: "Kilobytes (KB - 1000)", labelAr: "كيلوبايت (KB)" },
          { value: "MB", label: "Megabytes (MB - 1000²)", labelAr: "ميجابايت (MB)" },
          { value: "GB", label: "Gigabytes (GB - 1000³)", labelAr: "جيجابايت (GB)" },
          { value: "TB", label: "Terabytes (TB - 1000⁴)", labelAr: "تيرابايت (TB)" },
          { value: "KiB", label: "Kibibytes (KiB - 1024)", labelAr: "كيبيبايت (KiB)" },
          { value: "MiB", label: "Mebibytes (MiB - 1024²)", labelAr: "ميبيبايت (MiB)" },
          { value: "GiB", label: "Gibibytes (GiB - 1024³)", labelAr: "جيبيبايت (GiB)" },
          { value: "TiB", label: "Tebibytes (TiB - 1024⁴)", labelAr: "تيبيبايت (TiB)" },
        ],
      },
    ],
    examples: [
      {
        slug: "1tb-drive-real-size",
        title: "Why a 1 TB Drive Shows 931 GiB",
        titleAr: "لماذا يظهر القرص 1 تيرابايت بسعة 931 GiB",
        summary: "Classic decimal manufacturer capacity versus binary OS display.",
        summaryAr: "الفرق الحقيقي بين السعة التسويقية العشرية وسعة نظام التشغيل.",
        inputs: { storageValue: 1, storageUnit: "TB" },
      },
    ],
    compute: (v, locale) => {
      const val = Math.max(0, num(v.storageValue, 1));
      const unit = String(v.storageUnit || "TB");

      const factors: Record<string, number> = {
        B: 1,
        KB: 1e3,
        MB: 1e6,
        GB: 1e9,
        TB: 1e12,
        PB: 1e15,
        KiB: 1024,
        MiB: 1024 ** 2,
        GiB: 1024 ** 3,
        TiB: 1024 ** 4,
        PiB: 1024 ** 5,
      };

      const bytes = val * (factors[unit] || 1e12);
      const bits = bytes * 8;

      const rows = [
        ["KB / KiB", fmt(bytes / 1e3, locale, 2), fmt(bytes / 1024, locale, 2), formatDuration(bits / 100e6)],
        ["MB / MiB", fmt(bytes / 1e6, locale, 2), fmt(bytes / 1024 ** 2, locale, 2), formatDuration(bits / 1e9)],
        ["GB / GiB", fmt(bytes / 1e9, locale, 3), fmt(bytes / 1024 ** 3, locale, 3), formatDuration(bits / 10e9)],
        ["TB / TiB", fmt(bytes / 1e12, locale, 4), fmt(bytes / 1024 ** 4, locale, 4), formatDuration(bits / 40e9)],
      ];

      return {
        metrics: [
          { label: "Decimal Gigabytes (GB)", value: `${fmt(bytes / 1e9, locale, 3)} GB`, highlight: true },
          { label: "Binary Gibibytes (GiB)", value: `${fmt(bytes / 1024 ** 3, locale, 3)} GiB` },
          { label: "Decimal Terabytes (TB)", value: `${fmt(bytes / 1e12, locale, 4)} TB` },
          { label: "Binary Tebibytes (TiB)", value: `${fmt(bytes / 1024 ** 4, locale, 4)} TiB` },
          { label: "Total Bytes", value: formatCompactCount(bytes) },
          { label: "Transfer @ 1 Gbps", value: formatDuration(bits / 1e9) },
        ],
        schedule: {
          headers: ["Scale", "Decimal (SI)", "Binary (IEC)", "Transfer Est."],
          rows,
        },
      };
    },
  },
  {
    slug: "password-entropy",
    category: "tech",
    name: "Password Entropy & Crack Time Calculator",
    nameAr: "حاسبة قوة كلمة المرور وزمن اختراقها",
    description:
      "Measure Shannon entropy bits, keyspace combinations, and estimated brute-force crack times across online and GPU attack speeds.",
    descriptionAr:
      "احسب عدد بتات الإنتروبيا وحجم الاحتمالات والزمن التقديري لكسر كلمة المرور عبر هجمات الإنترنت أو بطاقات GPU.",
    formula: "H = L × log2(R)   |   Avg Time = 2^(H − 1) / Guesses per sec",
    fields: [
      { key: "passLength", label: "Password Length (Chars / Words)", labelAr: "طول كلمة المرور (أحرف / كلمات)", defaultValue: 16, min: 4, max: 128 },
      {
        key: "charset",
        label: "Character Pool",
        labelAr: "مجموعة الرموز المستخدمة",
        type: "select",
        defaultValue: "all",
        options: [
          { value: "digits", label: "Digits Only (10)", labelAr: "أرقام فقط (10)" },
          { value: "lower", label: "Lowercase Letters (26)", labelAr: "أحرف صغيرة فقط (26)" },
          { value: "alnum", label: "Mixed Case + Digits (62)", labelAr: "كبيرة وصغيرة وأرقام (62)" },
          { value: "all", label: "Letters + Digits + Symbols (94)", labelAr: "أحرف وأرقام ورموز (94)" },
          { value: "diceware", label: "Passphrase Words (7,776)", labelAr: "عبارة مرور بكلمات عشوائية (7,776)" },
        ],
      },
      {
        key: "attackSpeed",
        label: "Primary Attack Scenario",
        labelAr: "سيناريو الهجوم الأساسي",
        type: "select",
        defaultValue: "gpu100b",
        options: [
          { value: "online10", label: "Online Throttled (10 / sec)", labelAr: "إنترنت محدود (10 / ثانية)" },
          { value: "bcrypt1k", label: "Slow Hash bcrypt (1K / sec)", labelAr: "تجزئة بطيئة bcrypt (1K / ث)" },
          { value: "gpu100b", label: "Fast GPU Rig (100B / sec)", labelAr: "بطاقة GPU سريعة (100B / ث)" },
          { value: "cluster10t", label: "Cluster Attack (10T / sec)", labelAr: "عنقود خوادم (10T / ث)" },
        ],
      },
    ],
    examples: [
      {
        slug: "strong-16-char",
        title: "16-Char Random Password (Full Pool)",
        titleAr: "كلمة مرور عشوائية من 16 خانة",
        summary: "Modern high-security password checked against 100B guesses/sec.",
        summaryAr: "قياس قوة كلمة مرور قياسية ضد هجوم 100 مليار محاولة بالثانية.",
        inputs: { passLength: 16, charset: "all", attackSpeed: "gpu100b" },
      },
      {
        slug: "six-word-passphrase",
        title: "6-Word Diceware Passphrase",
        titleAr: "عبارة مرور من 6 كلمات عشوائية",
        summary: "Memorable yet mathematically ultra-resistant passphrase.",
        summaryAr: "سهولة في الحفظ مع مقاومة رياضية عالية جداً للاختراق.",
        inputs: { passLength: 6, charset: "diceware", attackSpeed: "gpu100b" },
      },
    ],
    compute: (v, locale) => {
      const length = Math.min(128, Math.max(4, Math.round(num(v.passLength, 16))));
      const charsetKey = String(v.charset || "all");
      const attackKey = String(v.attackSpeed || "gpu100b");

      const poolMap: Record<string, number> = {
        digits: 10,
        lower: 26,
        alnum: 62,
        all: 94,
        diceware: 7776,
      };
      const speedMap: Record<string, { label: string; rate: number }> = {
        online10: { label: "Online (10/s)", rate: 10 },
        bcrypt1k: { label: "bcrypt (1K/s)", rate: 1e3 },
        gpu100b: { label: "Fast GPU (100B/s)", rate: 1e11 },
        cluster10t: { label: "Cluster (10T/s)", rate: 1e13 },
      };

      const pool = poolMap[charsetKey] || 94;
      const entropy = length * Math.log2(pool);
      const combinations = Math.pow(2, Math.min(entropy, 1020));
      const chosenAttack = speedMap[attackKey] || speedMap.gpu100b;
      const avgSeconds = Math.pow(2, Math.min(entropy - 1, 1020)) / chosenAttack.rate;

      let rating = "Weak";
      if (entropy >= 100) rating = "Very Strong";
      else if (entropy >= 75) rating = "Strong";
      else if (entropy >= 55) rating = "Moderate";

      const rows = Object.values(speedMap).map((s) => [
        s.label,
        `${fmt(Math.min(entropy, 999), locale, 1)} bits`,
        formatDuration(Math.pow(2, Math.min(entropy - 1, 1020)) / s.rate),
        formatDuration(Math.pow(2, Math.min(entropy, 1020)) / s.rate),
      ]);

      return {
        metrics: [
          { label: "Entropy Strength", value: `${fmt(entropy, locale, 1)} bits`, highlight: true },
          { label: "Estimated Crack Time", value: formatDuration(avgSeconds) },
          { label: "Security Rating", value: rating },
          { label: "Character Pool Size", value: fmt(pool, locale, 0) },
          { label: "Possible Combinations", value: formatCompactCount(combinations) },
        ],
        schedule: {
          headers: ["Scenario", "Entropy", "Avg Crack", "Worst Case"],
          rows,
        },
      };
    },
  },
  {
    slug: "cidr-subnet-calculator",
    category: "tech",
    name: "IPv4 CIDR & Subnet Calculator",
    nameAr: "حاسبة الشبكات الفرعية IPv4 CIDR",
    description:
      "Compute network address, broadcast address, subnet mask, wildcard mask, usable host range, private/public class, and subnet splits.",
    descriptionAr:
      "احسب عنوان الشبكة والبث وقناع الشبكة والنطاق القابل للاستخدام وعدد الأجهزة المتاحة مع جدول تقسيم الشبكات.",
    formula: "Hosts = 2^(32 − prefix) − 2   (for prefix ≤ /30)",
    fields: [
      { key: "ipAddress", label: "IPv4 Address", labelAr: "عنوان IPv4", type: "text", defaultValue: "192.168.10.42" },
      { key: "cidrPrefix", label: "CIDR Prefix (/8 to /32)", labelAr: "طول البادئة CIDR", defaultValue: 24, min: 8, max: 32 },
    ],
    examples: [
      {
        slug: "office-lan-24",
        title: "Office LAN 192.168.10.42/24",
        titleAr: "شبكة مكتب 192.168.10.42/24",
        summary: "Standard class-C sized local network with 254 usable hosts.",
        summaryAr: "الشبكة المحلية القياسية مع 254 عنواناً متاحاً للأجهزة.",
        inputs: { ipAddress: "192.168.10.42", cidrPrefix: 24 },
      },
      {
        slug: "cloud-vpc-20",
        title: "Cloud VPC 10.20.0.1/20",
        titleAr: "شبكة سحابية 10.20.0.1/20",
        summary: "4,094 usable hosts suitable for multi-AZ VPC deployments.",
        summaryAr: "تتسع لـ 4,094 مضيفاً للاستخدام السحابي والمؤسسي.",
        inputs: { ipAddress: "10.20.0.1", cidrPrefix: 20 },
      },
    ],
    compute: (v, locale) => {
      const ipInt = parseIpv4(String(v.ipAddress || "192.168.10.42"));
      const prefix = Math.min(32, Math.max(8, Math.round(num(v.cidrPrefix, 24))));

      if (ipInt === null) {
        return {
          metrics: [{ label: "Validation Status", value: "Invalid IPv4 Address", highlight: true }],
        };
      }

      const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      const wildcard = (~mask) >>> 0;
      const network = (ipInt & mask) >>> 0;
      const broadcast = (network | wildcard) >>> 0;
      const totalAddresses = Math.pow(2, 32 - prefix);
      const usableHosts = prefix >= 31 ? totalAddresses : Math.max(0, totalAddresses - 2);
      const firstHost = prefix >= 31 ? network : (network + 1) >>> 0;
      const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;

      const o1 = (ipInt >>> 24) & 255;
      const o2 = (ipInt >>> 16) & 255;
      const isPrivate =
        o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168);

      const blockSize = Math.pow(2, 32 - Math.min(prefix + 2, 32));
      const rows: string[][] = [];
      if (prefix <= 30) {
        const splitPrefix = prefix + 2;
        for (let i = 0; i < 4; i++) {
          const subNet = (network + i * blockSize) >>> 0;
          const subBcast = (subNet + blockSize - 1) >>> 0;
          rows.push([
            `${intToIpv4(subNet)}/${splitPrefix}`,
            intToIpv4(subNet),
            intToIpv4(subBcast),
            fmt(Math.max(0, blockSize - 2), locale, 0),
          ]);
        }
      } else {
        rows.push([`${intToIpv4(network)}/${prefix}`, intToIpv4(network), intToIpv4(broadcast), fmt(usableHosts, locale, 0)]);
      }

      return {
        metrics: [
          { label: "Network / CIDR", value: `${intToIpv4(network)}/${prefix}`, highlight: true },
          { label: "Subnet Mask", value: intToIpv4(mask) },
          { label: "Broadcast Address", value: intToIpv4(broadcast) },
          { label: "Usable Host Range", value: `${intToIpv4(firstHost)} – ${intToIpv4(lastHost)}` },
          { label: "Usable Hosts", value: fmt(usableHosts, locale, 0) },
          { label: "Wildcard Mask", value: intToIpv4(wildcard) },
          { label: "Address Scope", value: isPrivate ? "Private (RFC 1918)" : "Public Routable" },
        ],
        schedule: {
          headers: ["Subnet", "Network", "Broadcast", "Hosts"],
          rows,
        },
      };
    },
  },
  {
    slug: "bandwidth-throughput",
    category: "tech",
    name: "Streaming Bandwidth & Video Storage",
    nameAr: "حاسبة عرض النطاق الترددي وتخزين الفيديو",
    description:
      "Calculate peak Gbps bandwidth, daily/monthly data transfer, and CCTV/streaming retention storage across multiple cameras or viewers.",
    descriptionAr:
      "احسب سرعة الإنترنت القصوى المطلوبة وحجم استهلاك البيانات الشهري ومساحة التخزين لكاميرات المراقبة أو البث المباشر.",
    formula: "Storage (GB) = (Mbps × Streams × Hours/Day × Days × 3600) / (8 × 1000)",
    fields: [
      { key: "bitrateMbps", label: "Bitrate / Stream (Mbps)", labelAr: "معدل البت لكل بث (Mbps)", defaultValue: 6, step: "0.5", min: 0.1 },
      { key: "streamCount", label: "Concurrent Streams / Cameras", labelAr: "عدد البثوث أو الكاميرات", defaultValue: 16, min: 1 },
      { key: "hoursPerDay", label: "Active Hours / Day", labelAr: "ساعات التشغيل يومياً", defaultValue: 24, min: 0.5, max: 24 },
      { key: "retentionDays", label: "Retention Period (Days)", labelAr: "مدة الحفظ (أيام)", defaultValue: 30, min: 1 },
      { key: "overheadPct", label: "Protocol Overhead (%)", labelAr: "هامش البروتوكول (%)", defaultValue: 15, min: 0, max: 50 },
    ],
    examples: [
      {
        slug: "cctv-16-cam-30d",
        title: "16 Full-HD Security Cameras (30 Days)",
        titleAr: "16 كاميرا مراقبة Full HD لمدة 30 يوماً",
        summary: "24/7 continuous recording storage and uplink sizing.",
        summaryAr: "تقدير مساحة القرص الصلب والسرعة للتسجيل المستمر.",
        inputs: { bitrateMbps: 6, streamCount: 16, hoursPerDay: 24, retentionDays: 30, overheadPct: 15 },
      },
    ],
    compute: (v, locale) => {
      const bitrate = Math.max(0.1, num(v.bitrateMbps, 6));
      const streams = Math.max(1, Math.round(num(v.streamCount, 16)));
      const hours = Math.min(24, Math.max(0.5, num(v.hoursPerDay, 24)));
      const days = Math.max(1, Math.round(num(v.retentionDays, 30)));
      const overhead = Math.max(0, num(v.overheadPct, 15)) / 100;

      const peakMbps = bitrate * streams * (1 + overhead);
      const dailyGb = (peakMbps * hours * 3600) / (8 * 1000);
      const totalTb = (dailyGb * days) / 1000;
      const monthlyTb = (dailyGb * 30) / 1000;

      const periods = [7, 14, 30, 60, 90, 180];
      const rows = periods.map((d) => [
        `${d} d`,
        `${fmt((dailyGb * d) / 1000, locale, 2)} TB`,
        `${fmt(((dailyGb * d) / 1024) * 1.0, locale, 2)} TiB`,
        `${fmt(peakMbps, locale, 1)} Mbps`,
      ]);

      return {
        metrics: [
          { label: "Total Storage Needed", value: `${fmt(totalTb, locale, 2)} TB`, highlight: true },
          { label: "Peak Bandwidth", value: peakMbps >= 1000 ? `${fmt(peakMbps / 1000, locale, 2)} Gbps` : `${fmt(peakMbps, locale, 1)} Mbps` },
          { label: "Daily Data Volume", value: `${fmt(dailyGb, locale, 1)} GB` },
          { label: "Monthly Transfer", value: `${fmt(monthlyTb, locale, 2)} TB` },
        ],
        schedule: {
          headers: ["Retention", "Decimal (TB)", "Binary (TiB)", "Peak Rate"],
          rows,
        },
      };
    },
  },
  {
    slug: "raid-storage-capacity",
    category: "tech",
    name: "RAID Storage & Fault Tolerance",
    nameAr: "حاسبة سعة RAID وتحمل أعطال الأقراص",
    description:
      "Compare usable storage, parity overhead, efficiency, and drive failure tolerance across RAID 0, 1, 5, 6, and 10 arrays.",
    descriptionAr:
      "قارن المساحة الفعلية الصافية والمهدرة وعدد الأقراص التي يمكن أن تتعطل بأمان عبر RAID 0 و1 و5 و6 و10.",
    formula: "Usable = Active Drives (after parity / mirror) × Drive Size",
    fields: [
      { key: "driveCount", label: "Number of Drives", labelAr: "عدد الأقراص", defaultValue: 6, min: 2, max: 64 },
      { key: "driveSizeTb", label: "Size / Drive (TB)", labelAr: "حجم القرص الواحد (TB)", defaultValue: 8, step: "0.5", min: 0.5 },
      {
        key: "raidLevel",
        label: "RAID Level",
        labelAr: "مستوى RAID",
        type: "select",
        defaultValue: "6",
        options: [
          { value: "0", label: "RAID 0 (Striping)", labelAr: "RAID 0 (سرعة بدون حماية)" },
          { value: "1", label: "RAID 1 (Mirroring)", labelAr: "RAID 1 (نسخ متطابق)" },
          { value: "5", label: "RAID 5 (Single Parity)", labelAr: "RAID 5 (قرص حماية واحد)" },
          { value: "6", label: "RAID 6 (Double Parity)", labelAr: "RAID 6 (قرصا حماية)" },
          { value: "10", label: "RAID 10 (Mirrored Stripes)", labelAr: "RAID 10 (تطابق وتوزيع)" },
        ],
      },
      { key: "hotSpares", label: "Hot Spare Drives", labelAr: "أقراص احتياطية فورية", defaultValue: 0, min: 0, max: 8 },
    ],
    examples: [
      {
        slug: "nas-6x8tb-raid6",
        title: "6 × 8 TB NAS Array (RAID 6)",
        titleAr: "مصفوفة تخزين 6 × 8 تيرابايت (RAID 6)",
        summary: "32 TB usable capacity surviving up to 2 simultaneous drive failures.",
        summaryAr: "32 تيرابايت صافية مع أمان ضد تعطل قرصين معاً.",
        inputs: { driveCount: 6, driveSizeTb: 8, raidLevel: "6", hotSpares: 0 },
      },
    ],
    compute: (v, locale) => {
      const totalDrives = Math.max(2, Math.round(num(v.driveCount, 6)));
      const sizeTb = Math.max(0.5, num(v.driveSizeTb, 8));
      const level = String(v.raidLevel || "6");
      const spares = Math.min(Math.max(0, Math.round(num(v.hotSpares, 0))), Math.max(0, totalDrives - 2));
      const active = totalDrives - spares;
      const rawTb = totalDrives * sizeTb;

      const calcLevel = (lvl: string) => {
        if (lvl === "0") return { usable: active * sizeTb, fault: 0, valid: active >= 2 };
        if (lvl === "1") return { usable: sizeTb, fault: active - 1, valid: active >= 2 };
        if (lvl === "5") return { usable: Math.max(0, active - 1) * sizeTb, fault: 1, valid: active >= 3 };
        if (lvl === "6") return { usable: Math.max(0, active - 2) * sizeTb, fault: 2, valid: active >= 4 };
        // RAID 10
        const evenActive = active % 2 === 0 ? active : active - 1;
        return { usable: (evenActive / 2) * sizeTb, fault: 1, valid: active >= 4 };
      };

      const res = calcLevel(level);
      const overheadTb = Math.max(0, rawTb - res.usable);
      const efficiency = rawTb > 0 ? (res.usable / rawTb) * 100 : 0;
      const usableTiB = (res.usable * 1e12) / 1024 ** 4;

      const rows = ["0", "1", "5", "6", "10"].map((lvl) => {
        const c = calcLevel(lvl);
        return [
          `RAID ${lvl}`,
          c.valid ? `${fmt(c.usable, locale, 1)} TB` : "N/A",
          c.valid ? pct(safeDiv(c.usable, rawTb) * 100, locale, 0) : "—",
          c.valid ? `${c.fault} drive(s)` : "—",
        ];
      });

      return {
        metrics: [
          { label: "Usable Capacity (TB)", value: `${fmt(res.usable, locale, 2)} TB`, highlight: true },
          { label: "OS Usable Capacity (TiB)", value: `${fmt(usableTiB, locale, 2)} TiB` },
          { label: "Raw Total Capacity", value: `${fmt(rawTb, locale, 2)} TB` },
          { label: "Parity / Mirror Overhead", value: `${fmt(overheadTb, locale, 2)} TB` },
          { label: "Storage Efficiency", value: pct(efficiency, locale, 1) },
          { label: "Fault Tolerance", value: `${res.fault} drive(s)` },
        ],
        breakdown: [
          { label: "Usable Storage", value: res.usable, color: "#10b981" },
          { label: "Parity & Overhead", value: overheadTb, color: "#d97706" },
        ],
        schedule: {
          headers: ["Level", "Usable", "Efficiency", "Max Failures"],
          rows,
        },
      };
    },
  },
  {
    slug: "base-number-converter",
    category: "tech",
    name: "Binary / Octal / Decimal / Hex Converter",
    nameAr: "محول الأنظمة العددية (ثنائي/ثماني/عشري/ست عشري)",
    description:
      "Convert integer values seamlessly between Binary (base 2), Octal (base 8), Decimal (base 10), and Hexadecimal (base 16) with bit breakdowns.",
    descriptionAr:
      "حوّل الأرقام فوراً بين النظام الثنائي والثماني والعشري والست عشري مع عرض طول البتات وتوزيع المجموعات.",
    formula: "N = Σ d_i × b^i   (b ∈ {2, 8, 10, 16})",
    fields: [
      { key: "rawNumber", label: "Input Number", labelAr: "القيمة المدخلة", type: "text", defaultValue: "255" },
      {
        key: "inputBase",
        label: "Input Base",
        labelAr: "النظام العددي للمدخل",
        type: "select",
        defaultValue: "10",
        options: [
          { value: "2", label: "Binary (Base 2)", labelAr: "ثنائي (الأساس 2)" },
          { value: "8", label: "Octal (Base 8)", labelAr: "ثماني (الأساس 8)" },
          { value: "10", label: "Decimal (Base 10)", labelAr: "عشري (الأساس 10)" },
          { value: "16", label: "Hexadecimal (Base 16)", labelAr: "ست عشري (الأساس 16)" },
        ],
      },
    ],
    examples: [
      {
        slug: "byte-max-255",
        title: "255 → 1111 1111 (8-Bit Max)",
        titleAr: "العدد 255 → 0xFF (أقصى قيمة لبايت)",
        summary: "Classic 8-bit unsigned maximum across all 4 programmer bases.",
        summaryAr: "تحويل القيمة القصوى للبايت بين جميع الأنظمة الأربعة.",
        inputs: { rawNumber: "255", inputBase: "10" },
      },
      {
        slug: "hex-beef",
        title: "0xCAFE → Decimal & Binary",
        titleAr: "تحويل 0xCAFE إلى عشري وثنائي",
        summary: "Hexadecimal value expansion into grouped 4-bit nibbles.",
        summaryAr: "تفكيك رقم ست عشري إلى بتات مجمعة بأربع خانات.",
        inputs: { rawNumber: "CAFE", inputBase: "16" },
      },
    ],
    compute: (v) => {
      const base = Number(v.inputBase || 10);
      const cleaned = String(v.rawNumber || "255")
        .trim()
        .replace(/^0[xXbBoO]/, "")
        .replace(/[\s_]/g, "")
        .toUpperCase();

      const validRegex =
        base === 2 ? /^[01]+$/ : base === 8 ? /^[0-7]+$/ : base === 16 ? /^[0-9A-F]+$/ : /^[0-9]+$/;

      if (!cleaned || !validRegex.test(cleaned)) {
        return {
          metrics: [{ label: "Validation Status", value: "Invalid Digits for Selected Base", highlight: true }],
        };
      }

      const parsed = parseInt(cleaned, base);
      if (!Number.isSafeInteger(parsed) || parsed < 0) {
        return {
          metrics: [{ label: "Validation Status", value: "Number Exceeds Safe Integer Limit", highlight: true }],
        };
      }

      const bin = parsed.toString(2);
      const oct = parsed.toString(8);
      const hex = parsed.toString(16).toUpperCase();
      const bitLen = bin.length;
      const bytesNeeded = Math.max(1, Math.ceil(bitLen / 8));

      const rows = [
        ["Base 2 (BIN)", groupBinary(bin), `${bitLen} bits`],
        ["Base 8 (OCT)", `0o${oct}`, `${oct.length} digits`],
        ["Base 10 (DEC)", parsed.toLocaleString("en-US"), `${parsed.toString(10).length} digits`],
        ["Base 16 (HEX)", `0x${hex}`, `${hex.length} nibbles`],
      ];

      return {
        metrics: [
          { label: "Decimal (Base 10)", value: parsed.toLocaleString("en-US"), highlight: true },
          { label: "Hexadecimal (Base 16)", value: `0x${hex}` },
          { label: "Binary (Base 2)", value: groupBinary(bin) },
          { label: "Octal (Base 8)", value: `0o${oct}` },
          { label: "Bit Width", value: `${bitLen} bits (${bytesNeeded} B)` },
        ],
        schedule: {
          headers: ["System", "Value", "Width"],
          rows,
        },
      };
    },
  },
  {
    slug: "uptime-sla-downtime",
    category: "tech",
    name: "SLA Uptime & Downtime Budget Calculator",
    nameAr: "حاسبة وقت التشغيل SLA وميزانية التوقف",
    description:
      "Convert SLA availability targets (99.9%, 99.95%, 99.99%, 99.999%) into allowed downtime per day, week, month, and year with outage cost.",
    descriptionAr:
      "حوّل نسبة التوفر SLA إلى دقائق التوقف المسموح بها يومياً وأسبوعياً وشهرياً وسنوياً مع حساب تكلفة التوقف.",
    formula: "Allowed Downtime = Period Minutes × (1 − SLA / 100)",
    fields: [
      { key: "slaPercent", label: "Target SLA Uptime (%)", labelAr: "نسبة التوفر المستهدفة SLA (%)", defaultValue: 99.95, step: "0.001", min: 90, max: 99.9999 },
      { key: "actualOutageMin", label: "Actual Outage (Min / Mo)", labelAr: "التوقف الفعلي (دقيقة / شهر)", defaultValue: 18, min: 0 },
      { key: "hourlyOutageCost", label: "Revenue Loss / Outage Hour", labelAr: "خسارة التوقف لكل ساعة", defaultValue: 1500, min: 0 },
    ],
    examples: [
      {
        slug: "four-nines-9999",
        title: "99.99% (Four Nines) SLA Check",
        titleAr: "فحص اتفاقية 99.99% (أربع تسعات)",
        summary: "Only 4.38 minutes of downtime allowed per month.",
        summaryAr: "لا تسمح بأكثر من 4.38 دقائق توقف في الشهر.",
        inputs: { slaPercent: 99.99, actualOutageMin: 6, hourlyOutageCost: 3000 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const sla = Math.min(99.9999, Math.max(90, num(v.slaPercent, 99.95)));
      const outageMin = Math.max(0, num(v.actualOutageMin, 18));
      const costHr = Math.max(0, num(v.hourlyOutageCost, 1500));

      const downFrac = 1 - sla / 100;
      const dayMin = 1440 * downFrac;
      const weekMin = 10080 * downFrac;
      const monthMin = 43800 * downFrac;
      const yearMin = 525600 * downFrac;
      const remainingMin = monthMin - outageMin;
      const monthlyLoss = (outageMin / 60) * costHr;
      const status = outageMin <= monthMin ? "Within SLA Budget" : "SLA Breached";

      const tiers = [99, 99.5, 99.9, 99.95, 99.99, 99.999];
      const rows = tiers.map((t) => {
        const f = 1 - t / 100;
        return [
          `${t}%`,
          formatMinutes(1440 * f),
          formatMinutes(43800 * f),
          formatMinutes(525600 * f),
        ];
      });

      return {
        metrics: [
          { label: "Monthly Downtime Budget", value: formatMinutes(monthMin), highlight: true },
          { label: "Annual Downtime Budget", value: formatMinutes(yearMin) },
          { label: "Daily Downtime Budget", value: formatMinutes(dayMin) },
          { label: "Weekly Downtime Budget", value: formatMinutes(weekMin) },
          { label: "SLA Status", value: status },
          { label: "Budget Remaining", value: remainingMin >= 0 ? formatMinutes(remainingMin) : `-${formatMinutes(Math.abs(remainingMin))}` },
          { label: "Estimated Outage Loss", value: cur(monthlyLoss, locale, preferredCurrency) },
        ],
        schedule: {
          headers: ["SLA Tier", "Per Day", "Per Month", "Per Year"],
          rows,
        },
      };
    },
  },
];
